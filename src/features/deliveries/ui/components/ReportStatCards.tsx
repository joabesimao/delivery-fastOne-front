import { Grid } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import { formatCurrency } from "@/shared/lib/format/currency";
import MetricTile from "@/shared/ui/MetricTile";
import type { DeliverySummary } from "../../domain/deliveryReport";

interface ReportStatCardsProps {
  summary: DeliverySummary;
  loading: boolean;
}

const ReportStatCards = ({ summary, loading }: ReportStatCardsProps) => {
  const metrics = [
    {
      label: "Total de pedidos",
      value: summary.totalOrders,
      icon: <ReceiptLongOutlinedIcon />,
    },
    {
      label: "Finalizados",
      value: summary.finishedCount,
      icon: <CheckCircleOutlineIcon />,
    },
    {
      label: "Receita total",
      value: formatCurrency(summary.totalRevenue),
      icon: <PaymentsOutlinedIcon />,
    },
    {
      label: "Ticket médio",
      value: formatCurrency(summary.averageTicket),
      icon: <TrendingUpOutlinedIcon />,
    },
  ];

  return (
    <Grid container spacing={2}>
      {metrics.map((metric) => (
        <Grid key={metric.label} size={{ xs: 12, sm: 6, lg: 3 }}>
          <MetricTile {...metric} loading={loading} />
        </Grid>
      ))}
    </Grid>
  );
};

export default ReportStatCards;
