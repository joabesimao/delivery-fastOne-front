import { DialogContent } from "@mui/material";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import type { SelectOption } from "@/shared/ui/form/FormSelectField";
import {
  emptyOilChangeForm,
  oilChangeInterval,
  toOilChangeFormValues,
  type OilChange,
  type OilChangeInput,
} from "../../domain/oilChange";
import OilChangeForm from "./OilChangeForm";

interface OilChangeFormDialogProps {
  open: boolean;
  busy: boolean;
  oilChange: OilChange | null;
  vehicleOptions: SelectOption[];
  deliverymanOptions: SelectOption[];
  deliverymanByVehicle?: Map<string, string>;
  onSubmit: (input: OilChangeInput) => Promise<boolean>;
  onClose: () => void;
}

const OilChangeFormDialog = ({
  open,
  busy,
  oilChange,
  vehicleOptions,
  deliverymanOptions,
  deliverymanByVehicle,
  onSubmit,
  onClose,
}: OilChangeFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={oilChange ? "Editar troca de óleo" : "Lançar troca de óleo"}
    onClose={onClose}
  >
    <OilChangeForm
      key={oilChange?.id ?? "new"}
      initialValues={
        oilChange ? toOilChangeFormValues(oilChange) : emptyOilChangeForm()
      }
      vehicleOptions={vehicleOptions}
      deliverymanOptions={deliverymanOptions}
      deliverymanByVehicle={deliverymanByVehicle}
      nextChangeInterval={oilChange ? oilChangeInterval(oilChange) : undefined}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={oilChange ? "Salvar" : "Lançar troca"}
          />
        </>
      )}
    </OilChangeForm>
  </FormDialog>
);

export default OilChangeFormDialog;
