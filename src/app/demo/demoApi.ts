import { businessDayKey } from "@/shared/lib/date/formatDate";
import { shiftDateOnly } from "@/shared/lib/date/dateOnly";
import type {
  DemoData,
  DemoFuelRefill,
  DemoOilChange,
  DemoOrder,
  DemoRegister,
} from "./demoData";

export interface DemoRequest {
  method: string;
  path: string;
  params: Record<string, string>;
  body: Record<string, unknown>;
}

interface Row {
  id: number;
}

type Handler = (request: DemoRequest, id: number) => unknown;

const nextId = (rows: Row[]): number =>
  rows.reduce((highest, { id }) => Math.max(highest, id), 0) + 1;

const findById = <T extends Row>(rows: T[], id: number): T | undefined =>
  rows.find((row) => row.id === id);

const update = (rows: Row[], id: number, changes: object): void => {
  Object.assign(findById(rows, id) ?? {}, changes);
};

const remove = (rows: Row[], id: number): void => {
  const index = rows.findIndex((row) => row.id === id);
  if (index >= 0) rows.splice(index, 1);
};

const includesText = (value: string, term: string): boolean =>
  value.toLowerCase().includes(term.toLowerCase());

const weekdayOf = (day: string): string =>
  new Date(`${day}T12:00:00Z`)
    .toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" })
    .replace(".", "");

const daysBetween = (start: string, end: string): string[] => {
  const days: string[] = [];
  for (let day = start; day <= end; day = shiftDateOnly(day, 1)) days.push(day);
  return days;
};

const daySpan = (start: string, end: string): number =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;

export const createDemoApi = (data: DemoData) => {
  const crud = <T extends Row>(
    path: string,
    rows: T[],
    view: (row: T) => unknown = (row) => row,
    prepare: (body: Record<string, unknown>) => object = (body) => body,
    emptyFields: object = {},
  ): Record<string, Handler> => ({
    [`get ${path}`]: () => rows.map(view),
    [`post ${path}`]: ({ body }) => {
      const row = { id: nextId(rows), ...emptyFields, ...prepare(body) } as T;
      rows.push(row);
      return view(row);
    },
    [`put ${path}/:id`]: ({ body }, id) =>
      update(
        rows,
        id,
        prepare({ ...findById(rows, id), ...emptyFields, ...body }),
      ),
    [`delete ${path}/:id`]: (_request, id) => remove(rows, id),
  });

  const deliverymanOf = (id: number | null) =>
    data.deliverymen.find((deliveryman) => deliveryman.id === id) ?? null;

  const withFleetRefs = <
    T extends { vehicleId: number; deliverymanId: number },
  >(
    row: T,
  ) => ({
    ...row,
    vehicle: findById(data.vehicles, row.vehicleId) ?? null,
    deliveryman: deliverymanOf(row.deliverymanId),
  });

  const toOrder = (order: DemoOrder) => ({
    ...order,
    receivedAt: order.data,
    unitStore: { name: "Matriz Fortaleza" },
    deliveryman: deliverymanOf(order.deliverymanId),
    Register: findById(data.registers, order.registerId) ?? null,
  });

  const toClient = ({ id, client, address }: DemoRegister) => ({
    ...client,
    Register: { id, address },
  });

  const ordersBetween = (start: string, end: string): DemoOrder[] =>
    data.orders.filter(({ data: createdAt, status }) => {
      const day = businessDayKey(createdAt);
      return status !== "canceled" && day >= start && day <= end;
    });

  const revenueBetween = (start: string, end: string): number =>
    ordersBetween(start, end)
      .filter(({ status }) => status === "finished")
      .reduce((total, { amount }) => total + amount, 0);

  const overview: Handler = ({ params: { startDate, endDate } }) => {
    const span = daySpan(startDate, endDate);
    return {
      metrics: {
        clients: data.registers.length,
        deliverymen: data.deliverymen.length,
        activeDeliveries: ordersBetween(startDate, endDate).filter(
          ({ status }) => status !== "finished",
        ).length,
        deliveredRevenue: revenueBetween(startDate, endDate),
        deliveredRevenuePreviousPeriod: revenueBetween(
          shiftDateOnly(startDate, -span),
          shiftDateOnly(startDate, -1),
        ),
        cities: data.cities.length,
        neighborhoods: data.neighborhoods.length,
      },
    };
  };

  const performance: Handler = ({ params: { startDate, endDate } }) => {
    const orders = ordersBetween(startDate, endDate);
    const days = daysBetween(startDate, endDate).map((date) => ({
      date,
      label: weekdayOf(date),
      total: orders.filter((order) => businessDayKey(order.data) === date)
        .length,
    }));
    const minutes = orders.flatMap(({ data: createdAt, finishedAt }) =>
      finishedAt
        ? [(Date.parse(finishedAt) - Date.parse(createdAt)) / 60_000]
        : [],
    );
    const peakDay = [...days].sort((a, b) => b.total - a.total)[0];
    return {
      days,
      totalOrders: orders.length,
      avgDeliveryMinutes: minutes.length
        ? Math.round(
            minutes.reduce((sum, value) => sum + value, 0) / minutes.length,
          )
        : null,
      peakDay: peakDay?.total ? peakDay : null,
    };
  };

  const ranking: Handler = ({ params }) => {
    const page = Number(params.page ?? 1);
    const pageSize = Number(params.pageSize ?? 10);
    const orders = ordersBetween(params.startDate, params.endDate).filter(
      ({ status }) =>
        !params.status || params.status === "all" || status === params.status,
    );
    const items = data.deliverymen
      .map(({ id, name, lastName }) => ({
        deliverymanId: id,
        deliverymanName: `${name} ${lastName}`,
        totalDeliveries: orders.filter(
          ({ deliverymanId }) => deliverymanId === id,
        ).length,
      }))
      .filter(({ totalDeliveries }) => totalDeliveries > 0)
      .sort((a, b) => b.totalDeliveries - a.totalDeliveries);
    return {
      items: items.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      totalItems: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
      totalDeliveries: orders.length,
    };
  };

  const search: Handler = ({ params: { q = "" } }) => ({
    orders: data.orders
      .map(toOrder)
      .filter(
        ({ id, Register }) =>
          String(id) === q || includesText(Register?.client.name ?? "", q),
      )
      .slice(-5)
      .map(({ id, status, amount, Register, deliveryman }) => ({
        id,
        status,
        amount,
        clientName: Register?.client.name ?? "",
        deliverymanName: deliveryman
          ? `${deliveryman.name} ${deliveryman.lastName}`
          : null,
      })),
    clients: data.registers
      .map(({ client }) => client)
      .filter(({ name, cpf }) => includesText(name, q) || cpf.includes(q)),
    deliverymen: data.deliverymen.filter(({ name, lastName }) =>
      includesText(`${name} ${lastName}`, q),
    ),
  });

  const saveRegister = (
    register: DemoRegister | undefined,
    body: Record<string, unknown>,
  ): void => {
    Object.assign(register?.client ?? {}, body.client);
    Object.assign(register?.address ?? {}, body.address);
  };

  const unreadCount = (): number =>
    data.notifications.filter(({ readAt }) => !readAt).length;

  const markRead = (matches: (row: Row & { type: string }) => boolean): void =>
    data.notifications.forEach((notification) => {
      if (!notification.readAt && matches(notification))
        notification.readAt = new Date().toISOString();
    });

  const withNextChange = (body: Record<string, unknown>): object => ({
    ...body,
    nextChangeKm: Number(body.km) + data.oilChangeConfig.intervalKm,
  });

  const withDrivenKm = (body: Record<string, unknown>): object => {
    const previousKm = data.fuelRefills
      .filter(
        ({ id, vehicleId, km }) =>
          id !== body.id &&
          vehicleId === body.vehicleId &&
          km < Number(body.km),
      )
      .reduce<number | null>(
        (highest, { km }) => Math.max(highest ?? 0, km),
        null,
      );
    return {
      ...body,
      previousKm,
      kmDriven: previousKm === null ? null : Number(body.km) - previousKm,
    };
  };

  const handlers: Record<string, Handler> = {
    ...crud("/city", data.cities),
    ...crud("/neighborhood", data.neighborhoods, (row) => ({
      ...row,
      city: findById(data.cities, row.cityId) ?? null,
    })),
    ...crud("/deliveryman", data.deliverymen, undefined, undefined, {
      cpf: null,
    }),
    ...crud("/vehicle", data.vehicles, undefined, undefined, {
      brand: null,
      deliverymanId: null,
    }),
    ...crud<DemoOilChange>(
      "/oil-change-log",
      data.oilChanges,
      withFleetRefs,
      withNextChange,
    ),
    ...crud<DemoFuelRefill>(
      "/fuel-refill",
      data.fuelRefills,
      withFleetRefs,
      withDrivenKm,
    ),
    ...crud("/account", data.accounts),
    ...crud("/orderDelivery", data.orders, toOrder),
    "get /chat/search": ({ params: { q = "" } }) => ({
      messages: data.messages.filter(({ text }) => includesText(text ?? "", q)),
    }),
    "get /account": ({ params: { q = "", role } }) =>
      data.accounts.filter(
        (account) =>
          (!role || account.role === role) &&
          (includesText(account.name, q) || includesText(account.email, q)),
      ),
    "post /account/staff": ({ body: { name, email, role } }) => {
      data.accounts.push({
        id: nextId(data.accounts),
        name: String(name),
        email: String(email),
        role: String(role),
        active: true,
      });
    },
    "post /orderDelivery": ({ body }) => {
      const order: DemoOrder = {
        id: nextId(data.orders),
        registerId: Number(body.registerId),
        deliverymanId: body.deliverymanId ? Number(body.deliverymanId) : null,
        quantity: String(body.quantity),
        amount: Number(body.amount),
        data: new Date().toISOString(),
        finishedAt: null,
        status: "actived",
      };
      data.orders.push(order);
      return toOrder(order);
    },
    "put /orderDelivery/:id": ({ body }, id) =>
      update(data.orders, id, {
        ...body,
        ...(body.status === "finished"
          ? { finishedAt: new Date().toISOString() }
          : {}),
      }),
    "get /orderDelivery/ranking/deliveryman": ranking,
    "get /client": () => data.registers.map(toClient),
    "put /client/:id": ({ body }, id) =>
      saveRegister(
        data.registers.find(({ client }) => client.id === id),
        { client: body },
      ),
    "get /register": () => data.registers,
    "post /register": ({ body }) => {
      const id = nextId(data.registers);
      data.registers.push({
        id,
        client: { id, status: true, ...(body.client as object) },
        address: body.address,
      } as DemoRegister);
      return { id };
    },
    "put /register/:id": ({ body }, id) =>
      saveRegister(findById(data.registers, id), body),
    "get /dashboard/overview": overview,
    "get /dashboard/performance": performance,
    "get /search": search,
    "get /oil-change-config": () => data.oilChangeConfig,
    "put /oil-change-config": ({ body }) => {
      data.oilChangeConfig.intervalKm = Number(body.intervalKm);
    },
    "get /notifications": ({ params }) => ({
      items: data.notifications.filter(
        ({ readAt }) => params.unreadOnly !== "true" || !readAt,
      ),
      nextCursor: null,
    }),
    "get /notifications/unread-count": () => ({ unreadCount: unreadCount() }),
    "put /notifications/:id/read": (_request, id) =>
      markRead((notification) => notification.id === id),
    "put /notifications/read-all": ({ body }) =>
      markRead(({ type }) => !body.type || type === body.type),
    "delete /notifications/:id": (_request, id) =>
      remove(data.notifications, id),
    "post /notifications/broadcast": () => ({
      recipients: data.accounts.length,
    }),
    "post /logout": () => null,
  };

  return (request: DemoRequest): { found: boolean; data: unknown } => {
    const id = Number(request.path.match(/\/(\d+)(?=\/|$)/)?.[1]);
    const pattern = request.path.replace(/\/\d+(?=\/|$)/, "/:id");
    const handler = handlers[`${request.method.toLowerCase()} ${pattern}`];
    if (!handler) return { found: false, data: null };
    const result = handler(request, id);
    return { found: true, data: structuredClone(result ?? null) };
  };
};

export type DemoApi = ReturnType<typeof createDemoApi>;
