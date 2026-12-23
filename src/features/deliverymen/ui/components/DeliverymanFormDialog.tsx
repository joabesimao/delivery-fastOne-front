import { DialogContent } from "@mui/material";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import {
  emptyDeliverymanForm,
  toDeliverymanFormValues,
  type Deliveryman,
  type DeliverymanAccountOption,
  type DeliverymanAccountsStatus,
  type DeliverymanInput,
  type RegisteredDocuments,
} from "../../domain/deliveryman";
import DeliverymanForm from "./DeliverymanForm";

interface DeliverymanFormDialogProps {
  open: boolean;
  busy: boolean;
  deliveryman: Deliveryman | null;
  registeredDocuments: RegisteredDocuments;
  accountOptions: DeliverymanAccountOption[];
  accountsStatus?: DeliverymanAccountsStatus;
  onSubmit: (input: DeliverymanInput) => Promise<boolean>;
  onClose: () => void;
}

const DeliverymanFormDialog = ({
  open,
  busy,
  deliveryman,
  registeredDocuments,
  accountOptions,
  accountsStatus,
  onSubmit,
  onClose,
}: DeliverymanFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={deliveryman ? "Editar entregador" : "Cadastro de entregador"}
    onClose={onClose}
  >
    <DeliverymanForm
      key={deliveryman?.id ?? "new"}
      initialValues={
        deliveryman
          ? toDeliverymanFormValues(deliveryman)
          : emptyDeliverymanForm
      }
      registeredDocuments={registeredDocuments}
      accountOptions={accountOptions}
      accountsStatus={accountsStatus}
      requireCpf={!deliveryman}
      onSubmit={onSubmit}
    >
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={deliveryman ? "Salvar" : "Confirmar"}
          />
        </>
      )}
    </DeliverymanForm>
  </FormDialog>
);

export default DeliverymanFormDialog;
