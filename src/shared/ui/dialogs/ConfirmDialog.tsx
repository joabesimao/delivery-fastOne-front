import type { ReactNode } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import CancelButton from "./CancelButton";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = "Deletar",
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs">
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>
      <Typography sx={{ textAlign: "center" }}>{message}</Typography>
    </DialogContent>
    <DialogActions>
      <CancelButton onClick={onClose} />
      <Button
        onClick={onConfirm}
        variant="contained"
        color="error"
        disabled={loading}
      >
        {loading ? (
          <CircularProgress size={20} sx={{ color: COLORS.white }} />
        ) : (
          confirmLabel
        )}
      </Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmDialog;
