import { createRouter } from "@/lib/create-app";
import { authMiddleware } from "@/middlewares/auth";

import * as handlers from "./profiles.handlers";
import * as routes from "./profiles.routes";

// All profile routes require authentication
const router = createRouter();

router.use(authMiddleware);

router.openapi(routes.getMe, handlers.getMe);
router.openapi(routes.updateMe, handlers.updateMe);
router.openapi(routes.addPhoto, handlers.addPhoto);
router.openapi(routes.removePhoto, handlers.removePhoto);

export default router;
