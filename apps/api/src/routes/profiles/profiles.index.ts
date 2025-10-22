import { createRouter } from "@/lib/create-app";
import { authMiddleware } from "@/middlewares/auth";

import * as handlers from "./profiles.handlers";
import * as routes from "./profiles.routes";

// All profile routes require authentication
const router = createRouter()
  .use(authMiddleware)
  .openapi(routes.getMe, handlers.getMe)
  .openapi(routes.updateMe, handlers.updateMe)
  .openapi(routes.addPhoto, handlers.addPhoto)
  .openapi(routes.removePhoto, handlers.removePhoto);

export default router;
