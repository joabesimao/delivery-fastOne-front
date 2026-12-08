import { useConsumedLocationState } from "./useConsumedLocationState";

export const OPEN_CREATE_STATE = { openCreate: true } as const;

export const useOpenCreateOnArrival = () =>
  Boolean(
    useConsumedLocationState<Partial<typeof OPEN_CREATE_STATE>>()?.openCreate,
  );
