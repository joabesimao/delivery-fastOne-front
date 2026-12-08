import { DialogContent } from "@mui/material";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import {
  emptyCityForm,
  toCityFormValues,
  type City,
  type CityInput,
} from "../../domain/city";
import CityForm from "./CityForm";

interface CityFormDialogProps {
  open: boolean;
  busy: boolean;
  city: City | null;
  onSubmit: (input: CityInput) => Promise<boolean>;
  onClose: () => void;
}

const CityFormDialog = ({
  open,
  busy,
  city,
  onSubmit,
  onClose,
}: CityFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={city ? "Editar cidade" : "Cadastro de cidade"}
    onClose={onClose}
    maxWidth="xs"
  >
    <CityForm
      key={city?.id ?? "new"}
      initialValues={city ? toCityFormValues(city) : emptyCityForm}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={city ? "Salvar" : "Confirmar"}
          />
        </>
      )}
    </CityForm>
  </FormDialog>
);

export default CityFormDialog;
