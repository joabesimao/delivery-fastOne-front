import { useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes";
import { closeRealtimeSocket } from "@/shared/realtime/realtimeSocket";
import { session } from "@/shared/session/session";
import { authRepository } from "../data/authRepository";

export const LOGOUT_TIMEOUT_MS = 3000;

const settleWithin = (task: Promise<unknown>, ms: number): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    void task
      .catch(() => undefined)
      .finally(() => {
        clearTimeout(timer);
        resolve();
      });
  });

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const inProgress = useRef(false);
  return async () => {
    if (inProgress.current) return;
    inProgress.current = true;
    if (session.isAuthenticated()) {
      await settleWithin(authRepository.logout(), LOGOUT_TIMEOUT_MS);
    }
    closeRealtimeSocket();
    session.clear();
    navigate(ROUTES.login, { replace: true });
    queryClient.clear();
  };
};
