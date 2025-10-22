import { createRouter } from "@/lib/create-app";
import { authMiddleware } from "@/middlewares/auth";

import * as handlers from "./matches.handlers";
import * as routes from "./matches.routes";

// All match routes require authentication
const router = createRouter();

router.use(authMiddleware);

router.openapi(routes.listMatches, handlers.listMatches);
router.openapi(routes.getMatch, handlers.getMatch);
router.openapi(routes.deleteMatch, handlers.deleteMatch);

export default router;
