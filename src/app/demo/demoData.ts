import type { RealtimeChatMessage } from "@/shared/realtime/realtimeSocket";
import { businessDayKey } from "@/shared/lib/date/formatDate";
import { shiftDateOnly } from "@/shared/lib/date/dateOnly";

export type DemoOrderStatus = "actived" | "delivered" | "finished" | "canceled";

export interface DemoRegister {
  id: number;
  client: {
    id: number;
    name: string;
    cpf: string;
    phone: string;
    status: boolean;
  };
  address: {
    street: string;
    neighborhood: string;
    numberHouse: number;
    reference: string;
    city: string;
  };
}

export interface DemoDeliveryman {
  id: number;
  name: string;
  lastName: string;
  phone: string;
  cpf: string;
  numberQualification: string;
  accountId: number | null;
}

export interface DemoVehicle {
  id: number;
  plate: string;
  model: string;
  brand: string;
  deliverymanId: number | null;
}

export interface DemoOrder {
  id: number;
  registerId: number;
  deliverymanId: number | null;
  quantity: string;
  amount: number;
  data: string;
  finishedAt: string | null;
  status: DemoOrderStatus;
}

export interface DemoOilChange {
  id: number;
  vehicleId: number;
  deliverymanId: number;
  km: number;
  nextChangeKm: number;
  changeDate: string;
}

export interface DemoFuelRefill {
  id: number;
  vehicleId: number;
  deliverymanId: number;
  km: number;
  previousKm: number | null;
  kmDriven: number | null;
  liters: number;
  pricePerLiter: number;
  totalValue: number;
  refillDate: string;
}

export interface DemoAccount {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export interface DemoNotification {
  id: number;
  recipientId: number;
  type: string;
  title: string;
  body: string;
  link: string | null;
  data: null;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const MINUTE_MS = 60_000;
const HISTORY_DAYS = 45;
const OIL_INTERVAL_KM = 3000;

const CITIES = ["Fortaleza", "Caucaia", "Maracanaú"];
const NEIGHBORHOODS: [string, number][] = [
  ["Aldeota", 1],
  ["Meireles", 1],
  ["Messejana", 1],
  ["Parangaba", 1],
  ["Cumbuco", 2],
  ["Icaraí", 2],
  ["Pajuçara", 3],
  ["Jereissati", 3],
];
const CLIENT_NAMES = [
  "Mercadinho Bom Preço",
  "Padaria Pão Dourado",
  "Farmácia Vida Plena",
  "Ana Beatriz Moura",
  "Carlos Eduardo Lima",
  "Restaurante Sabor do Mar",
  "Juliana Ferreira",
  "Papelaria Ponto Certo",
  "Marcos Vinícius Rocha",
  "Pet Shop Amigo Fiel",
  "Fernanda Albuquerque",
  "Oficina do Bairro",
];
const STREETS = [
  "Rua das Acácias",
  "Avenida dos Coqueiros",
  "Rua do Farol",
  "Travessa das Flores",
  "Rua Boa Vista",
  "Avenida Litorânea",
];
const DELIVERYMEN: [string, string][] = [
  ["Rafael", "Moura"],
  ["Lucas", "Teixeira"],
  ["Camila", "Rocha"],
  ["Diego", "Nunes"],
  ["Patrícia", "Gomes"],
];
const VEHICLES: [string, string, string][] = [
  ["DEM1A01", "CG 160", "Honda"],
  ["DEM1A02", "Factor 150", "Yamaha"],
  ["DEM1A03", "Fiorino", "Fiat"],
  ["DEM1A04", "Biz 125", "Honda"],
  ["DEM1A05", "Kangoo", "Renault"],
];

const createRandom = (seed: number) => {
  let state = seed;
  return (max: number): number => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return Math.floor((state / 2147483648) * max);
  };
};

const checkDigit = (digits: number[]): number => {
  const sum = digits.reduce(
    (total, digit, index) => total + digit * (digits.length + 1 - index),
    0,
  );
  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
};

const fictitiousCpf = (id: number): string => {
  const base = String(900000000 + id)
    .split("")
    .map(Number);
  const first = checkDigit(base);
  return [...base, first, checkDigit([...base, first])].join("");
};

const phoneOf = (id: number): string => `8590000${String(id).padStart(4, "0")}`;

export const createDemoData = (now = new Date()) => {
  const random = createRandom(7);
  const today = businessDayKey(now);
  const dayAgo = (days: number): string => shiftDateOnly(today, -days);

  const cities = CITIES.map((name, index) => ({ id: index + 1, name }));
  const neighborhoods = NEIGHBORHOODS.map(([name, cityId], index) => ({
    id: index + 1,
    name,
    cityId,
  }));

  const registers: DemoRegister[] = CLIENT_NAMES.map((name, index) => {
    const neighborhood = neighborhoods[index % neighborhoods.length];
    return {
      id: index + 1,
      client: {
        id: index + 1,
        name,
        cpf: fictitiousCpf(index + 1),
        phone: phoneOf(index + 1),
        status: index !== 7,
      },
      address: {
        street: STREETS[index % STREETS.length],
        neighborhood: neighborhood.name,
        numberHouse: 100 + index * 37,
        reference: index % 3 === 0 ? "Próximo à praça" : "",
        city: CITIES[neighborhood.cityId - 1],
      },
    };
  });

  const accounts: DemoAccount[] = [
    ["Visitante", "visitante@demo.fastone", "admin"],
    ["Helena Prado", "helena@demo.fastone", "gerente_estoque"],
    ["Bruno Castro", "bruno@demo.fastone", "user"],
    ...DELIVERYMEN.map(([name, lastName]) => [
      `${name} ${lastName}`,
      `${name.normalize("NFD").replace(/\W/g, "").toLowerCase()}@demo.fastone`,
      "entregador",
    ]),
  ].map(([name, email, role], index) => ({
    id: index + 1,
    name,
    email,
    role,
    active: true,
  }));

  const deliverymen: DemoDeliveryman[] = DELIVERYMEN.map(
    ([name, lastName], index) => ({
      id: index + 1,
      name,
      lastName,
      phone: phoneOf(100 + index),
      cpf: fictitiousCpf(100 + index),
      numberQualification: String(90000000000 + index),
      accountId: index + 4,
    }),
  );

  const vehicles: DemoVehicle[] = VEHICLES.map(
    ([plate, model, brand], index) => ({
      id: index + 1,
      plate,
      model,
      brand,
      deliverymanId: index + 1,
    }),
  );

  const orders: DemoOrder[] = [];
  const addOrder = (createdAt: Date, status: DemoOrderStatus): void => {
    const weighted = Math.min(random(7), random(7));
    orders.push({
      id: orders.length + 1,
      registerId: random(registers.length) + 1,
      deliverymanId: (weighted % deliverymen.length) + 1,
      quantity: String(random(4) + 1),
      amount: 25 + random(160) + random(2) * 0.5,
      data: createdAt.toISOString(),
      finishedAt:
        status === "finished"
          ? new Date(
              createdAt.getTime() + (22 + random(35)) * MINUTE_MS,
            ).toISOString()
          : null,
      status,
    });
  };

  for (let days = HISTORY_DAYS; days >= 1; days -= 1) {
    const total = 3 + random(6);
    for (let index = 0; index < total; index += 1) {
      const hour = String(9 + index).padStart(2, "0");
      const minute = String(random(60)).padStart(2, "0");
      addOrder(
        new Date(`${dayAgo(days)}T${hour}:${minute}:00-03:00`),
        random(18) === 0 ? "canceled" : "finished",
      );
    }
  }
  const todayStatuses: DemoOrderStatus[] = [
    "finished",
    "finished",
    "finished",
    "finished",
    "delivered",
    "delivered",
    "actived",
    "actived",
    "actived",
  ];
  const startOfToday = new Date(`${today}T00:00:00-03:00`).getTime();
  const step = (now.getTime() - startOfToday) / (todayStatuses.length + 1);
  todayStatuses.forEach((status, index) => {
    addOrder(new Date(startOfToday + step * (index + 1)), status);
  });

  const oilChanges: DemoOilChange[] = vehicles.flatMap((vehicle) =>
    [70, 12].map((days, index) => {
      const km = 12000 + vehicle.id * 1500 + index * 2900;
      return {
        id: vehicle.id * 2 - 1 + index,
        vehicleId: vehicle.id,
        deliverymanId: vehicle.id,
        km,
        nextChangeKm: km + OIL_INTERVAL_KM,
        changeDate: `${dayAgo(days + vehicle.id)}T00:00:00.000Z`,
      };
    }),
  );

  const fuelRefills: DemoFuelRefill[] = vehicles.flatMap((vehicle) =>
    [24, 16, 8, 1].map((days, index) => {
      const liters = 9 + random(5);
      const km = 15000 + vehicle.id * 1500 + index * 310;
      return {
        id: (vehicle.id - 1) * 4 + index + 1,
        vehicleId: vehicle.id,
        deliverymanId: vehicle.id,
        km,
        previousKm: index === 0 ? null : km - 310,
        kmDriven: index === 0 ? null : 310,
        liters,
        pricePerLiter: 6.299,
        totalValue: Number((liters * 6.299).toFixed(2)),
        refillDate: `${dayAgo(days)}T00:00:00.000Z`,
      };
    }),
  );

  const notifications: DemoNotification[] = [
    {
      type: "oil_change_due",
      title: "Troca de óleo próxima",
      body: "O veículo DEM1A03 está perto da próxima troca de óleo.",
      link: "/listagem-trocas-oleo",
      minutes: 35,
    },
    {
      type: "fuel_refill_created",
      title: "Novo abastecimento",
      body: "Rafael Moura registrou um abastecimento do DEM1A01.",
      link: "/listagem-abastecimentos",
      minutes: 190,
    },
    {
      type: "admin_notice",
      title: "Aviso da gestão",
      body: "Reunião de alinhamento na sexta-feira, às 9h.",
      link: null,
      minutes: 1500,
    },
  ].map(({ minutes, ...notification }, index) => {
    const createdAt = new Date(
      now.getTime() - minutes * MINUTE_MS,
    ).toISOString();
    return {
      ...notification,
      id: 3 - index,
      recipientId: 1,
      data: null,
      readAt: index === 2 ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    };
  });

  return {
    cities,
    neighborhoods,
    registers,
    accounts,
    deliverymen,
    vehicles,
    orders,
    oilChanges,
    fuelRefills,
    notifications,
    messages: [] as RealtimeChatMessage[],
    oilChangeConfig: { intervalKm: OIL_INTERVAL_KM },
  };
};

export type DemoData = ReturnType<typeof createDemoData>;
