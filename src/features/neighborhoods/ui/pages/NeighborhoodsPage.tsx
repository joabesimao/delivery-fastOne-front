import { useState } from "react";
import { useCities } from "@/features/cities";
import { useFormDialogState } from "@/shared/lib/hooks/useFormDialogState";
import { getBusyRowId } from "@/shared/lib/query/createCrudQueries";
import { ADMIN_ROLES } from "@/shared/session/roles";
import { session } from "@/shared/session/session";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import type {
  Neighborhood,
  NeighborhoodFilters,
  NeighborhoodInput,
} from "../../domain/neighborhood";
import {
  useCreateNeighborhood,
  useDeleteNeighborhood,
  useNeighborhoods,
  useUpdateNeighborhood,
} from "../../application/neighborhoodQueries";
import NeighborhoodFormDialog from "../components/NeighborhoodFormDialog";
import NeighborhoodsPanel from "../components/NeighborhoodsPanel";

const NeighborhoodsPage = () => {
  const runWithFeedback = useActionFeedback();
  const canDelete = session.hasRole(ADMIN_ROLES);

  const neighborhoodsQuery = useNeighborhoods();
  const cities = useCities().data ?? [];
  const createNeighborhood = useCreateNeighborhood();
  const updateNeighborhood = useUpdateNeighborhood();
  const deleteNeighborhood = useDeleteNeighborhood();

  const [filters, setFilters] = useState<NeighborhoodFilters>({
    search: "",
    cityId: "",
  });
  const form = useFormDialogState<Neighborhood>();
  const [deleting, setDeleting] = useState<Neighborhood | null>(null);

  const handleSubmit = async (input: NeighborhoodInput) => {
    const editing = form.record;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateNeighborhood.mutateAsync({ id: editing.id, input }),
          {
            success: "Bairro atualizado com sucesso.",
            error: "Erro ao atualizar bairro. Tente novamente.",
            showApiError: false,
          },
        )
      : await runWithFeedback(() => createNeighborhood.mutateAsync(input), {
          success: "Bairro cadastrado com sucesso!",
          error: "Erro ao cadastrar bairro. Tente novamente.",
          showApiError: false,
        });
    if (succeeded) form.close();
    return succeeded;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteNeighborhood.mutateAsync(deleting.id),
      {
        success: "Bairro deletado com sucesso.",
        error: "Erro ao deletar bairro. Tente novamente.",
        showApiError: false,
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <NeighborhoodsPanel
        neighborhoods={neighborhoodsQuery.data ?? []}
        cities={cities}
        filters={filters}
        loading={neighborhoodsQuery.isPending}
        error={
          neighborhoodsQuery.isError
            ? "Erro ao carregar a lista de bairros."
            : null
        }
        busyNeighborhoodId={getBusyRowId(
          updateNeighborhood,
          deleteNeighborhood,
        )}
        onFiltersChange={(changes) =>
          setFilters((current) => ({ ...current, ...changes }))
        }
        onCreate={form.openCreate}
        onEdit={form.openEdit}
        onDelete={canDelete ? setDeleting : undefined}
      />

      <NeighborhoodFormDialog
        open={form.open}
        busy={createNeighborhood.isPending || updateNeighborhood.isPending}
        neighborhood={form.record}
        cities={cities}
        onSubmit={handleSubmit}
        onClose={form.close}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Confirmar exclusão"
        message="Tem certeza que deseja deletar este bairro? Esta ação é irreversível."
        loading={deleteNeighborhood.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default NeighborhoodsPage;
