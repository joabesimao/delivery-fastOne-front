import { DEMO_ACCESS_TOKEN } from "@/shared/session/session";

export const watchDemo = (reload: () => void): void => {
  window.addEventListener("storage", ({ oldValue, newValue }) => {
    if ([oldValue, newValue].includes(DEMO_ACCESS_TOKEN)) reload();
  });
};
