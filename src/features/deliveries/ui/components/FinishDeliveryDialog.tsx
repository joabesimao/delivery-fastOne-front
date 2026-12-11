import { DialogContent, Grid, Stack } from "@mui/material";
import { formatDateTime } from "@/shared/lib/date/formatDate";
import { phoneMask } from "@/shared/lib/masks";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import type { SelectOption } from "@/shared/ui/form/FormSelectField";
import FormSection from "@/shared/ui/form/FormSection";
import InfoField from "@/shared/ui/InfoField";
import { deliveryStreetLine, type Delivery } from "../../domain/delivery";
import type { FinishDeliveryInput } from "../../domain/finishDelivery";
import DeliveryStatusChip from "./DeliveryStatusChip";
import FinishDeliveryForm from "./FinishDeliveryForm";

interface FinishDeliveryDialogProps {
  delivery: Delivery | null;
  busy: boolean;
  deliverymanOptions: SelectOption[];
  onSubmit: (input: FinishDeliveryInput) => Promise<boolean>;
  onClose: () => void;
}

const FinishDeliveryDialog = ({
  delivery,
  busy,
  deliverymanOptions,
  onSubmit,
  onClose,
}: FinishDeliveryDialogProps) => (
  <FormDialog
    open={Boolean(delivery)}
    busy={busy}
    title={delivery ? `Finalizar entrega #${delivery.id}` : ""}
    onClose={onClose}
  >
    {delivery && (
      <FinishDeliveryForm
        key={delivery.id}
        delivery={delivery}
        deliverymanOptions={deliverymanOptions}
        onSubmit={onSubmit}
      >
        {({ fields, submitting }) => (
          <>
            <DialogContent>
              <Stack spacing={3}>
                <FormSection title="Dados do pedido">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <InfoField label="Cliente" value={delivery.client.name} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <InfoField
                        label="Telefone"
                        value={phoneMask(delivery.client.phone) || "—"}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <InfoField
                        label="Endereço"
                        value={deliveryStreetLine(delivery.address)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <InfoField
                        label="Bairro / Cidade"
                        value={`${delivery.address.neighborhood} - ${delivery.address.city}`}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <InfoField
                        label="Status"
                        value={<DeliveryStatusChip status={delivery.status} />}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <InfoField
                        label="Recebido em"
                        value={formatDateTime(
                          delivery.receivedAt ?? delivery.createdAt,
                        )}
                      />
                    </Grid>
                  </Grid>
                </FormSection>
                <FormSection title="Confirmar dados da entrega">
                  {fields}
                </FormSection>
              </Stack>
            </DialogContent>
            <FormDialogActions
              submitting={submitting}
              onCancel={onClose}
              submitLabel="Finalizar entrega"
            />
          </>
        )}
      </FinishDeliveryForm>
    )}
  </FormDialog>
);

export default FinishDeliveryDialog;
