import { DialogContent } from "@mui/material";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import type { User, UserInput } from "../../domain/user";
import UserForm from "./UserForm";

interface UserFormDialogProps {
  open: boolean;
  busy: boolean;
  user: User | null;
  onSubmit: (input: UserInput) => Promise<boolean>;
  onClose: () => void;
}

const UserFormDialog = ({
  open,
  busy,
  user,
  onSubmit,
  onClose,
}: UserFormDialogProps) => (
  <FormDialog
    open={open}
    busy={busy}
    title={user ? "Editar usuário" : "Cadastro de usuário"}
    onClose={onClose}
  >
    <UserForm key={user?.id ?? "new"} user={user} onSubmit={onSubmit}>
      {({ fields, submitting }) => (
        <>
          <DialogContent>{fields}</DialogContent>
          <FormDialogActions
            submitting={submitting}
            onCancel={onClose}
            submitLabel={user ? "Salvar" : "Confirmar"}
          />
        </>
      )}
    </UserForm>
  </FormDialog>
);

export default UserFormDialog;
