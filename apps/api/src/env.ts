/* eslint-disable node/no-process-env */
import { config } from "dotenv";
import { expand } from "dotenv-expand";
import path from "node:path";
import { z } from "zod";

expand(config({
  path: path.resolve(
    process.cwd(),
    process.env.NODE_ENV === "test" ? ".env.test" : ".env",
  ),
}));

const EnvSchema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().default(9999),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]),
  DATABASE_URL: z.string().url(),
  DATABASE_AUTH_TOKEN: z.string().optional(),
  WECHAT_APPID: z.string().min(1).default("dev_appid"),
  WECHAT_SECRET: z.string().min(1).default("dev_secret"),
  JWT_SECRET: z.string().min(32).default("dev_jwt_secret_min_32_chars_long_for_development_only"),
}).superRefine((input, ctx) => {
  if (input.NODE_ENV === "production") {
    if (!input.DATABASE_AUTH_TOKEN) {
      ctx.addIssue({
        code: z.ZodIssueCode.invalid_type,
        expected: "string",
        received: "undefined",
        path: ["DATABASE_AUTH_TOKEN"],
        message: "Must be set when NODE_ENV is 'production'",
      });
    }
    if (input.WECHAT_APPID === "dev_appid" || input.WECHAT_SECRET === "dev_secret") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["WECHAT_APPID", "WECHAT_SECRET"],
        message: "WeChat credentials must be set in production",
      });
    }
    if (input.JWT_SECRET === "dev_jwt_secret_min_32_chars_long_for_development_only") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["JWT_SECRET"],
        message: "JWT_SECRET must be set to a secure random value in production",
      });
    }
  }
});

export type env = z.infer<typeof EnvSchema>;

// eslint-disable-next-line ts/no-redeclare
const { data: env, error } = EnvSchema.safeParse(process.env);

if (error) {
  console.error("❌ Invalid env:");
  console.error(JSON.stringify(error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

export default env!;
