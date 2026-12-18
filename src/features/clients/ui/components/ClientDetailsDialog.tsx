import { cpfMask, phoneMask } from "@/shared/lib/masks";
import DetailDialog, {
  type DetailSection,
} from "@/shared/ui/dialogs/DetailDialog";
import type { Client } from "../../domain/client";

interface ClientDetailsDialogProps {
  open: boolean;
  client: Client | null;
  onClose: () => void;
}

const detailSectionsOf = (client: Client | null): DetailSection[] =>
  client
    ? [
        {
          title: "Dados do cliente",
          fields: [
            { label: "Nome", value: client.name, fullWidth: true },
            { label: "CPF", value: client.cpf ? cpfMask(client.cpf) : "—" },
            { label: "Telefone", value: phoneMask(client.phone) },
            { label: "Status", value: client.active ? "Ativo" : "Inativo" },
          ],
        },
        {
          title: "Endereço",
          fields: [
            { label: "Rua", value: client.address?.street ?? "—" },
            { label: "Número", value: client.address?.numberHouse ?? "—" },
            { label: "Bairro", value: client.address?.neighborhood ?? "—" },
            { label: "Cidade", value: client.address?.city ?? "—" },
            {
              label: "Referência",
              value: client.address?.reference || "—",
              fullWidth: true,
            },
          ],
        },
      ]
    : [];

const ClientDetailsDialog = ({
  open,
  client,
  onClose,
}: ClientDetailsDialogProps) => (
  <DetailDialog
    open={open}
    title="Detalhes do cliente"
    sections={detailSectionsOf(client)}
    onClose={onClose}
  />
);

export default ClientDetailsDialog;
