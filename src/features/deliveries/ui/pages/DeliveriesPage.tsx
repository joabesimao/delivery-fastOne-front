import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes";
import { useClientPagination } from "@/shared/lib/hooks/useClientPagination";
import { useRecencySort } from "@/shared/lib/hooks/useRecencySort";
import { useConsumedLocationState } from "@/shared/lib/hooks/useConsumedLocationState";
import { useFiltersFromNavigation } from "@/shared/lib/hooks/useFiltersFromNavigation";
import { OPERATOR_WRITE_ROLES } from "@/shared/session/roles";
import { session } from "@/shared/session/session";
import ConfirmDialog from "@/shared/ui/dialogs/ConfirmDialog";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import {
  isCanceledDelivery,
  isFinishedDelivery,
  type Delivery,
} from "../../domain/delivery";
import {
  ALL,
  citiesOfDeliveries,
  countActiveDeliveries,
  deliverymenOfDeliveries,
  filterDeliveries,
  neighborhoodsOfDeliveries,
  type DeliveryListFilters as Filters,
} from "../../domain/deliveryFilters";
import type { PreloadedDeliveryClient } from "../../domain/deliveryOrder";
import {
  useCancelDelivery,
  useDeliveries,
} from "../../application/deliveryQueries";
import { useDeliveryRealtimeSync } from "../../application/useDeliveryRealtimeSync";
import DeliveriesPanel from "../components/DeliveriesPanel";
import DeliveryDetailsDialog from "../components/DeliveryDetailsDialog";
import NewOrderDialog from "../components/NewOrderDialog";

interface DeliveriesLocationState {
  openCreate?: boolean;
  clientData?: PreloadedDeliveryClient;
}

const DeliveriesPage = () => {
  const navigate = useNavigate();
  const locationState = useConsumedLocationState<DeliveriesLocationState>();
  const deliveriesQuery = useDeliveries();
  const cancelDelivery = useCancelDelivery();
  const runWithFeedback = useActionFeedback();
  const canCancel = session.hasRole(OPERATOR_WRITE_ROLES);
  useDeliveryRealtimeSync();

  const [filters, setFilters] = useFiltersFromNavigation<Filters>((search) => ({
    search,
    progress: ALL,
    deliverymanId: ALL,
    city: ALL,
    neighborhood: ALL,
  }));
  const [createOpen, setCreateOpen] = useState(() =>
    Boolean(locationState?.openCreate),
  );
  const [preloadedClient, setPreloadedClient] =
    useState<PreloadedDeliveryClient | null>(() =>
      locationState?.openCreate ? (locationState.clientData ?? null) : null,
    );
  const [detailId, setDetailId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState<Delivery | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const deliveries = useMemo(
    () => deliveriesQuery.data ?? [],
    [deliveriesQuery.data],
  );

  const filtered = useMemo(
    () => filterDeliveries(deliveries, filters),
    [deliveries, filters],
  );
  const deliverymen = useMemo(
    () => deliverymenOfDeliveries(deliveries),
    [deliveries],
  );
  const cities = useMemo(() => citiesOfDeliveries(deliveries), [deliveries]);
  const neighborhoods = useMemo(
    () => neighborhoodsOfDeliveries(deliveries, filters.city),
    [deliveries, filters.city],
  );
  const progressCounts = useMemo(
    () => ({
      all: deliveries.length,
      active: countActiveDeliveries(deliveries),
      finished: deliveries.filter(isFinishedDelivery).length,
      canceled: deliveries.filter(isCanceledDelivery).length,
    }),
    [deliveries],
  );

  const { sorted, sortOrder, setSortOrder } = useRecencySort(filtered);
  const { pageItems, paginationProps } = useClientPagination(sorted, {
    resetKey: JSON.stringify({ filters, sortOrder }),
  });

  const detailDelivery = deliveries.find((d) => d.id === detailId) ?? null;

  const changeFilters = (changes: Partial<Filters>) =>
    setFilters((current) => {
      const next = { ...current, ...changes };
      if (
        changes.city &&
        changes.city !== ALL &&
        !neighborhoodsOfDeliveries(deliveries, changes.city).includes(
          next.neighborhood,
        )
      ) {
        next.neighborhood = ALL;
      }
      return next;
    });

  const goToFinish = (delivery: Delivery) =>
    navigate(ROUTES.finishDelivery, { state: { orderId: delivery.id } });

  const handleCancel = async () => {
    if (!cancelling) return;
    const succeeded = await runWithFeedback(
      () => cancelDelivery.mutateAsync(cancelling.id),
      {
        success: "Pedido cancelado com sucesso.",
        error: "Não foi possível cancelar o pedido.",
      },
    );
    if (!succeeded) return;
    if (detailId === cancelling.id) setDetailId(null);
    setCancelOpen(false);
  };

  const openCancel = (delivery: Delivery) => {
    setCancelling(delivery);
    setCancelOpen(true);
  };

  const closeNewOrder = () => {
    setCreateOpen(false);
    setPreloadedClient(null);
  };

  return (
    <>
      <DeliveriesPanel
        deliveries={pageItems}
        total={sorted.length}
        loading={deliveriesQuery.isPending}
        error={
          deliveriesQuery.isError
            ? "Erro ao carregar os pedidos de entrega."
            : null
        }
        filters={filters}
        progressCounts={progressCounts}
        deliverymen={deliverymen}
        cities={cities}
        neighborhoods={neighborhoods}
        sortOrder={sortOrder}
        paginationProps={paginationProps}
        onFiltersChange={changeFilters}
        onSortOrderChange={setSortOrder}
        onCreate={() => setCreateOpen(true)}
        onView={(delivery) => setDetailId(delivery.id)}
        onFinish={goToFinish}
        onCancel={canCancel ? openCancel : undefined}
      />

      <DeliveryDetailsDialog
        delivery={detailDelivery}
        onClose={() => setDetailId(null)}
        onFinish={goToFinish}
        onCancel={canCancel ? openCancel : undefined}
      />

      <ConfirmDialog
        open={cancelOpen}
        title="Cancelar pedido"
        message={`Tem certeza que deseja cancelar o pedido #${cancelling?.id ?? ""}? Esta ação não pode ser desfeita.`}
        confirmLabel="Sim, cancelar pedido"
        loading={cancelDelivery.isPending}
        onConfirm={handleCancel}
        onClose={() => setCancelOpen(false)}
      />

      <NewOrderDialog
        open={createOpen}
        preloadedClient={preloadedClient}
        onClose={closeNewOrder}
      />
    </>
  );
};

export default DeliveriesPage;
