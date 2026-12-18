import { Grid } from "@mui/material";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocationCityOutlinedIcon from "@mui/icons-material/LocationCityOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import TwoWheelerOutlinedIcon from "@mui/icons-material/TwoWheelerOutlined";
import { formatCurrency } from "@/shared/lib/format/currency";
import MetricTile from "@/shared/ui/MetricTile";
import {
  revenueDelta,
  type DashboardMetrics,
} from "../../domain/dashboardMetrics";

interface DashboardStatGridProps {
  metrics: DashboardMetrics | undefined;
  loading: boolean;
}

const countOf = (value: number | undefined) =>
  value === undefined ? "—" : String(value);

const DashboardStatGrid = ({ metrics, loading }: DashboardStatGridProps) => {
  const delta = revenueDelta(metrics);
  const items = [
    {
      label: "Entregas em andamento",
      value: countOf(metrics?.activeDeliveries),
      hint: "no período selecionado",
      icon: <Inventory2OutlinedIcon />,
    },
    {
      label: "Receita entregue",
      value: metrics ? formatCurrency(metrics.deliveredRevenue) : "—",
      delta: delta
        ? {
            label: delta,
            tone: delta.startsWith("-")
              ? ("negative" as const)
              : ("positive" as const),
          }
        : undefined,
      hint: delta ? "vs. período anterior" : "no período",
      icon: <PaymentsOutlinedIcon />,
    },
    {
      label: "Clientes",
      value: countOf(metrics?.clients),
      hint: "cadastrados no sistema",
      icon: <GroupOutlinedIcon />,
    },
    {
      label: "Entregadores",
      value: countOf(metrics?.deliverymen),
      hint: "na frota",
      icon: <TwoWheelerOutlinedIcon />,
    },
    {
      label: "Cidades atendidas",
      value: countOf(metrics?.cities),
      hint: "cadastradas",
      icon: <LocationCityOutlinedIcon />,
    },
    {
      label: "Bairros atendidos",
      value: countOf(metrics?.neighborhoods),
      hint: "mapeados",
      icon: <MapOutlinedIcon />,
    },
  ];

  return (
    <Grid container spacing={2}>
      {items.map((item) => (
        <Grid key={item.label} size={{ xs: 12, sm: 6, lg: 4, xl: 2 }}>
          <MetricTile {...item} loading={loading} />
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardStatGrid;
