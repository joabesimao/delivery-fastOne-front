import { useMemo, useState } from "react";
import { deliverymanFullName, useDeliverymen } from "@/features/deliverymen";
import { useClientPagination } from "@/shared/lib/hooks/useClientPagination";
import { useConsumedLocationState } from "@/shared/lib/hooks/useConsumedLocationState";
import { useRecencySort } from "@/shared/lib/hooks/useRecencySort";
import { useActionFeedback } from "@/shared/ui/feedback/useActionFeedback";
import {
  ALL,
  filterFinishableDeliveries,
  type FinishableDeliveryFilters,
} from "../../domain/deliveryFilters";
import { isFinishedDelivery } from "../../domain/delivery";
import type { FinishDeliveryInput } from "../../domain/finishDelivery";
import {
  useDeliveries,
  useFinishDelivery,
} from "../../application/deliveryQueries";
import { useDeliveryRealtimeSync } from "../../application/useDeliveryRealtimeSync";
import FinishDeliveryDialog from "../components/FinishDeliveryDialog";
import FinishableDeliveriesPanel from "../components/FinishableDeliveriesPanel";

const FinishDeliveryPage = () => {
  const locationState = useConsumedLocationState<{ orderId?: number }>();
  const runWithFeedback = useActionFeedback();
  const deliveriesQuery = useDeliveries();
  const deliverymen = useDeliverymen().data;
  const finishDelivery = useFinishDelivery();
  useDeliveryRealtimeSync();

  const [selectedId, setSelectedId] = useState<number | null>(
    () => locationState?.orderId ?? null,
  );
  const [filters, setFilters] = useState<FinishableDeliveryFilters>({
    search: "",
    status: ALL,
    deliverymanId: ALL,
  });

  const deliveries = useMemo(
    () => deliveriesQuery.data ?? [],
    [deliveriesQuery.data],
  );
  const filtered = useMemo(
    () => filterFinishableDeliveries(deliveries, filters),
    [deliveries, filters],
  );
  const { sorted, sortOrder, setSortOrder } = useRecencySort(filtered);
  const { pageItems, paginationProps } = useClientPagination(sorted, {
    resetKey: JSON.stringify({ filters, sortOrder }),
  });
  const deliverymanOptions = useMemo(
    () =>
      (deliverymen ?? []).map((d) => ({
        value: String(d.id),
        label: deliverymanFullName(d),
      })),
    [deliverymen],
  );

  const selected =
    deliveries.find((d) => d.id === selectedId && !isFinishedDelivery(d)) ??
    null;

  const handleFinish = async (input: FinishDeliveryInput) => {
    if (!selected) return false;
    const succeeded = await runWithFeedback(
      () => finishDelivery.mutateAsync({ id: selected.id, input }),
      {
        success: "Entrega finalizada com sucesso!",
        error: "Erro ao finalizar a entrega. Tente novamente.",
        showApiError: false,
      },
    );
    if (succeeded) setSelectedId(null);
    return succeeded;
  };

  return (
    <>
      <FinishableDeliveriesPanel
        deliveries={pageItems}
        total={sorted.length}
        loading={deliveriesQuery.isPending}
        error={
          deliveriesQuery.isError
            ? "Erro ao carregar a lista de pedidos."
            : null
        }
        filters={filters}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        deliverymanOptions={deliverymanOptions}
        paginationProps={paginationProps}
        onFiltersChange={(changes) =>
          setFilters((current) => ({ ...current, ...changes }))
        }
        onSelect={(delivery) => setSelectedId(delivery.id)}
      />

      <FinishDeliveryDialog
        delivery={selected}
        busy={finishDelivery.isPending}
        deliverymanOptions={deliverymanOptions}
        onSubmit={handleFinish}
        onClose={() => setSelectedId(null)}
      />
    </>
  );
};

export default FinishDeliveryPage;
