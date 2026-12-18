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
import type { FuelRefill, FuelRefillInput } from "../../domain/fuelRefill";
import {
  useCreateFuelRefill,
  useDeleteFuelRefill,
  useFuelRefills,
  useUpdateFuelRefill,
} from "../../application/fuelRefillQueries";
import FuelRefillFormDialog from "../components/FuelRefillFormDialog";
import FuelRefillsPanel from "../components/FuelRefillsPanel";

const FuelRefillsPage = () => {
  const runWithFeedback = useActionFeedback();
  const filters = useFleetFilters();
  const fleet = useFleetOptions();
  const canManage = session.hasRole(FLEET_MANAGER_ROLES);

  const listQuery = useFuelRefills(filters.params);
  const createFuelRefill = useCreateFuelRefill();
  const updateFuelRefill = useUpdateFuelRefill();
  const deleteFuelRefill = useDeleteFuelRefill();

  const openCreateOnArrival = useOpenCreateOnArrival();
  const form = useFormDialogState<FuelRefill>(openCreateOnArrival);
  const [deleting, setDeleting] = useState<FuelRefill | null>(null);

  const handleSubmit = async (input: FuelRefillInput) => {
    const editing = form.record;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateFuelRefill.mutateAsync({ id: editing.id, input }),
          {
            success: "Abastecimento atualizado com sucesso.",
            error: "Erro ao atualizar abastecimento. Tente novamente.",
          },
        )
      : await runWithFeedback(() => createFuelRefill.mutateAsync(input), {
          success: "Abastecimento lançado com sucesso!",
          error: "Erro ao lançar o abastecimento. Tente novamente.",
        });
    if (succeeded) form.close();
    return succeeded;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteFuelRefill.mutateAsync(deleting.id),
      {
        success: "Abastecimento deletado com sucesso.",
        error: "Erro ao deletar abastecimento. Tente novamente.",
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <FuelRefillsPanel
        refills={listQuery.data ?? []}
        loading={listQuery.isPending}
        error={
          listQuery.isError
            ? "Erro ao carregar o histórico de abastecimentos."
            : null
        }
        emptyMessage={
          filters.hasFilters
            ? "Nenhum abastecimento encontrado para os filtros selecionados."
            : "Nenhum abastecimento lançado."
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
        busyId={getBusyRowId(updateFuelRefill, deleteFuelRefill)}
        vehicleLabelOf={fleet.vehicleLabelOf}
        deliverymanLabelOf={fleet.deliverymanLabelOf}
        onCreate={form.openCreate}
        onEdit={form.openEdit}
        onDelete={setDeleting}
      />

      <FuelRefillFormDialog
        open={form.open}
        busy={createFuelRefill.isPending || updateFuelRefill.isPending}
        refill={form.record}
        vehicleOptions={fleet.vehicleOptions}
        deliverymanOptions={fleet.deliverymanOptions}
        deliverymanByVehicle={fleet.deliverymanIdByVehicle}
        onSubmit={handleSubmit}
        onClose={form.close}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Confirmar exclusão"
        message="Tem certeza que deseja deletar este abastecimento? O km rodado e o consumo do abastecimento seguinte serão recalculados."
        loading={deleteFuelRefill.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default FuelRefillsPage;
