import { DialogContent } from "@mui/material";
import type { DeliverymanSummary } from "@/features/deliverymen";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import {
  emptyVehicleForm,
  toVehicleFormValues,
  type Vehicle,
  type VehicleInput,
} from "../../domain/vehicle";
import VehicleForm from "./VehicleForm";

interface VehicleFormDialogProps {
  open: boolean;
  busy: boolean;
  vehicle: Vehicle | null;
  deliverymen: DeliverymanSummary[];
  onSubmit: (input: VehicleInput) => Promise<boolean>;
  onClose: () => void;
}

const VehicleFormDialog = ({
  open,
  busy,
  vehicle,
  deliverymen,
  onSubmit,
  onClose,
}: VehicleFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={vehicle ? "Editar veículo" : "Cadastro de veículo"}
    onClose={onClose}
  >
    <VehicleForm
      key={vehicle?.id ?? "new"}
      initialValues={vehicle ? toVehicleFormValues(vehicle) : emptyVehicleForm}
      deliverymen={deliverymen}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={vehicle ? "Salvar" : "Confirmar"}
          />
        </>
      )}
    </VehicleForm>
  </FormDialog>
);

export default VehicleFormDialog;
