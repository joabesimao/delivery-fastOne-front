export const ROUTES = {
  root: "/",
  login: "/login",
  demo: "/demo",

  dashboard: "/dashboard",
  dashboardReports: "/dashboard/relatorios",
  clients: "/dashboard/clientes",
  products: "/dashboard/produtos",
  users: "/dashboard/usuarios",

  finishDelivery: "/finalizar-entrega",
  deliveryReports: "/relatorios-entregas",
  deliverymanReports: "/relatorios-entregas/entregadores",
  deliveries: "/listagem-entregas",
  deliverymen: "/listagem-entregadores",

  registerClient: "/cadastros/cliente",
  registerProduct: "/cadastros/produto",
  registerDeliveryman: "/cadastros/entregador",
  registerNeighborhoods: "/cadastros/bairros",
  registerCities: "/cadastros/cidades",
  registerVehicle: "/cadastros/veiculo",
  registerOilChange: "/cadastros/troca-oleo",
  registerFuelRefill: "/cadastros/abastecimento",
  oilChanges: "/listagem-trocas-oleo",
  fuelRefills: "/listagem-abastecimentos",

  visualSettings: "/configuracoes/visuais",
  fleetSettings: "/configuracoes/frota",

  chat: "/chat",
} as const;

export const HOME_ROUTE = ROUTES.dashboard;
