import { useState } from "react";
import { useDeliverymen } from "@/features/deliverymen";
import { getBusyRowId } from "@/shared/lib/query/createCrudQueries";
import { MANAGER_ROLES } from "@/shared/session/roles";
import { session } from "@/shared/session/session";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import type { Vehicle, VehicleInput } from "../../domain/vehicle";
import {
  useCreateVehicle,
  useDeleteVehicle,
  useUpdateVehicle,
  useVehicles,
} from "../../application/vehicleQueries";
import VehicleFormDialog from "../components/VehicleFormDialog";
import VehiclesPanel from "../components/VehiclesPanel";

interface FormState {
  open: boolean;
  vehicle: Vehicle | null;
}

const VehiclesPage = () => {
  const runWithFeedback = useActionFeedback();
  const canDelete = session.hasRole(MANAGER_ROLES);

  const vehiclesQuery = useVehicles();
  const deliverymen = useDeliverymen().data ?? [];
  const createVehicle = useCreateVehicle();
  const updateVehicle = useUpdateVehicle();
  const deleteVehicle = useDeleteVehicle();

  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState>({
    open: false,
    vehicle: null,
  });
  const [deleting, setDeleting] = useState<Vehicle | null>(null);

  const closeForm = () => setForm((current) => ({ ...current, open: false }));

  const handleSubmit = async (input: VehicleInput) => {
    const editing = form.vehicle;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateVehicle.mutateAsync({ id: editing.id, input }),
          {
            success: "Veículo atualizado com sucesso.",
            error: "Erro ao atualizar veículo. Tente novamente.",
          },
        )
      : await runWithFeedback(() => createVehicle.mutateAsync(input), {
          success: "Veículo cadastrado com sucesso!",
          error: "Erro ao cadastrar veículo. Tente novamente.",
        });
    if (succeeded) closeForm();
    return succeeded;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteVehicle.mutateAsync(deleting.id),
      {
        success: "Veículo deletado com sucesso.",
        error: "Erro ao deletar veículo. Tente novamente.",
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <VehiclesPanel
        vehicles={vehiclesQuery.data ?? []}
        deliverymen={deliverymen}
        search={search}
        loading={vehiclesQuery.isPending}
        error={
          vehiclesQuery.isError ? "Erro ao carregar a lista de veículos." : null
        }
        busyVehicleId={getBusyRowId(updateVehicle, deleteVehicle)}
        onSearchChange={setSearch}
        onCreate={() => setForm({ open: true, vehicle: null })}
        onEdit={(vehicle) => setForm({ open: true, vehicle })}
        onDelete={canDelete ? setDeleting : undefined}
      />

      <VehicleFormDialog
        open={form.open}
        busy={createVehicle.isPending || updateVehicle.isPending}
        vehicle={form.vehicle}
        deliverymen={deliverymen}
        onSubmit={handleSubmit}
        onClose={closeForm}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Confirmar exclusão"
        message="Tem certeza que deseja deletar este veículo? Registros de troca de óleo e abastecimento vinculados a ele impedem a exclusão."
        loading={deleteVehicle.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default VehiclesPage;
