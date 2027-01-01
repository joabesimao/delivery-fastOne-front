import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./index.css";
import { enterDemo, isDemoPath } from "./app/demo/enterDemo";
import { watchDemo } from "./app/demo/watchDemo";
import AppProviders from "./app/providers/AppProviders";
import { router } from "./app/router/router";
import { endDeliverymanWebSession } from "./features/auth";
import { session } from "./shared/session/session";

const loadDemo = async (): Promise<void> => {
  try {
    const { enableDemo } = await import("./app/demo/enableDemo");
    enableDemo();
  } catch {
    session.clear();
  }
};

const startApp = async (): Promise<void> => {
  if (isDemoPath(window.location.pathname)) {
    enterDemo((path) => window.location.replace(path));
    return;
  }

  watchDemo(() => window.location.reload());
  endDeliverymanWebSession();

  if (session.isDemo()) await loadDemo();

  createRoot(document.getElementById("root")!).render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
};

void startApp();
