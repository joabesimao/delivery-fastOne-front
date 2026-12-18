export type DeliveryStatus = "actived" | "delivered" | "finished" | "canceled";

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, string> = {
  actived: "Aguardando aceite",
  delivered: "Em Trânsito",
  finished: "Entregue",
  canceled: "Cancelado",
};

export const DELIVERY_STATUS_OPTIONS = (
  Object.keys(DELIVERY_STATUS_LABEL) as DeliveryStatus[]
).map((value) => ({ value, label: DELIVERY_STATUS_LABEL[value] }));

export interface DeliveryDeliveryman {
  id: number;
  name: string;
  lastName: string;
  phone: string;
}

export interface DeliveryClient {
  name: string;
  phone: string;
}

export interface DeliveryAddress {
  street: string;
  numberHouse: string;
  neighborhood: string;
  city: string;
  reference: string;
}

export interface Delivery {
  id: number;
  quantity: string;
  amount: number;
  createdAt: string;
  receivedAt: string | null;
  finishedAt: string | null;
  status: DeliveryStatus;
  deliverymanId: number | null;
  deliveryman: DeliveryDeliveryman | null;
  unitStoreName: string | null;
  client: DeliveryClient;
  address: DeliveryAddress;
}

export const isFinishedDelivery = (delivery: Delivery): boolean =>
  delivery.status === "finished";

export const isCanceledDelivery = (delivery: Delivery): boolean =>
  delivery.status === "canceled";

export const isOpenDelivery = (delivery: Delivery): boolean =>
  delivery.status === "actived" || delivery.status === "delivered";

export const deliveryDeliverymanName = (
  deliveryman: Pick<DeliveryDeliveryman, "name" | "lastName">,
): string => `${deliveryman.name} ${deliveryman.lastName}`.trim();

export const deliveryStreetLine = ({ street, numberHouse }: DeliveryAddress) =>
  `${street}, ${numberHouse}`;
