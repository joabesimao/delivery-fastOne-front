import { useMemo, useState } from "react";
import { useClientPagination } from "@/shared/lib/hooks/useClientPagination";
import { useFiltersFromNavigation } from "@/shared/lib/hooks/useFiltersFromNavigation";
import { useFormDialogState } from "@/shared/lib/hooks/useFormDialogState";
import { useOpenCreateOnArrival } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import { useRecencySort } from "@/shared/lib/hooks/useRecencySort";
import { getBusyRowId } from "@/shared/lib/query/createCrudQueries";
import { ADMIN_ROLES } from "@/shared/session/roles";
import { session } from "@/shared/session/session";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import { useUsers } from "@/features/users";
import {
  buildAccountOptions,
  collectRegisteredDocuments,
  filterDeliverymen,
  type Deliveryman,
  type DeliverymanFilters,
  type DeliverymanInput,
} from "../../domain/deliveryman";
import {
  useCreateDeliveryman,
  useDeleteDeliveryman,
  useDeliverymen,
  useUpdateDeliveryman,
} from "../../application/deliverymanQueries";
import DeliverymanDetailsDialog from "../components/DeliverymanDetailsDialog";
import DeliverymanFormDialog from "../components/DeliverymanFormDialog";
import DeliverymenPanel from "../components/DeliverymenPanel";

const DELIVERYMAN_ACCOUNTS_FILTER = { role: "entregador" };

const DeliverymenPage = () => {
  const runWithFeedback = useActionFeedback();
  const canManage = session.hasRole(ADMIN_ROLES);

  const deliverymenQuery = useDeliverymen();
  const createDeliveryman = useCreateDeliveryman();
  const updateDeliveryman = useUpdateDeliveryman();
  const deleteDeliveryman = useDeleteDeliveryman();
  const accountsQuery = useUsers(DELIVERYMAN_ACCOUNTS_FILTER, {
    enabled: canManage,
  });

  const [filters, setFilters] = useFiltersFromNavigation<DeliverymanFilters>(
    (search) => ({ name: search, phone: "", cpf: "" }),
  );
  const openCreateOnArrival = useOpenCreateOnArrival();
  const form = useFormDialogState<Deliveryman>(
    canManage && openCreateOnArrival,
  );
  const details = useFormDialogState<Deliveryman>();
  const [deleting, setDeleting] = useState<Deliveryman | null>(null);

  const deliverymen = useMemo(
    () => deliverymenQuery.data ?? [],
    [deliverymenQuery.data],
  );
  const filtered = useMemo(
    () => filterDeliverymen(deliverymen, filters),
    [deliverymen, filters],
  );
  const { sorted, sortOrder, setSortOrder } = useRecencySort(filtered);
  const { pageItems, paginationProps } = useClientPagination(sorted, {
    resetKey: JSON.stringify({ filters, sortOrder }),
  });
  const editingId = form.record?.id;
  const registeredDocuments = useMemo(
    () => collectRegisteredDocuments(deliverymen, editingId),
    [deliverymen, editingId],
  );
  const accountOptions = useMemo(
    () =>
      buildAccountOptions(accountsQuery.data ?? [], deliverymen, form.record),
    [accountsQuery.data, deliverymen, form.record],
  );

  const handleSubmit = async (input: DeliverymanInput) => {
    const editing = form.record;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateDeliveryman.mutateAsync({ id: editing.id, input }),
          {
            success: "Entregador atualizado com sucesso.",
            error: "Erro ao atualizar entregador. Tente novamente.",
          },
        )
      : await runWithFeedback(() => createDeliveryman.mutateAsync(input), {
          success: "Entregador cadastrado com sucesso!",
          error: "Erro ao cadastrar entregador. Tente novamente.",
        });
    if (succeeded) form.close();
    return succeeded;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteDeliveryman.mutateAsync(deleting.id),
      {
        success: "Entregador deletado com sucesso.",
        error: "Erro ao deletar entregador. Tente novamente.",
        showApiError: false,
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <DeliverymenPanel
        deliverymen={pageItems}
        total={filtered.length}
        loading={deliverymenQuery.isPending}
        error={
          deliverymenQuery.isError
            ? "Erro ao carregar a lista de entregadores."
            : null
        }
        filters={filters}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        busyId={getBusyRowId(updateDeliveryman, deleteDeliveryman)}
        paginationProps={paginationProps}
        onFiltersChange={(changes) =>
          setFilters((current) => ({ ...current, ...changes }))
        }
        onCreate={canManage ? form.openCreate : undefined}
        onView={details.openView}
        onEdit={canManage ? form.openEdit : undefined}
        onDelete={canManage ? setDeleting : undefined}
      />

      <DeliverymanDetailsDialog
        open={details.open}
        deliveryman={details.record}
        onClose={details.close}
      />

      <DeliverymanFormDialog
        open={form.open}
        busy={createDeliveryman.isPending || updateDeliveryman.isPending}
        deliveryman={form.record}
        registeredDocuments={registeredDocuments}
        accountOptions={accountOptions}
        accountsStatus={
          accountsQuery.isError
            ? "error"
            : accountsQuery.isPending
              ? "loading"
              : "ready"
        }
        onSubmit={handleSubmit}
        onClose={form.close}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Confirmar exclusão"
        message="Tem certeza que deseja deletar este entregador? Esta ação é irreversível."
        loading={deleteDeliveryman.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default DeliverymenPage;
