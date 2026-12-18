import type { ReactNode } from "react";
import type { FleetRecord } from "@/features/fleet";
import { formatUtcDate } from "@/shared/lib/date/dateOnly";
import { COLORS } from "@/shared/theme/colors";
import CreateButton from "@/shared/ui/CreateButton";
import type { DataTableColumn } from "@/shared/ui/data-table/DataTable";
import IdChip from "@/shared/ui/data-table/IdChip";
import RowActions from "@/shared/ui/data-table/RowActions";
import SurfacePanel from "@/shared/ui/data-table/SurfacePanel";
import SurfaceTable from "@/shared/ui/data-table/SurfaceTable";
import { fuelConsumption, type FuelRefill } from "../../domain/fuelRefill";

const CURRENCY_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const PRICE_PER_LITER_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

interface FuelRefillsPanelProps {
  refills: FuelRefill[];
  loading: boolean;
  error: string | null;
  emptyMessage: string;
  filters: ReactNode;
  onCreate: () => void;
  canManage: boolean;
  busyId: number | null;
  vehicleLabelOf: (record: FleetRecord) => string;
  deliverymanLabelOf: (record: FleetRecord) => string;
  onEdit: (refill: FuelRefill) => void;
  onDelete: (refill: FuelRefill) => void;
}

const FuelRefillsPanel = ({
  refills,
  loading,
  error,
  emptyMessage,
  filters,
  onCreate,
  canManage,
  busyId,
  vehicleLabelOf,
  deliverymanLabelOf,
  onEdit,
  onDelete,
}: FuelRefillsPanelProps) => {
  const columns: DataTableColumn<FuelRefill>[] = [
    { key: "id", header: "#", render: (r) => <IdChip id={r.id} /> },
    {
      key: "vehicle",
      header: "Veículo",
      render: vehicleLabelOf,
      cellSx: { fontWeight: 600, color: "text.primary" },
    },
    { key: "deliveryman", header: "Entregador", render: deliverymanLabelOf },
    {
      key: "km",
      header: "Km atual",
      render: (r) => `${r.km.toLocaleString("pt-BR")} km`,
    },
    {
      key: "kmDriven",
      header: "Km rodado",
      render: (r) =>
        r.kmDriven === null ? "—" : `${r.kmDriven.toLocaleString("pt-BR")} km`,
    },
    {
      key: "liters",
      header: "Litros",
      render: (r) => `${Number(r.liters).toFixed(2)} L`,
    },
    {
      key: "pricePerLiter",
      header: "Preço/L",
      render: (r) =>
        r.pricePerLiter === null
          ? "—"
          : PRICE_PER_LITER_FORMATTER.format(Number(r.pricePerLiter)),
    },
    {
      key: "totalValue",
      header: "Valor",
      render: (r) => CURRENCY_FORMATTER.format(Number(r.totalValue)),
    },
    { key: "consumption", header: "Consumo", render: fuelConsumption },
    { key: "date", header: "Data", render: (r) => formatUtcDate(r.refillDate) },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Ações",
            render: (r: FuelRefill) => (
              <RowActions
                disabled={busyId === r.id}
                onEdit={() => onEdit(r)}
                onDelete={() => onDelete(r)}
              />
            ),
          },
        ]
      : []),
  ];

  return (
    <SurfacePanel
      title="Listagem de abastecimentos"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={
        <CreateButton onClick={onCreate}>Lançar abastecimento</CreateButton>
      }
      filters={filters}
    >
      <SurfaceTable
        columns={columns}
        rows={refills}
        getRowId={(row) => row.id}
        emptyMessage={emptyMessage}
      />
    </SurfacePanel>
  );
};

export default FuelRefillsPanel;
