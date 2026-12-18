import { DialogContent } from "@mui/material";
import type { City } from "@/features/cities";
import type { Neighborhood } from "@/features/neighborhoods";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import {
  emptyClientRegistrationForm,
  type ClientRegistrationFormValues,
  type ClientRegistrationInput,
} from "../../domain/clientRegistration";
import ClientRegistrationForm from "./ClientRegistrationForm";

interface ClientRegistrationDialogProps {
  open: boolean;
  busy: boolean;
  cities: City[];
  neighborhoods: Neighborhood[];
  onSubmit: (
    input: ClientRegistrationInput,
    values: ClientRegistrationFormValues,
  ) => Promise<boolean>;
  onClose: () => void;
}

const ClientRegistrationDialog = ({
  open,
  busy,
  cities,
  neighborhoods,
  onSubmit,
  onClose,
}: ClientRegistrationDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title="Cadastro de cliente"
    onClose={onClose}
    maxWidth="md"
  >
    <ClientRegistrationForm
      initialValues={emptyClientRegistrationForm}
      cities={cities}
      neighborhoods={neighborhoods}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel="Confirmar"
          />
        </>
      )}
    </ClientRegistrationForm>
  </FormDialog>
);

export default ClientRegistrationDialog;
