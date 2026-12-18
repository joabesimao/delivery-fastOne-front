import { useMemo } from "react";
import { MenuItem, TextField } from "@mui/material";
import type { City } from "@/features/cities";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceInputSx } from "@/shared/theme/useSurfaceColors";
import CreateButton from "@/shared/ui/CreateButton";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import IdChip from "@/shared/ui/data-table/IdChip";
import RowActions from "@/shared/ui/data-table/RowActions";
import SurfaceFilter from "@/shared/ui/data-table/SurfaceFilter";
import SurfacePanel from "@/shared/ui/data-table/SurfacePanel";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import SearchField from "@/shared/ui/form/SearchField";
import {
  filterNeighborhoods,
  type Neighborhood,
  type NeighborhoodFilters,
} from "../../domain/neighborhood";

interface NeighborhoodsPanelProps {
  neighborhoods: Neighborhood[];
  cities: City[];
  filters: NeighborhoodFilters;
  loading: boolean;
  error: string | null;
  busyNeighborhoodId: number | null;
  onFiltersChange: (changes: Partial<NeighborhoodFilters>) => void;
  onCreate: () => void;
  onEdit: (neighborhood: Neighborhood) => void;
  onDelete?: (neighborhood: Neighborhood) => void;
}

const NeighborhoodsPanel = ({
  neighborhoods,
  cities,
  filters,
  loading,
  error,
  busyNeighborhoodId,
  onFiltersChange,
  onCreate,
  onEdit,
  onDelete,
}: NeighborhoodsPanelProps) => {
  const inputSx = useSurfaceInputSx();
  const cityId = cities.some((city) => String(city.id) === filters.cityId)
    ? filters.cityId
    : "";
  const visibleNeighborhoods = useMemo(
    () =>
      filterNeighborhoods(neighborhoods, { search: filters.search, cityId }),
    [neighborhoods, filters.search, cityId],
  );
  const hasFilters = Boolean(filters.search.trim() || cityId);

  const columns: DataTableColumn<Neighborhood>[] = [
    { key: "id", header: "#", render: (n) => <IdChip id={n.id} /> },
    {
      key: "name",
      header: "Bairro",
      render: (n) => n.name,
      cellSx: { fontWeight: 600, color: "text.primary" },
    },
    { key: "city", header: "Cidade", render: (n) => n.cityName ?? "—" },
    {
      key: "actions",
      header: "Ações",
      render: (n) => (
        <RowActions
          disabled={busyNeighborhoodId === n.id}
          onEdit={() => onEdit(n)}
          onDelete={onDelete && (() => onDelete(n))}
        />
      ),
    },
  ];

  return (
    <SurfacePanel
      title="Listagem de bairros"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={<CreateButton onClick={onCreate}>Cadastrar bairro</CreateButton>}
      filters={
        <>
          <SurfaceFilter label="Buscar bairro" minWidth={220}>
            <SearchField
              placeholder="Nome do bairro"
              value={filters.search}
              onChange={(search) => onFiltersChange({ search })}
              clearable
              sx={inputSx}
            />
          </SurfaceFilter>
          <SurfaceFilter label="Cidade" minWidth={200}>
            <TextField
              select
              fullWidth
              size="small"
              value={cityId}
              onChange={(event) =>
                onFiltersChange({ cityId: event.target.value })
              }
              slotProps={{ select: { displayEmpty: true } }}
              sx={inputSx}
            >
              <MenuItem value="">Todas as cidades</MenuItem>
              {cities.map((city) => (
                <MenuItem key={city.id} value={String(city.id)}>
                  {city.name}
                </MenuItem>
              ))}
            </TextField>
          </SurfaceFilter>
        </>
      }
    >
      <SurfaceTable
        columns={columns}
        rows={visibleNeighborhoods}
        getRowId={(n) => n.id}
        emptyMessage={
          hasFilters
            ? "Nenhum bairro encontrado para os filtros selecionados."
            : "Nenhum bairro cadastrado."
        }
      />
    </SurfacePanel>
  );
};

export default NeighborhoodsPanel;
