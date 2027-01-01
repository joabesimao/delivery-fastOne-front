import { HOME_ROUTE, ROUTES } from "@/shared/config/routes";
import { DEMO_ACCESS_TOKEN, session } from "@/shared/session/session";

export const isDemoPath = (path: string): boolean =>
  path.replace(/\/+$/, "") === ROUTES.demo;

export const enterDemo = (redirect: (path: string) => void): void => {
  if (!session.isAuthenticated()) {
    session.start({
      accessToken: DEMO_ACCESS_TOKEN,
      refreshToken: DEMO_ACCESS_TOKEN,
      user: {
        name: "Visitante",
        email: "visitante@demo.fastone",
        role: "admin",
      },
    });
  }
  redirect(HOME_ROUTE);
};
