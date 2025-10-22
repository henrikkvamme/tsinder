import configureOpenAPI from "@/lib/configure-open-api";
import createApp from "@/lib/create-app";
import auth from "@/routes/auth/auth.index";
import discovery from "@/routes/discovery/discovery.index";
import index from "@/routes/index.route";
import profiles from "@/routes/profiles/profiles.index";

const app = createApp();

configureOpenAPI(app);

const routes = [
  index,
  auth,
  profiles,
  discovery,
] as const;

routes.forEach((route) => {
  app.route("/", route);
});

export type AppType = typeof routes[number];

export default app;
