import { stripCPF } from "./masks";

export const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const matchesSearch = (
  search: string,
  values: ReadonlyArray<string | null | undefined>,
) => {
  const term = normalizeSearch(search);
  return (
    !term || values.some((value) => normalizeSearch(value ?? "").includes(term))
  );
};

export const matchesCpf = (search: string, cpf: string | null) => {
  const term = stripCPF(search);
  return !term || stripCPF(cpf ?? "").includes(term);
};
