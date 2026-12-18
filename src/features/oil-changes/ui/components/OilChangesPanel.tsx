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
import type { OilChange } from "../../domain/oilChange";

interface OilChangesPanelProps {
  oilChanges: OilChange[];
  loading: boolean;
  error: string | null;
  emptyMessage: string;
  filters: ReactNode;
  onCreate: () => void;
  canManage: boolean;
  busyId: number | null;
  vehicleLabelOf: (record: FleetRecord) => string;
  deliverymanLabelOf: (record: FleetRecord) => string;
  onEdit: (oilChange: OilChange) => void;
  onDelete: (oilChange: OilChange) => void;
}

const OilChangesPanel = ({
  oilChanges,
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
}: OilChangesPanelProps) => {
  const columns: DataTableColumn<OilChange>[] = [
    { key: "id", header: "#", render: (o) => <IdChip id={o.id} /> },
    {
      key: "vehicle",
      header: "Veículo",
      render: vehicleLabelOf,
      cellSx: { fontWeight: 600, color: "text.primary" },
    },
    { key: "deliveryman", header: "Entregador", render: deliverymanLabelOf },
    {
      key: "km",
      header: "Km lançado",
      render: (o) => `${o.km.toLocaleString("pt-BR")} km`,
    },
    {
      key: "nextChangeKm",
      header: "Km próxima troca",
      render: (o) => `${o.nextChangeKm.toLocaleString("pt-BR")} km`,
    },
    { key: "date", header: "Data", render: (o) => formatUtcDate(o.changeDate) },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Ações",
            render: (o: OilChange) => (
              <RowActions
                disabled={busyId === o.id}
                onEdit={() => onEdit(o)}
                onDelete={() => onDelete(o)}
              />
            ),
          },
        ]
      : []),
  ];

  return (
    <SurfacePanel
      title="Listagem de trocas de óleo"
      loading={loading}
      error={error}
      loaderColor={COLORS.brand}
      actions={
        <CreateButton onClick={onCreate}>Lançar troca de óleo</CreateButton>
      }
      filters={filters}
    >
      <SurfaceTable
        columns={columns}
        rows={oilChanges}
        getRowId={(row) => row.id}
        emptyMessage={emptyMessage}
      />
    </SurfacePanel>
  );
};

export default OilChangesPanel;
