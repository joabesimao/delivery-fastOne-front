import { useId, type ReactNode } from "react";
import { Dialog, DialogTitle, type DialogProps } from "@mui/material";

interface FormDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidth?: DialogProps["maxWidth"];
  busy?: boolean;
  children: ReactNode;
}

const FormDialog = ({
  open,
  title,
  onClose,
  maxWidth = "sm",
  busy = false,
  children,
}: FormDialogProps) => {
  const titleId = useId();

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth={maxWidth}
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      {children}
    </Dialog>
  );
};

export default FormDialog;
