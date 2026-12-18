import { Chip, FormControl, MenuItem, Select, Typography } from "@mui/material";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import type { SortOrder } from "@/shared/lib/sortOrder";
import { COLORS } from "@/shared/theme/colors";
import {
  useSurfaceColors,
  useSurfaceInputSx,
} from "@/shared/theme/useSurfaceColors";
import CreateButton from "@/shared/ui/CreateButton";
import ActionIconButton from "@/shared/ui/data-table/ActionIconButton";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import IdChip from "@/shared/ui/data-table/IdChip";
import RowActions from "@/shared/ui/data-table/RowActions";
import StatusChip from "@/shared/ui/data-table/StatusChip";
import SurfaceFilter from "@/shared/ui/data-table/SurfaceFilter";
import SurfacePaginationFooter, {
  type PaginationProps,
} from "@/shared/ui/data-table/SurfacePaginationFooter";
import SurfacePanel from "@/shared/ui/data-table/SurfacePanel";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import SearchField from "@/shared/ui/form/SearchField";
import SortOrderSelect from "@/shared/ui/form/SortOrderSelect";
import {
  ROLE_FILTER_OPTIONS,
  type User,
  type UserRole,
  type UserRoleFilter,
} from "../../domain/user";

const ROLE_META: Record<
  UserRole,
  { label: string; color: "error" | "warning" | "info" | "default" }
> = {
  admin: { label: "Administrador", color: "error" },
  gerente_estoque: { label: "Gerente de Estoque", color: "warning" },
  entregador: { label: "Entregador", color: "info" },
  user: { label: "Usuário", color: "default" },
};

interface UsersPanelProps {
  users: User[];
  total: number;
  loading: boolean;
  error: string | null;
  search: string;
  role: UserRoleFilter;
  sortOrder: SortOrder;
  busyId: number | null;
  paginationProps: PaginationProps;
  onSearchChange: (search: string) => void;
  onRoleChange: (role: UserRoleFilter) => void;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  onCreate: () => void;
  onEdit: (user: User) => void;
  onToggleActive: (user: User) => void;
  onDelete: (user: User) => void;
}

const UsersPanel = ({
  users,
  total,
  loading,
  error,
  search,
  role,
  sortOrder,
  busyId,
  paginationProps,
  onSearchChange,
  onRoleChange,
  onSortOrderChange,
  onCreate,
  onEdit,
  onToggleActive,
  onDelete,
}: UsersPanelProps) => {
  const colors = useSurfaceColors();
  const inputSx = useSurfaceInputSx();
  const selectSx = { borderRadius: 2, bgcolor: colors.inputBg, fontSize: 13 };
  const bodySx = { color: colors.textBody };

  const columns: DataTableColumn<User>[] = [
    { key: "id", header: "#", render: (u) => <IdChip id={u.id} /> },
    {
      key: "name",
      header: "Nome",
      render: (u) => (
        <Typography
          sx={{ fontWeight: 600, fontSize: 13, color: colors.textPrimary }}
        >
          {u.name}
        </Typography>
      ),
    },
    { key: "email", header: "E-mail", render: (u) => u.email, cellSx: bodySx },
    {
      key: "role",
      header: "Papel",
      render: (u) => {
        const meta = ROLE_META[u.role] ?? ROLE_META.user;
        return (
          <Chip
            label={meta.label}
            size="small"
            color={meta.color}
            sx={{ fontWeight: 600, fontSize: 11, height: 22 }}
          />
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (u) => <StatusChip active={u.active} />,
    },
    {
      key: "actions",
      header: "Ações",
      render: (u) => {
        const busy = busyId === u.id;
        return (
          <RowActions
            disabled={busy}
            onEdit={() => onEdit(u)}
            onDelete={() => onDelete(u)}
          >
            <ActionIconButton
              title={u.active ? "Desativar" : "Ativar"}
              disabled={busy}
              loading={busy}
              onClick={() => onToggleActive(u)}
              color={u.active ? COLORS.danger : "#22c55e"}
              hoverColor={u.active ? COLORS.dangerHover : "#16a34a"}
              icon={
                <PowerSettingsNewIcon
                  sx={{ fontSize: 16, color: COLORS.white }}
                />
              }
            />
          </RowActions>
        );
      },
    },
  ];

  const hasFilters = Boolean(search || role !== "all");

  return (
    <SurfacePanel
      title="Listagem de usuários"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={
        <CreateButton onClick={onCreate}>Cadastrar usuário</CreateButton>
      }
      filters={
        <>
          <SurfaceFilter label="Buscar usuário" minWidth={220}>
            <SearchField
              placeholder="Digite o nome ou e-mail"
              value={search}
              onChange={onSearchChange}
              clearable
              sx={inputSx}
            />
          </SurfaceFilter>
          <SurfaceFilter label="Papel" minWidth={180}>
            <FormControl size="small" fullWidth>
              <Select
                value={role}
                onChange={(e) => onRoleChange(e.target.value as UserRoleFilter)}
                sx={selectSx}
              >
                {ROLE_FILTER_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </SurfaceFilter>
          <SurfaceFilter label="Ordenar" minWidth={160}>
            <SortOrderSelect
              value={sortOrder}
              onChange={onSortOrderChange}
              fullWidth
              inputSx={selectSx}
            />
          </SurfaceFilter>
        </>
      }
    >
      <SurfaceTable
        columns={columns}
        rows={users}
        getRowId={(u) => u.id}
        emptyMessage={
          hasFilters
            ? "Nenhum usuário encontrado para os filtros aplicados."
            : "Nenhum usuário cadastrado."
        }
      />
      <SurfacePaginationFooter
        total={total}
        paginationProps={paginationProps}
      />
    </SurfacePanel>
  );
};

export default UsersPanel;
