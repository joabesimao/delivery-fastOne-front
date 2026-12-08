import { DialogContent } from "@mui/material";
import type { City } from "@/features/cities";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import {
  emptyNeighborhoodForm,
  toNeighborhoodFormValues,
  type Neighborhood,
  type NeighborhoodInput,
} from "../../domain/neighborhood";
import NeighborhoodForm from "./NeighborhoodForm";

interface NeighborhoodFormDialogProps {
  open: boolean;
  busy: boolean;
  neighborhood: Neighborhood | null;
  cities: City[];
  onSubmit: (input: NeighborhoodInput) => Promise<boolean>;
  onClose: () => void;
}

const NeighborhoodFormDialog = ({
  open,
  busy,
  neighborhood,
  cities,
  onSubmit,
  onClose,
}: NeighborhoodFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={neighborhood ? "Editar bairro" : "Cadastro de bairro"}
    onClose={onClose}
    maxWidth="xs"
  >
    <NeighborhoodForm
      key={neighborhood?.id ?? "new"}
      initialValues={
        neighborhood
          ? toNeighborhoodFormValues(neighborhood)
          : emptyNeighborhoodForm
      }
      cities={cities}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={neighborhood ? "Salvar" : "Confirmar"}
          />
        </>
      )}
    </NeighborhoodForm>
  </FormDialog>
);

export default NeighborhoodFormDialog;
