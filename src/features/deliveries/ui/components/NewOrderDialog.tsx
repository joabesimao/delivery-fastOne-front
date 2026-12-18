import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DialogContent } from "@mui/material";
import { useClientRegisters } from "@/features/clients";
import { deliverymanFullName, useDeliverymen } from "@/features/deliverymen";
import { ROUTES } from "@/shared/config/routes";
import { OPEN_CREATE_STATE } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import { useToast } from "@/shared/ui/feedback/useToast";
import {
  toPreloadedOrderClient,
  type DeliveryOrderClient,
  type DeliveryOrderFormValues,
  type PreloadedDeliveryClient,
} from "../../domain/deliveryOrder";
import { useCreateDeliveryOrder } from "../../application/useCreateDeliveryOrder";
import { useDeliverySheetPrinter } from "../../application/useDeliverySheetPrinter";
import DeliveryOrderForm from "./DeliveryOrderForm";
import DeliverySheetDocument from "./DeliverySheetDocument";
import DeliverySheetOptions from "./DeliverySheetOptions";

interface NewOrderDialogProps {
  open: boolean;
  preloadedClient: PreloadedDeliveryClient | null;
  onClose: () => void;
}

const NewOrderDialog = ({
  open,
  preloadedClient,
  onClose,
}: NewOrderDialogProps) => {
  const navigate = useNavigate();
  const runWithFeedback = useActionFeedback();
  const toast = useToast();
  const registersQuery = useClientRegisters();
  const deliverymen = useDeliverymen().data;
  const [busy, setBusy] = useState(false);
  const {
    sheetRef,
    sheet,
    format,
    setFormat,
    skipPreview,
    setSkipPreview,
    print,
  } = useDeliverySheetPrinter();
  const createOrder = useCreateDeliveryOrder({
    print,
    onPrintError: () =>
      toast.show(
        "Pedido criado, mas não foi possível gerar a folha de entrega.",
        "warning",
      ),
  });

  const initialClient = useMemo(
    () => toPreloadedOrderClient(preloadedClient),
    [preloadedClient],
  );
  const deliverymanOptions = useMemo(
    () =>
      (deliverymen ?? []).map((d) => ({
        value: String(d.id),
        label: deliverymanFullName(d),
      })),
    [deliverymen],
  );

  const handleSubmit = async (
    values: DeliveryOrderFormValues,
    client: DeliveryOrderClient,
  ) => {
    setBusy(true);
    try {
      const succeeded = await runWithFeedback(
        () => createOrder(values, client),
        {
          success: "Pedido criado com sucesso!",
          error: "Erro ao criar pedido. Tente novamente.",
        },
      );
      if (succeeded) onClose();
      return succeeded;
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <FormDialog open={open} busy={busy} title="Novo pedido" onClose={onClose}>
        <DeliveryOrderForm
          initialClient={initialClient}
          registers={registersQuery.data ?? []}
          registersLoading={registersQuery.isPending}
          deliverymanOptions={deliverymanOptions}
          onRegisterClient={() =>
            navigate(ROUTES.clients, { state: OPEN_CREATE_STATE })
          }
          onSubmit={handleSubmit}
          sheetOptions={
            <DeliverySheetOptions
              format={format}
              onFormatChange={setFormat}
              skipPreview={skipPreview}
              onSkipPreviewChange={setSkipPreview}
            />
          }
        >
          {({ fields, submitting }) => (
            <>
              <DialogContent>{fields}</DialogContent>
              <FormDialogActions
                submitting={submitting}
                onCancel={onClose}
                submitLabel="Criar e despachar"
              />
            </>
          )}
        </DeliveryOrderForm>
      </FormDialog>

      {sheet && (
        <DeliverySheetDocument ref={sheetRef} sheet={sheet} format={format} />
      )}
    </>
  );
};

export default NewOrderDialog;
