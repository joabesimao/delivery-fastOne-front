import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes";
import { useClientPagination } from "@/shared/lib/hooks/useClientPagination";
import { useRecencySort } from "@/shared/lib/hooks/useRecencySort";
import { useConsumedLocationState } from "@/shared/lib/hooks/useConsumedLocationState";
import { useFiltersFromNavigation } from "@/shared/lib/hooks/useFiltersFromNavigation";
import type { Delivery } from "../../domain/delivery";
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
import { useDeliveries } from "../../application/deliveryQueries";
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
  const activeCount = countActiveDeliveries(deliveries);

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
        progressCounts={{
          all: deliveries.length,
          active: activeCount,
          finished: deliveries.length - activeCount,
        }}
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
      />

      <DeliveryDetailsDialog
        delivery={detailDelivery}
        onClose={() => setDetailId(null)}
        onFinish={goToFinish}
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
