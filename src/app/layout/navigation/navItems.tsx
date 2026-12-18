import type { ReactNode } from "react";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import LocalGasStationOutlinedIcon from "@mui/icons-material/LocalGasStationOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import TwoWheelerOutlinedIcon from "@mui/icons-material/TwoWheelerOutlined";
import { FLEET_MANAGER_ROLES } from "@/features/fleet";
import { ROUTES } from "@/shared/config/routes";

export interface NavItem {
  label: string;
  path?: string;
  icon: ReactNode;
  badge?: number;
  activePaths?: string[];
  children?: NavItem[];
}

const icon = (Icon: typeof DashboardOutlinedIcon) => <Icon fontSize="small" />;

const group = (label: string, iconNode: ReactNode, children: NavItem[]) =>
  children.length > 0 ? [{ label, icon: iconNode, children }] : [];

export const buildNavItems = (
  role: string | null,
  chatUnreadCount: number,
): NavItem[] => {
  const isFleetManager =
    role !== null && (FLEET_MANAGER_ROLES as readonly string[]).includes(role);

  return [
    {
      label: "Dashboard",
      path: ROUTES.dashboard,
      icon: icon(DashboardOutlinedIcon),
      activePaths: [ROUTES.dashboardReports],
    },
    {
      label: "Pedidos de Entrega",
      path: ROUTES.deliveries,
      icon: icon(ListAltOutlinedIcon),
    },
    {
      label: "Finalizar Entregas",
      path: ROUTES.finishDelivery,
      icon: icon(CheckCircleOutlineIcon),
    },
    ...group("Cadastros", icon(FolderOutlinedIcon), [
      {
        label: "Clientes",
        path: ROUTES.clients,
        icon: icon(GroupOutlinedIcon),
        activePaths: [ROUTES.registerClient],
      },
      {
        label: "Entregadores",
        path: ROUTES.deliverymen,
        icon: icon(TwoWheelerOutlinedIcon),
        activePaths: [ROUTES.registerDeliveryman],
      },
      {
        label: "Localidades",
        path: ROUTES.registerCities,
        icon: icon(PlaceOutlinedIcon),
        activePaths: [ROUTES.registerNeighborhoods],
      },
      ...(role === "admin"
        ? [
            {
              label: "Usuários",
              path: ROUTES.users,
              icon: icon(AdminPanelSettingsOutlinedIcon),
            },
          ]
        : []),
    ]),
    ...group("Frota", icon(LocalShippingOutlinedIcon), [
      {
        label: "Veículos",
        path: ROUTES.registerVehicle,
        icon: icon(DirectionsCarOutlinedIcon),
      },
      {
        label: "Troca de Óleo",
        path: ROUTES.oilChanges,
        icon: icon(BuildOutlinedIcon),
        activePaths: [ROUTES.registerOilChange],
      },
      {
        label: "Abastecimento",
        path: ROUTES.fuelRefills,
        icon: icon(LocalGasStationOutlinedIcon),
        activePaths: [ROUTES.registerFuelRefill],
      },
      ...(isFleetManager
        ? [
            {
              label: "Configurações de Frota",
              path: ROUTES.fleetSettings,
              icon: icon(SpeedOutlinedIcon),
            },
          ]
        : []),
    ]),
    {
      label: "Relatórios",
      path: ROUTES.deliveryReports,
      icon: icon(AssessmentOutlinedIcon),
      activePaths: [ROUTES.deliverymanReports],
    },
    {
      label: "Chat",
      path: ROUTES.chat,
      icon: icon(ChatOutlinedIcon),
      badge: chatUnreadCount,
    },
    {
      label: "Configurações",
      path: ROUTES.visualSettings,
      icon: icon(SettingsOutlinedIcon),
    },
  ];
};

export const isNavItemActive = (item: NavItem, pathname: string): boolean =>
  pathname === item.path ||
  Boolean(item.activePaths?.includes(pathname)) ||
  Boolean(item.children?.some((child) => isNavItemActive(child, pathname)));

export const findActiveGroup = (
  items: NavItem[],
  pathname: string,
): string | undefined =>
  items.find((item) => item.children && isNavItemActive(item, pathname))?.label;

export const flattenNavItems = (items: NavItem[]): NavItem[] =>
  items.flatMap((item) =>
    item.children ? flattenNavItems(item.children) : [item],
  );

export const formatNavBadge = (count: number): string =>
  count > 99 ? "99+" : String(count);
