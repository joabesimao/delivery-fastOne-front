import { useMemo, useState } from "react";
import { useClientPagination } from "@/shared/lib/hooks/useClientPagination";
import { useDebouncedValue } from "@/shared/lib/hooks/useDebouncedValue";
import { useFormDialogState } from "@/shared/lib/hooks/useFormDialogState";
import { useRecencySort } from "@/shared/lib/hooks/useRecencySort";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import {
  toUserListParams,
  type User,
  type UserInput,
  type UserRoleFilter,
} from "../../domain/user";
import {
  useCreateUser,
  useDeleteUser,
  useSetUserActive,
  useUpdateUser,
  useUsers,
} from "../../application/userQueries";
import UserFormDialog from "../components/UserFormDialog";
import UsersPanel from "../components/UsersPanel";

const DEBOUNCE_MS = 400;

const UsersPage = () => {
  const runWithFeedback = useActionFeedback();

  const [searchInput, setSearchInput] = useState("");
  const [role, setRole] = useState<UserRoleFilter>("all");
  const form = useFormDialogState<User>();
  const [deleting, setDeleting] = useState<User | null>(null);

  const search = useDebouncedValue(searchInput.trim(), DEBOUNCE_MS);
  const params = useMemo(
    () => toUserListParams({ search, role }),
    [search, role],
  );

  const usersQuery = useUsers(params);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const setUserActive = useSetUserActive();
  const deleteUser = useDeleteUser();

  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const { sorted, sortOrder, setSortOrder } = useRecencySort(users);
  const { pageItems, paginationProps } = useClientPagination(sorted, {
    resetKey: JSON.stringify({ params, sortOrder }),
  });

  const busyId =
    (setUserActive.isPending && setUserActive.variables?.id) ||
    (updateUser.isPending && updateUser.variables?.id) ||
    (deleteUser.isPending && deleteUser.variables) ||
    null;

  const handleSubmit = async (input: UserInput) => {
    const editing = form.record;
    const succeeded = editing
      ? await runWithFeedback(
          () => updateUser.mutateAsync({ id: editing.id, input }),
          {
            success: "Usuário atualizado com sucesso.",
            error: "Erro ao atualizar usuário. Tente novamente.",
          },
        )
      : await runWithFeedback(() => createUser.mutateAsync(input), {
          success: "Usuário cadastrado com sucesso!",
          error: "Erro ao cadastrar usuário. Tente novamente.",
        });
    if (succeeded) form.close();
    return succeeded;
  };

  const handleToggleActive = (user: User) =>
    void runWithFeedback(
      () => setUserActive.mutateAsync({ id: user.id, active: !user.active }),
      {
        success: user.active
          ? "Usuário desativado com sucesso."
          : "Usuário ativado com sucesso.",
        error: "Não foi possível alterar o status do usuário.",
      },
    );

  const handleDelete = async () => {
    if (!deleting) return;
    const succeeded = await runWithFeedback(
      () => deleteUser.mutateAsync(deleting.id),
      {
        success: "Usuário excluído com sucesso.",
        error: "Erro ao excluir usuário. Tente novamente.",
      },
    );
    if (succeeded) setDeleting(null);
  };

  return (
    <>
      <UsersPanel
        users={pageItems}
        total={sorted.length}
        loading={usersQuery.isPending}
        error={
          usersQuery.isError ? "Erro ao carregar a lista de usuários." : null
        }
        search={searchInput}
        role={role}
        sortOrder={sortOrder}
        busyId={busyId}
        paginationProps={paginationProps}
        onSearchChange={setSearchInput}
        onRoleChange={setRole}
        onSortOrderChange={setSortOrder}
        onCreate={form.openCreate}
        onEdit={form.openEdit}
        onToggleActive={handleToggleActive}
        onDelete={setDeleting}
      />

      <UserFormDialog
        open={form.open}
        busy={createUser.isPending || updateUser.isPending}
        user={form.record}
        onSubmit={handleSubmit}
        onClose={form.close}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir usuário"
        message={
          <>
            Tem certeza que deseja excluir o usuário{" "}
            <strong>{deleting?.name}</strong>? Essa ação não pode ser desfeita.
          </>
        }
        confirmLabel="Excluir"
        loading={deleteUser.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleting(null)}
      />
    </>
  );
};

export default UsersPage;
