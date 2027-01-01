import type { Socket } from "socket.io-client";
import type {
  RealtimeChatMessage,
  RealtimeSessionReady,
} from "@/shared/realtime/realtimeSocket";

type Listener = (payload?: unknown) => void;
type Ack = (response: { ok: boolean }) => void;

const REPLY_DELAY_MS = 1500;

const UNIT = {
  id: 1,
  name: "Matriz Fortaleza",
  parentStoreId: null,
  isMain: true,
};

const sender = (
  id: number,
  name: string,
  role: "principal" | "branch",
): RealtimeChatMessage["sender"] => ({
  id,
  name,
  email: `conta${id}@demo.fastone`,
  role,
  unitStoreId: UNIT.id,
});

const VISITOR = sender(1, "Visitante", "principal");
const HELENA = sender(2, "Helena Prado", "branch");
const BRUNO = sender(3, "Bruno Castro", "branch");

const SESSION: RealtimeSessionReady = { account: VISITOR, units: [UNIT] };

const HISTORY: [RealtimeChatMessage["sender"], string, number][] = [
  [BRUNO, "Bom dia! Os pedidos da Aldeota já saíram.", 95],
  [HELENA, "Ótimo. O DEM1A03 precisa passar na oficina hoje.", 80],
  [BRUNO, "Combinado, a Camila leva depois do almoço.", 72],
];

export const createDemoSocket = (
  messages: RealtimeChatMessage[],
  now = Date.now(),
): Socket => {
  const listeners = new Map<string, Set<Listener>>();

  const addMessage = (
    author: RealtimeChatMessage["sender"],
    text: string | null,
    createdAt: number,
    image: { base64?: string | null; mimeType?: string | null } = {},
  ): RealtimeChatMessage => {
    const message: RealtimeChatMessage = {
      id: (messages[messages.length - 1]?.id ?? 0) + 1,
      unitStoreId: UNIT.id,
      text,
      imageBase64: image.base64 ?? null,
      imageMimeType: image.mimeType ?? null,
      createdAt: new Date(createdAt).toISOString(),
      sender: author,
      unitStore: { id: UNIT.id, name: UNIT.name },
    };
    messages.push(message);
    return message;
  };

  if (!messages.length) {
    HISTORY.forEach(([author, text, minutes]) =>
      addMessage(author, text, now - minutes * 60_000),
    );
  }

  const dispatch = (event: string, payload?: unknown): void => {
    [...(listeners.get(event) ?? [])].forEach((listener) => listener(payload));
  };

  const setTyping = (isTyping: boolean): void =>
    dispatch("chat:typing", {
      accountId: HELENA.id,
      name: HELENA.name,
      isTyping,
    });

  const replyToVisitor = (): void => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      dispatch(
        "chat:message",
        addMessage(
          HELENA,
          "Recebido! Esta é uma resposta automática da demonstração.",
          Date.now(),
        ),
      );
    }, REPLY_DELAY_MS);
  };

  const actions: Record<
    string,
    (payload: Record<string, unknown>, ack?: Ack) => void
  > = {
    "chat:fetch-history": () => {
      setTimeout(() => dispatch("chat:history", [...messages]));
    },
    "chat:send": (payload, ack) => {
      const message = addMessage(
        VISITOR,
        (payload.text as string) || null,
        Date.now(),
        {
          base64: payload.imageBase64 as string | null,
          mimeType: payload.imageMimeType as string | null,
        },
      );
      ack?.({ ok: true });
      dispatch("chat:message", message);
      replyToVisitor();
    },
    "chat:delete-message": ({ messageId }, ack) => {
      const index = messages.findIndex(({ id }) => id === messageId);
      if (index >= 0) messages.splice(index, 1);
      ack?.({ ok: true });
      dispatch("chat:message-deleted", { messageId });
    },
  };

  const socket = {
    connected: true,
    active: true,
    on: (event: string, listener: Listener) => {
      listeners.set(
        event,
        (listeners.get(event) ?? new Set<Listener>()).add(listener),
      );
      if (event === "session:ready") setTimeout(() => listener(SESSION));
      return socket;
    },
    off: (event: string, listener: Listener) => {
      listeners.get(event)?.delete(listener);
      return socket;
    },
    emit: (event: string, payload: Record<string, unknown> = {}, ack?: Ack) => {
      actions[event]?.(payload, ack);
      return socket;
    },
    connect: () => socket,
    disconnect: () => {
      listeners.clear();
      return socket;
    },
  };

  return socket as unknown as Socket;
};
