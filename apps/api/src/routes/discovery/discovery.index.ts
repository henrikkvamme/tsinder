import { createRouter } from "@/lib/create-app";
import { authMiddleware } from "@/middlewares/auth";

import * as handlers from "./discovery.handlers";
import * as routes from "./discovery.routes";

// All discovery routes require authentication
const router = createRouter();

router.use(authMiddleware);

router.openapi(routes.getProfiles, handlers.getProfiles);
router.openapi(routes.swipe, handlers.swipe);

export default router;
