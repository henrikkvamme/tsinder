import { createRouter } from "@/lib/create-app";
import { authMiddleware } from "@/middlewares/auth";

import * as handlers from "./messages.handlers";
import * as routes from "./messages.routes";

// All message routes require authentication
const router = createRouter();

router.use(authMiddleware);

router.openapi(routes.listMessages, handlers.listMessages);
router.openapi(routes.sendMessage, handlers.sendMessage);
router.openapi(routes.markMessagesAsRead, handlers.markMessagesAsRead);

export default router;
