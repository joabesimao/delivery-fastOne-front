import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCities } from "@/features/cities";
import { useNeighborhoods } from "@/features/neighborhoods";
import { ROUTES } from "@/shared/config/routes";
import { useClientPagination } from "@/shared/lib/hooks/useClientPagination";
import { useFiltersFromNavigation } from "@/shared/lib/hooks/useFiltersFromNavigation";
import { useFormDialogState } from "@/shared/lib/hooks/useFormDialogState";
import { useOpenCreateOnArrival } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import { useRecencySort } from "@/shared/lib/hooks/useRecencySort";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import { useToast } from "@/shared/ui/feedback/useToast";
import {
  citiesOfClients,
  emptyClientFilters,
  filterClients,
  type Client,
  type ClientFilters,
  type ClientUpdateInput,
} from "../../domain/client";
import type {
  ClientRegistrationFormValues,
  ClientRegistrationInput,
  RegisteredClient,
} from "../../domain/clientRegistration";
import {
  useClients,
  useRegisterClient,
  useSetClientActive,
  useUpdateClient,
} from "../../application/clientQueries";
import ClientDetailsDialog from "../components/ClientDetailsDialog";
import ClientEditDialog from "../components/ClientEditDialog";
import ClientRegistrationDialog from "../components/ClientRegistrationDialog";
import ClientsPanel from "../components/ClientsPanel";
import OfferDeliveryDialog from "../components/OfferDeliveryDialog";

const ClientsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const runWithFeedback = useActionFeedback();

  const clientsQuery = useClients();
  const cities = useCities().data ?? [];
  const neighborhoods = useNeighborhoods().data ?? [];
  const registerClient = useRegisterClient();
  const updateClient = useUpdateClient();
  const setClientActive = useSetClientActive();

  const [filters, setFilters] =
    useFiltersFromNavigation<ClientFilters>(emptyClientFilters);
  const openCreateOnArrival = useOpenCreateOnArrival();
  const [registering, setRegistering] = useState(openCreateOnArrival);
  const [registered, setRegistered] = useState<RegisteredClient | null>(null);
  const details = useFormDialogState<Client>();
  const edit = useFormDialogState<Client>();

  const clients = useMemo(() => clientsQuery.data ?? [], [clientsQuery.data]);
  const clientCities = useMemo(() => citiesOfClients(clients), [clients]);
  const filtered = useMemo(
    () => filterClients(clients, filters),
    [clients, filters],
  );
  const { sorted, sortOrder, setSortOrder } = useRecencySort(filtered);
  const { pageItems, paginationProps } = useClientPagination(sorted, {
    resetKey: JSON.stringify({ filters, sortOrder }),
  });

  const busyId =
    (setClientActive.isPending && setClientActive.variables?.id) ||
    (updateClient.isPending && updateClient.variables?.id) ||
    null;

  const handleRegister = async (
    input: ClientRegistrationInput,
    values: ClientRegistrationFormValues,
  ) => {
    const succeeded = await runWithFeedback(
      async () => {
        const { id } = await registerClient.mutateAsync(input);
        setRegistered({ id, clientData: values });
      },
      {
        success: "Cliente cadastrado com sucesso!",
        error: "Erro ao cadastrar cliente. Tente novamente.",
      },
    );
    if (succeeded) setRegistering(false);
    return succeeded;
  };

  const handleUpdate = async (input: ClientUpdateInput) => {
    const editing = edit.record;
    if (!editing) return false;
    const { registerId } = editing;
    if (!registerId) {
      toast.error(
        "Não foi possível identificar o cadastro do cliente para edição.",
      );
      return false;
    }
    const succeeded = await runWithFeedback(
      () => updateClient.mutateAsync({ id: editing.id, registerId, input }),
      {
        success: "Cliente atualizado com sucesso.",
        error: "Erro ao atualizar cliente. Tente novamente.",
      },
    );
    if (succeeded) edit.close();
    return succeeded;
  };

  const handleToggleActive = (client: Client) =>
    void runWithFeedback(
      () =>
        setClientActive.mutateAsync({ id: client.id, active: !client.active }),
      {
        success: client.active
          ? "Cliente inativado com sucesso."
          : "Cliente ativado com sucesso.",
        error: "Não foi possível alterar o status do cliente.",
        showApiError: false,
      },
    );

  const startDelivery = () => {
    navigate(ROUTES.deliveries, {
      state: { openCreate: true, clientData: registered },
    });
  };

  return (
    <>
      <ClientsPanel
        clients={pageItems}
        total={filtered.length}
        cities={clientCities}
        loading={clientsQuery.isPending}
        error={
          clientsQuery.isError ? "Erro ao carregar a lista de clientes." : null
        }
        filters={filters}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        busyId={busyId}
        paginationProps={paginationProps}
        onFiltersChange={(changes) =>
          setFilters((current) => ({ ...current, ...changes }))
        }
        onCreate={() => setRegistering(true)}
        onView={details.openView}
        onEdit={edit.openEdit}
        onToggleActive={handleToggleActive}
      />

      <ClientRegistrationDialog
        open={registering}
        busy={registerClient.isPending}
        cities={cities}
        neighborhoods={neighborhoods}
        onSubmit={handleRegister}
        onClose={() => setRegistering(false)}
      />
      <ClientDetailsDialog
        open={details.open}
        client={details.record}
        onClose={details.close}
      />
      <ClientEditDialog
        open={edit.open}
        busy={updateClient.isPending}
        client={edit.record}
        cities={cities}
        neighborhoods={neighborhoods}
        onSubmit={handleUpdate}
        onClose={edit.close}
      />
      <OfferDeliveryDialog
        clientName={registered?.clientData.name ?? null}
        onAccept={startDelivery}
        onDecline={() => setRegistered(null)}
      />
    </>
  );
};

export default ClientsPage;
