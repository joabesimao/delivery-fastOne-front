import { useState } from "react";
import { downloadTextFile } from "@/shared/lib/downloadFile";
import { useToast } from "@/shared/ui/feedback/useToast";
import {
  defaultRankingFilters,
  hasRankingPeriod,
  rankingCsvFileName,
  toRankingCsv,
  type RankingFilters,
  type RankingQuery,
} from "../../domain/deliverymanRanking";
import {
  fetchFullRanking,
  useDeliverymanRanking,
} from "../../application/deliveryQueries";
import { useDeliveryRealtimeSync } from "../../application/useDeliveryRealtimeSync";
import RankingPanel from "../components/RankingPanel";

const DeliverymanRankingPage = () => {
  const toast = useToast();
  const [filters, setFilters] = useState<RankingFilters>(defaultRankingFilters);
  const [query, setQuery] = useState<RankingQuery>(() => ({
    ...filters,
    page: 1,
  }));
  const [exporting, setExporting] = useState(false);

  const rankingQuery = useDeliverymanRanking(query);
  useDeliveryRealtimeSync();

  const exportCsv = async () => {
    setExporting(true);
    try {
      const items = await fetchFullRanking(query);
      downloadTextFile(
        toRankingCsv(items),
        rankingCsvFileName(query),
        "text/csv;charset=utf-8;",
      );
    } catch {
      toast.error("Erro ao exportar CSV do ranking.");
    } finally {
      setExporting(false);
    }
  };

  const changePageSize = (pageSize: number) => {
    setFilters((current) => ({ ...current, pageSize }));
    setQuery((current) => ({ ...current, pageSize, page: 1 }));
  };

  return (
    <RankingPanel
      filters={filters}
      ranking={rankingQuery.data}
      pageSize={query.pageSize}
      loading={rankingQuery.isFetching}
      exporting={exporting}
      error={
        rankingQuery.isError
          ? "Erro ao carregar ranking de entregadores."
          : null
      }
      canSubmit={hasRankingPeriod(filters)}
      canExport={hasRankingPeriod(query)}
      onFiltersChange={(changes) =>
        setFilters((current) => ({ ...current, ...changes }))
      }
      onApply={() => setQuery({ ...filters, page: 1 })}
      onExport={() => void exportCsv()}
      onPageChange={(page) => setQuery((current) => ({ ...current, page }))}
      onPageSizeChange={changePageSize}
    />
  );
};

export default DeliverymanRankingPage;
