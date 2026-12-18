import { useId, type ReactNode } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  type DialogProps,
} from "@mui/material";
import FormSection from "@/shared/ui/form/FormSection";
import InfoField from "@/shared/ui/InfoField";
import CancelButton from "./CancelButton";

export interface DetailField {
  label: string;
  value: ReactNode;
  fullWidth?: boolean;
}

export interface DetailSection {
  title: string;
  fields: DetailField[];
}

interface DetailDialogProps {
  open: boolean;
  title: string;
  sections: DetailSection[];
  onClose: () => void;
  maxWidth?: DialogProps["maxWidth"];
}

const DetailDialog = ({
  open,
  title,
  sections,
  onClose,
  maxWidth = "sm",
}: DetailDialogProps) => {
  const titleId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={3}>
          {sections.map((section) => (
            <FormSection key={section.title} title={section.title}>
              <Grid container spacing={2}>
                {section.fields.map((field) => (
                  <Grid
                    key={field.label}
                    size={{ xs: 12, sm: field.fullWidth ? 12 : 6 }}
                  >
                    <InfoField label={field.label} value={field.value} />
                  </Grid>
                ))}
              </Grid>
            </FormSection>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={onClose}>Fechar</CancelButton>
      </DialogActions>
    </Dialog>
  );
};

export default DetailDialog;
