import { useMemo } from "react";
import {
  deliverymanFullName,
  type DeliverymanSummary,
} from "@/features/deliverymen";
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
import { filterVehicles, type Vehicle } from "../../domain/vehicle";

interface VehiclesPanelProps {
  vehicles: Vehicle[];
  deliverymen: DeliverymanSummary[];
  search: string;
  loading: boolean;
  error: string | null;
  busyVehicleId: number | null;
  onSearchChange: (search: string) => void;
  onCreate: () => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete?: (vehicle: Vehicle) => void;
}

const VehiclesPanel = ({
  vehicles,
  deliverymen,
  search,
  loading,
  error,
  busyVehicleId,
  onSearchChange,
  onCreate,
  onEdit,
  onDelete,
}: VehiclesPanelProps) => {
  const inputSx = useSurfaceInputSx();
  const deliverymanNameById = useMemo(
    () => new Map(deliverymen.map((d) => [d.id, deliverymanFullName(d)])),
    [deliverymen],
  );
  const visibleVehicles = useMemo(
    () => filterVehicles(vehicles, search),
    [vehicles, search],
  );

  const columns: DataTableColumn<Vehicle>[] = [
    { key: "id", header: "#", render: (v) => <IdChip id={v.id} /> },
    {
      key: "plate",
      header: "Placa",
      render: (v) => v.plate,
      cellSx: { fontWeight: 600, color: "text.primary" },
    },
    { key: "model", header: "Modelo", render: (v) => v.model },
    { key: "brand", header: "Marca", render: (v) => v.brand || "—" },
    {
      key: "deliveryman",
      header: "Entregador",
      render: (v) =>
        (v.deliverymanId && deliverymanNameById.get(v.deliverymanId)) || "—",
    },
    {
      key: "actions",
      header: "Ações",
      render: (v) => (
        <RowActions
          disabled={busyVehicleId === v.id}
          onEdit={() => onEdit(v)}
          onDelete={onDelete && (() => onDelete(v))}
        />
      ),
    },
  ];

  return (
    <SurfacePanel
      title="Listagem de veículos"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={
        <CreateButton onClick={onCreate}>Cadastrar veículo</CreateButton>
      }
      filters={
        <SurfaceFilter label="Buscar veículo" minWidth={220}>
          <SearchField
            placeholder="Placa, modelo ou marca"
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
        rows={visibleVehicles}
        getRowId={(v) => v.id}
        emptyMessage={
          search
            ? "Nenhum veículo encontrado para a busca."
            : "Nenhum veículo cadastrado."
        }
      />
    </SurfacePanel>
  );
};

export default VehiclesPanel;
