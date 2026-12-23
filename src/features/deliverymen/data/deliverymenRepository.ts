import { createCrudRepository } from "@/shared/api/createCrudRepository";
import type { Deliveryman, DeliverymanInput } from "../domain/deliveryman";

interface DeliverymanDto {
  id: number;
  name: string;
  lastName: string;
  phone?: string | null;
  cpf?: string | null;
  numberQualification?: string | null;
  accountId?: number | null;
}

const toDeliveryman = (dto: DeliverymanDto): Deliveryman => ({
  id: dto.id,
  name: dto.name,
  lastName: dto.lastName,
  phone: dto.phone ?? "",
  cpf: dto.cpf || null,
  numberQualification: dto.numberQualification ?? "",
  accountId: dto.accountId ?? null,
});

export const deliverymenRepository = createCrudRepository<
  DeliverymanDto,
  Deliveryman,
  DeliverymanInput
>("/deliveryman", toDeliveryman);
