import { cpfMask, phoneMask } from "@/shared/lib/masks";
import DetailDialog, {
  type DetailSection,
} from "@/shared/ui/dialogs/DetailDialog";
import {
  deliverymanFullName,
  type Deliveryman,
} from "../../domain/deliveryman";

interface DeliverymanDetailsDialogProps {
  open: boolean;
  deliveryman: Deliveryman | null;
  onClose: () => void;
}

const detailSectionsOf = (deliveryman: Deliveryman | null): DetailSection[] =>
  deliveryman
    ? [
        {
          title: "Dados do entregador",
          fields: [
            {
              label: "Nome",
              value: deliverymanFullName(deliveryman),
              fullWidth: true,
            },
            { label: "Telefone", value: phoneMask(deliveryman.phone) },
            {
              label: "CPF",
              value: deliveryman.cpf ? cpfMask(deliveryman.cpf) : "—",
            },
            { label: "Habilitação", value: deliveryman.numberQualification },
          ],
        },
      ]
    : [];

const DeliverymanDetailsDialog = ({
  open,
  deliveryman,
  onClose,
}: DeliverymanDetailsDialogProps) => (
  <DetailDialog
    open={open}
    title="Detalhes do entregador"
    sections={detailSectionsOf(deliveryman)}
    onClose={onClose}
  />
);

export default DeliverymanDetailsDialog;
