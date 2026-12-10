import { useId } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import CancelButton from "@/shared/ui/dialogs/CancelButton";

interface OfferDeliveryDialogProps {
  clientName: string | null;
  onAccept: () => void;
  onDecline: () => void;
}

const OfferDeliveryDialog = ({
  clientName,
  onAccept,
  onDecline,
}: OfferDeliveryDialogProps) => {
  const titleId = useId();

  return (
    <Dialog
      open={clientName !== null}
      onClose={onDecline}
      aria-labelledby={titleId}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle id={titleId}>Realizar entrega?</DialogTitle>
      <DialogContent>
        <Typography sx={{ textAlign: "center" }}>
          Deseja realizar uma entrega para o cliente{" "}
          <strong>{clientName}</strong>?
        </Typography>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={onDecline}>Não</CancelButton>
        <Button variant="contained" onClick={onAccept}>
          Sim
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OfferDeliveryDialog;
