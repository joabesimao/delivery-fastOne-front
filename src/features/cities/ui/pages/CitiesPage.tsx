import { useState } from "react";
import { useFormDialogState } from "@/shared/lib/hooks/useFormDialogState";
import { getBusyRowId } from "@/shared/lib/query/createCrudQueries";
import { ADMIN_ROLES } from "@/shared/session/roles";
import { session } from "@/shared/session/session";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import type { City, CityInput } from "../../domain/city";
import {
  useCities,
  useCreateCity,
  useDeleteCity,
  useUpdateCity,
} from "../../application/cityQueries";
import CitiesPanel from "../components/CitiesPanel";
import CityFormDialog from "../components/CityFormDialog";

const CitiesPage = () => {
  const runWithFeedback = useActionFeedback();
  const canDelete = session.hasRole(ADMIN_ROLES);

  const citiesQuery = useCities();
  const createCity = useCreateCity();
  const updateCity = useUpdateCity();
  const deleteCity = useDeleteCity();

  const [search, setSearch] = useState("");
  const form = useFormDialogState<City>();
  const [deleting, setDeleting] = useState<City | null>(null);

  const handleSubmit = async (input: CityInput) => {
    const editing = form.record;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateCity.mutateAsync({ id: editing.id, input }),
          {
            success: "Cidade atualizada com sucesso.",
            error: "Erro ao atualizar cidade. Tente novamente.",
            showApiError: false,
          },
        )
      : await runWithFeedback(() => createCity.mutateAsync(input), {
          success: "Cidade cadastrada com sucesso!",
          error: "Erro ao cadastrar cidade. Tente novamente.",
          showApiError: false,
        });
    if (succeeded) form.close();
    return succeeded;
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteCity.mutateAsync(deleting.id),
      {
        success: "Cidade deletada com sucesso.",
        error:
          "Erro ao deletar cidade. Verifique se não há bairros vinculados a ela.",
        showApiError: false,
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <CitiesPanel
        cities={citiesQuery.data ?? []}
        search={search}
        loading={citiesQuery.isPending}
        error={
          citiesQuery.isError ? "Erro ao carregar a lista de cidades." : null
        }
        busyCityId={getBusyRowId(updateCity, deleteCity)}
        onSearchChange={setSearch}
        onCreate={form.openCreate}
        onEdit={form.openEdit}
        onDelete={canDelete ? setDeleting : undefined}
      />

      <CityFormDialog
        open={form.open}
        busy={createCity.isPending || updateCity.isPending}
        city={form.record}
        onSubmit={handleSubmit}
        onClose={form.close}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Confirmar exclusão"
        message="Tem certeza que deseja deletar esta cidade? Bairros vinculados a ela impedem a exclusão."
        loading={deleteCity.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default CitiesPage;
