import {
  cpfMask,
  isValidCPF,
  isValidPhone,
  phoneMask,
  stripCPF,
  stripPhone,
} from "@/shared/lib/masks";
import { matchesCpf } from "@/shared/lib/search";

export interface Deliveryman {
  id: number;
  name: string;
  lastName: string;
  phone: string;
  cpf: string | null;
  numberQualification: string;
  accountId: number | null;
}

export type DeliverymanSummary = Pick<Deliveryman, "id" | "name" | "lastName">;

export interface DeliverymanInput {
  name: string;
  lastName: string;
  phone: string;
  cpf?: string;
  numberQualification: string;
  accountId: number | null;
}

export interface DeliverymanFormValues {
  name: string;
  lastName: string;
  phone: string;
  cpf: string;
  numberQualification: string;
  accountId: string;
}

export interface DeliverymanAccount {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

export interface DeliverymanAccountOption {
  value: string;
  label: string;
}

export type DeliverymanAccountsStatus = "loading" | "error" | "ready";

export const NO_ACCOUNT_OPTION: DeliverymanAccountOption = {
  value: "",
  label: "Sem conta vinculada",
};

export type DeliverymanFormErrors = Partial<
  Record<keyof DeliverymanFormValues, string>
>;

export interface RegisteredDocuments {
  cpfs: Set<string>;
  qualifications: Set<string>;
}

export const deliverymanFullName = (deliveryman: DeliverymanSummary): string =>
  `${deliveryman.name} ${deliveryman.lastName}`;

export const emptyDeliverymanForm: DeliverymanFormValues = {
  name: "",
  lastName: "",
  phone: "",
  cpf: "",
  numberQualification: "",
  accountId: NO_ACCOUNT_OPTION.value,
};

export const toDeliverymanFormValues = (
  deliveryman: Deliveryman,
): DeliverymanFormValues => ({
  name: deliveryman.name,
  lastName: deliveryman.lastName,
  phone: phoneMask(deliveryman.phone),
  cpf: deliveryman.cpf ? cpfMask(deliveryman.cpf) : "",
  numberQualification: deliveryman.numberQualification,
  accountId:
    deliveryman.accountId === null
      ? NO_ACCOUNT_OPTION.value
      : String(deliveryman.accountId),
});

const accountLabel = (account: DeliverymanAccount): string =>
  `${account.name} (${account.email})${account.active ? "" : " · inativa"}`;

export const buildAccountOptions = (
  accounts: DeliverymanAccount[],
  deliverymen: Deliveryman[],
  editing: Deliveryman | null,
): DeliverymanAccountOption[] => {
  const linkedElsewhere = new Set(
    deliverymen
      .filter((d) => d.id !== editing?.id && d.accountId !== null)
      .map((d) => d.accountId),
  );
  const options = accounts
    .filter((account) => !linkedElsewhere.has(account.id))
    .map((account) => ({
      value: String(account.id),
      label: accountLabel(account),
    }));
  const currentId = editing?.accountId ?? null;
  const currentMissing =
    currentId !== null && !accounts.some((account) => account.id === currentId);
  return [
    NO_ACCOUNT_OPTION,
    ...(currentMissing
      ? [{ value: String(currentId), label: `Conta #${currentId}` }]
      : []),
    ...options,
  ];
};

export const collectRegisteredDocuments = (
  deliverymen: Deliveryman[],
  excludeId?: number,
): RegisteredDocuments => {
  const others = deliverymen.filter((d) => d.id !== excludeId);
  return {
    cpfs: new Set(
      others
        .map((d) => stripCPF(d.cpf ?? ""))
        .filter((cpf) => cpf.length === 11),
    ),
    qualifications: new Set(
      others.map((d) => d.numberQualification).filter(Boolean),
    ),
  };
};

export interface DeliverymanFilters {
  name: string;
  phone: string;
  cpf: string;
}

export const filterDeliverymen = (
  deliverymen: Deliveryman[],
  filters: DeliverymanFilters,
): Deliveryman[] => {
  const nameTerm = filters.name.trim().toLowerCase();
  const phoneTerm = stripPhone(filters.phone.trim().toLowerCase());
  return deliverymen.filter(
    (d) =>
      (!nameTerm ||
        `${d.name} ${d.lastName}`.toLowerCase().includes(nameTerm)) &&
      (!filters.phone.trim() || stripPhone(d.phone).includes(phoneTerm)) &&
      matchesCpf(filters.cpf, d.cpf),
  );
};

export const validateDeliverymanForm = (
  values: DeliverymanFormValues,
  registered: RegisteredDocuments,
  { requireCpf = true }: { requireCpf?: boolean } = {},
): DeliverymanFormErrors => {
  const errors: DeliverymanFormErrors = {};
  if (!values.name.trim()) errors.name = "Informe o nome.";
  if (!values.lastName.trim()) errors.lastName = "Informe o sobrenome.";
  if (!values.phone.trim()) errors.phone = "Informe o telefone.";
  else if (!isValidPhone(values.phone))
    errors.phone = "Telefone inválido. Use DDD + número.";
  if (!values.cpf.trim()) {
    if (requireCpf) errors.cpf = "Informe o CPF.";
  } else if (!isValidCPF(values.cpf))
    errors.cpf =
      "CPF inválido. Use o formato XXX.XXX.XXX-XX ou apenas números.";
  else if (registered.cpfs.has(stripCPF(values.cpf)))
    errors.cpf = "Este CPF já está cadastrado no sistema.";
  if (!values.numberQualification.trim())
    errors.numberQualification = "Informe o número da habilitação.";
  else if (registered.qualifications.has(values.numberQualification))
    errors.numberQualification =
      "Esta habilitação já está cadastrada no sistema.";
  return errors;
};

export const toDeliverymanInput = (
  values: DeliverymanFormValues,
): DeliverymanInput => ({
  name: values.name.trim(),
  lastName: values.lastName.trim(),
  phone: stripPhone(values.phone),
  cpf: values.cpf ? stripCPF(values.cpf) : undefined,
  numberQualification: values.numberQualification,
  accountId: values.accountId ? Number(values.accountId) : null,
});
