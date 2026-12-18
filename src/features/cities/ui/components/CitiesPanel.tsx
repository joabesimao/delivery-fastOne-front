import { useMemo } from "react";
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
import { filterCities, type City } from "../../domain/city";

interface CitiesPanelProps {
  cities: City[];
  search: string;
  loading: boolean;
  error: string | null;
  busyCityId: number | null;
  onSearchChange: (search: string) => void;
  onCreate: () => void;
  onEdit: (city: City) => void;
  onDelete?: (city: City) => void;
}

const CitiesPanel = ({
  cities,
  search,
  loading,
  error,
  busyCityId,
  onSearchChange,
  onCreate,
  onEdit,
  onDelete,
}: CitiesPanelProps) => {
  const inputSx = useSurfaceInputSx();
  const visibleCities = useMemo(
    () => filterCities(cities, search),
    [cities, search],
  );

  const columns: DataTableColumn<City>[] = [
    { key: "id", header: "#", render: (c) => <IdChip id={c.id} /> },
    {
      key: "name",
      header: "Nome",
      render: (c) => c.name,
      cellSx: { fontWeight: 600, color: "text.primary" },
    },
    {
      key: "actions",
      header: "Ações",
      render: (c) => (
        <RowActions
          disabled={busyCityId === c.id}
          onEdit={() => onEdit(c)}
          onDelete={onDelete && (() => onDelete(c))}
        />
      ),
    },
  ];

  return (
    <SurfacePanel
      title="Listagem de cidades"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={<CreateButton onClick={onCreate}>Cadastrar cidade</CreateButton>}
      filters={
        <SurfaceFilter label="Buscar cidade" minWidth={220}>
          <SearchField
            placeholder="Nome da cidade"
            value={search}
            onChange={onSearchChange}
            clearable
            sx={inputSx}
          />
        </SurfaceFilter>
      }
    >
      <SurfaceTable
        columns={columns}
        rows={visibleCities}
        getRowId={(c) => c.id}
        emptyMessage={
          search
            ? "Nenhuma cidade encontrada para a busca."
            : "Nenhuma cidade cadastrada."
        }
      />
    </SurfacePanel>
  );
};

export default CitiesPanel;
