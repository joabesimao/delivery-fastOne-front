import { DialogContent } from "@mui/material";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import type { SelectOption } from "@/shared/ui/form/FormSelectField";
import {
  emptyFuelRefillForm,
  toFuelRefillFormValues,
  type FuelRefill,
  type FuelRefillInput,
} from "../../domain/fuelRefill";
import FuelRefillForm from "./FuelRefillForm";

interface FuelRefillFormDialogProps {
  open: boolean;
  busy: boolean;
  refill: FuelRefill | null;
  vehicleOptions: SelectOption[];
  deliverymanOptions: SelectOption[];
  deliverymanByVehicle?: Map<string, string>;
  onSubmit: (input: FuelRefillInput) => Promise<boolean>;
  onClose: () => void;
}

const FuelRefillFormDialog = ({
  open,
  busy,
  refill,
  vehicleOptions,
  deliverymanOptions,
  deliverymanByVehicle,
  onSubmit,
  onClose,
}: FuelRefillFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={refill ? "Editar abastecimento" : "Lançar abastecimento"}
    onClose={onClose}
  >
    <FuelRefillForm
      key={refill?.id ?? "new"}
      initialValues={
        refill ? toFuelRefillFormValues(refill) : emptyFuelRefillForm()
      }
      vehicleOptions={vehicleOptions}
      deliverymanOptions={deliverymanOptions}
      deliverymanByVehicle={deliverymanByVehicle}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={refill ? "Salvar" : "Lançar abastecimento"}
          />
        </>
      )}
    </FuelRefillForm>
  </FormDialog>
);

export default FuelRefillFormDialog;
