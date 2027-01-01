import { AxiosError, type AxiosAdapter } from "axios";
import httpClient from "@/shared/api/httpClient";
import { provideDemoSocket } from "@/shared/realtime/realtimeSocket";
import { session } from "@/shared/session/session";
import { createDemoApi, type DemoApi } from "./demoApi";
import { createDemoData } from "./demoData";
import { createDemoSocket } from "./demoSocket";

const toParams = (params: object = {}): Record<string, string> =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [key, String(value)]),
  );

const createAdapter =
  (api: DemoApi): AxiosAdapter =>
  (config) => {
    const { found, data } = api({
      method: config.method ?? "get",
      path: config.url ?? "",
      params: toParams(config.params),
      body: config.data ? JSON.parse(config.data) : {},
    });
    const response = {
      data,
      status: found ? 200 : 404,
      statusText: "",
      headers: {},
      config,
    };
    return found
      ? Promise.resolve(response)
      : Promise.reject(
          new AxiosError(
            "Indisponível na demonstração",
            undefined,
            config,
            null,
            response,
          ),
        );
  };

export const enableDemo = (): void => {
  const data = createDemoData();
  const adapter = createAdapter(createDemoApi(data));
  httpClient.interceptors.request.use((config) => {
    if (session.isDemo()) config.adapter = adapter;
    return config;
  });
  provideDemoSocket(() => createDemoSocket(data.messages));
};
