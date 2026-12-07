import { useMatches } from "react-router-dom";
import type { RouteHandle } from "../router/routeHandle";

const DEFAULT_TITLE = "fastOne";

const useRouteTitle = (): string => {
  const matches = useMatches();
  const titled = matches.filter(
    (match) => (match.handle as RouteHandle | undefined)?.title,
  );
  const last = titled[titled.length - 1];
  return (last?.handle as RouteHandle | undefined)?.title ?? DEFAULT_TITLE;
};

export default useRouteTitle;
