import { createRouter } from "@/lib/create-app";
import { authMiddleware } from "@/middlewares/auth";

import * as handlers from "./auth.handlers";
import * as routes from "./auth.routes";

const router = createRouter()
  .openapi(routes.login, handlers.login)
  .openapi(routes.logout, handlers.logout);

// Can't use .openapi() after .use() middleware, so we skip OpenAPI for /auth/me
// It's still documented via the route definition, just manually connected
router.use("/auth/me", authMiddleware);
router.get("/auth/me", handlers.me);

export default router;
