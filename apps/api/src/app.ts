import configureOpenAPI from "@/lib/configure-open-api";
import createApp from "@/lib/create-app";
import auth from "@/routes/auth/auth.index";
import discovery from "@/routes/discovery/discovery.index";
import index from "@/routes/index.route";
import matches from "@/routes/matches/matches.index";
import messages from "@/routes/messages/messages.index";
import profiles from "@/routes/profiles/profiles.index";

const app = createApp();

configureOpenAPI(app);

const routes = [
  index,
  auth,
  profiles,
  discovery,
  matches,
  messages,
] as const;

routes.forEach((route) => {
  app.route("/", route);
});

export type AppType = typeof routes[number];

export default app;
