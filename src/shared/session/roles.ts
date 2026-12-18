export const ADMIN_ROLES = ["admin"] as const;
export const MANAGER_ROLES = ["admin", "gerente_estoque"] as const;
export const OPERATOR_WRITE_ROLES = [
  "admin",
  "gerente_estoque",
  "user",
] as const;
