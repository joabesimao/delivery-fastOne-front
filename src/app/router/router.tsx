import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { FLEET_MANAGER_ROLES } from "@/features/fleet";
import { HOME_ROUTE, ROUTES } from "@/shared/config/routes";
import { OPEN_CREATE_STATE } from "@/shared/lib/hooks/useOpenCreateOnArrival";
import { ADMIN_ROLES } from "@/shared/session/roles";
import MaintenancePage from "@/shared/ui/MaintenancePage";
import PageLoader from "@/shared/ui/PageLoader";
import LocationsLayout from "../layout/LocationsLayout";
import ProtectedLayout from "../layout/ProtectedLayout";
import type { RouteHandle } from "./routeHandle";
import { PublicOnlyRoute, RequireAuth, RequireRole } from "./guards";

const LoginPage = lazy(() => import("@/features/auth/ui/pages/LoginPage"));
const DashboardPage = lazy(
  () => import("@/features/dashboard/ui/pages/DashboardPage"),
);
const ClientsPage = lazy(
  () => import("@/features/clients/ui/pages/ClientsPage"),
);
const UsersPage = lazy(() => import("@/features/users/ui/pages/UsersPage"));
const DeliveriesPage = lazy(
  () => import("@/features/deliveries/ui/pages/DeliveriesPage"),
);
const FinishDeliveryPage = lazy(
  () => import("@/features/deliveries/ui/pages/FinishDeliveryPage"),
);
const DeliveryReportsPage = lazy(
  () => import("@/features/deliveries/ui/pages/DeliveryReportsPage"),
);
const DeliverymanRankingPage = lazy(
  () => import("@/features/deliveries/ui/pages/DeliverymanRankingPage"),
);
const DeliverymenPage = lazy(
  () => import("@/features/deliverymen/ui/pages/DeliverymenPage"),
);
const RegisterClientPage = lazy(
  () => import("@/features/clients/ui/pages/RegisterClientPage"),
);
const RegisterDeliverymanPage = lazy(
  () => import("@/features/deliverymen/ui/pages/RegisterDeliverymanPage"),
);
const NeighborhoodsPage = lazy(
  () => import("@/features/neighborhoods/ui/pages/NeighborhoodsPage"),
);
const CitiesPage = lazy(() => import("@/features/cities/ui/pages/CitiesPage"));
const VehiclesPage = lazy(
  () => import("@/features/vehicles/ui/pages/VehiclesPage"),
);
const OilChangesPage = lazy(
  () => import("@/features/oil-changes/ui/pages/OilChangesPage"),
);
const FuelRefillsPage = lazy(
  () => import("@/features/fuel-refills/ui/pages/FuelRefillsPage"),
);
const VisualSettingsPage = lazy(
  () => import("@/features/settings/ui/pages/VisualSettingsPage"),
);
const FleetSettingsPage = lazy(
  () => import("@/features/settings/ui/pages/FleetSettingsPage"),
);
const ChatPage = lazy(() => import("@/features/chat/ui/pages/ChatPage"));

const titled = (title: string): { handle: RouteHandle } => ({
  handle: { title },
});

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [ROUTES.root, ROUTES.login].map((path) => ({
      path,
      element: (
        <Suspense fallback={<PageLoader />}>
          <LoginPage />
        </Suspense>
      ),
    })),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: ROUTES.dashboard,
            ...titled("Dashboard"),
            element: <DashboardPage />,
          },
          {
            path: ROUTES.dashboardReports,
            ...titled("Dashboard"),
            element: <DashboardPage />,
          },
          {
            path: ROUTES.clients,
            ...titled("Clientes"),
            element: <ClientsPage />,
          },
          {
            path: ROUTES.products,
            ...titled("Produtos"),
            element: <MaintenancePage moduleName="Produtos" />,
          },
          {
            element: <RequireRole roles={ADMIN_ROLES} />,
            children: [
              {
                path: ROUTES.users,
                ...titled("Usuários"),
                element: <UsersPage />,
              },
            ],
          },
          {
            path: ROUTES.finishDelivery,
            ...titled("Finalizar Entregas"),
            element: <FinishDeliveryPage />,
          },
          {
            path: ROUTES.deliveryReports,
            ...titled("Relatórios"),
            element: <DeliveryReportsPage />,
          },
          {
            path: ROUTES.deliverymanReports,
            ...titled("Ranking de Entregadores"),
            element: <DeliverymanRankingPage />,
          },
          {
            path: ROUTES.deliveries,
            ...titled("Pedidos de Entrega"),
            element: <DeliveriesPage />,
          },
          {
            path: ROUTES.deliverymen,
            ...titled("Entregadores"),
            element: <DeliverymenPage />,
          },
          {
            path: ROUTES.registerClient,
            ...titled("Cadastrar Cliente"),
            element: <RegisterClientPage />,
          },
          {
            path: ROUTES.registerProduct,
            ...titled("Cadastrar Produto"),
            element: <MaintenancePage moduleName="Produtos" />,
          },
          {
            element: <RequireRole roles={ADMIN_ROLES} />,
            children: [
              {
                path: ROUTES.registerDeliveryman,
                ...titled("Cadastrar Entregador"),
                element: <RegisterDeliverymanPage />,
              },
            ],
          },
          {
            element: <LocationsLayout />,
            children: [
              {
                path: ROUTES.registerCities,
                ...titled("Localidades"),
                element: <CitiesPage />,
              },
              {
                path: ROUTES.registerNeighborhoods,
                ...titled("Localidades"),
                element: <NeighborhoodsPage />,
              },
            ],
          },
          {
            path: ROUTES.registerVehicle,
            ...titled("Veículos"),
            element: <VehiclesPage />,
          },
          {
            path: ROUTES.registerOilChange,
            ...titled("Troca de Óleo"),
            element: (
              <Navigate
                to={ROUTES.oilChanges}
                replace
                state={OPEN_CREATE_STATE}
              />
            ),
          },
          {
            path: ROUTES.registerFuelRefill,
            ...titled("Abastecimento"),
            element: (
              <Navigate
                to={ROUTES.fuelRefills}
                replace
                state={OPEN_CREATE_STATE}
              />
            ),
          },
          {
            path: ROUTES.oilChanges,
            ...titled("Troca de Óleo"),
            element: <OilChangesPage />,
          },
          {
            path: ROUTES.fuelRefills,
            ...titled("Abastecimento"),
            element: <FuelRefillsPage />,
          },
          {
            path: ROUTES.visualSettings,
            ...titled("Configurações"),
            element: <VisualSettingsPage />,
          },
          {
            element: <RequireRole roles={FLEET_MANAGER_ROLES} />,
            children: [
              {
                path: ROUTES.fleetSettings,
                ...titled("Configurações de Frota"),
                element: <FleetSettingsPage />,
              },
            ],
          },
          { path: ROUTES.chat, ...titled("Chat"), element: <ChatPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to={HOME_ROUTE} replace /> },
]);
