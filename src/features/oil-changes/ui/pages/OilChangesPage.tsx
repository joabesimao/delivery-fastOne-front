import { useState } from "react";
import {
  FLEET_MANAGER_ROLES,
  FleetFilters,
  useFleetFilters,
  useFleetOptions,
} from "@/features/fleet";
import { useFormDialogState } from "@/shared/lib/hooks/useFormDialogState";
import { useOpenCreateOnArrival } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import { getBusyRowId } from "@/shared/lib/query/createCrudQueries";
import { session } from "@/shared/session/session";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import type { OilChange, OilChangeInput } from "../../domain/oilChange";
import {
  useCreateOilChange,
  useDeleteOilChange,
  useOilChanges,
  useUpdateOilChange,
} from "../../application/oilChangeQueries";
import OilChangeFormDialog from "../components/OilChangeFormDialog";
import OilChangesPanel from "../components/OilChangesPanel";

const OilChangesPage = () => {
  const runWithFeedback = useActionFeedback();
  const filters = useFleetFilters();
  const fleet = useFleetOptions();
  const canManage = session.hasRole(FLEET_MANAGER_ROLES);

  const listQuery = useOilChanges(filters.params);
  const createOilChange = useCreateOilChange();
  const updateOilChange = useUpdateOilChange();
  const deleteOilChange = useDeleteOilChange();

  const openCreateOnArrival = useOpenCreateOnArrival();
  const form = useFormDialogState<OilChange>(openCreateOnArrival);
  const [deleting, setDeleting] = useState<OilChange | null>(null);

  const handleSubmit = async (input: OilChangeInput) => {
    const editing = form.record;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateOilChange.mutateAsync({ id: editing.id, input }),
          {
            success: "Troca de óleo atualizada com sucesso.",
            error: "Erro ao atualizar troca de óleo. Tente novamente.",
          },
        )
      : await runWithFeedback(() => createOilChange.mutateAsync(input), {
          success: "Troca de óleo lançada com sucesso!",
          error: "Erro ao lançar a troca de óleo. Tente novamente.",
        });
    if (succeeded) form.close();
    return succeeded;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteOilChange.mutateAsync(deleting.id),
      {
        success: "Troca de óleo deletada com sucesso.",
        error: "Erro ao deletar troca de óleo. Tente novamente.",
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <OilChangesPanel
        oilChanges={listQuery.data ?? []}
        loading={listQuery.isPending}
        error={
          listQuery.isError
            ? "Erro ao carregar o histórico de trocas de óleo."
            : null
        }
        emptyMessage={
          filters.hasFilters
            ? "Nenhuma troca de óleo encontrada para os filtros selecionados."
            : "Nenhuma troca de óleo lançada."
        }
        filters={
          <FleetFilters
            vehicleOptions={fleet.vehicleOptions}
            deliverymanOptions={fleet.deliverymanOptions}
            vehicleId={filters.vehicleId}
            deliverymanId={filters.deliverymanId}
            onVehicleChange={filters.setVehicleId}
            onDeliverymanChange={filters.setDeliverymanId}
            onClear={filters.clear}
          />
        }
        canManage={canManage}
        busyId={getBusyRowId(updateOilChange, deleteOilChange)}
        vehicleLabelOf={fleet.vehicleLabelOf}
        deliverymanLabelOf={fleet.deliverymanLabelOf}
        onCreate={form.openCreate}
        onEdit={form.openEdit}
        onDelete={setDeleting}
      />

      <OilChangeFormDialog
        open={form.open}
        busy={createOilChange.isPending || updateOilChange.isPending}
        oilChange={form.record}
        vehicleOptions={fleet.vehicleOptions}
        deliverymanOptions={fleet.deliverymanOptions}
        deliverymanByVehicle={fleet.deliverymanIdByVehicle}
        onSubmit={handleSubmit}
        onClose={form.close}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Confirmar exclusão"
        message="Tem certeza que deseja deletar esta troca de óleo?"
        loading={deleteOilChange.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default OilChangesPage;
