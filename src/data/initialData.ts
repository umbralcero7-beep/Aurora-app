/**
 * Seed & Domain Dataset for AURORA OS
 * Colombian Gastronomic Industry ERP/CRM
 */

import {
  RestaurantTable,
  MenuItem,
  InventoryItem,
  OperationalSupply,
  PurchaseInvoice,
  Supplier,
  ExpenseRecord,
  Customer,
  Driver,
  WaiterShift,
  BranchConfig,
  TenantConfig,
  PosOrder,
  DeliveryOrder,
  ZReportClose,
  User,
  SecurityPolicyConfig,
  EmailReportsConfig
} from '../types';

export const INITIAL_BRANCH_CONFIG: BranchConfig = {
  id: 'branch-med-01',
  tenantId: 'tenant-aurora-col',
  name: 'RESTAURANTE AURORA GASTRO LAB SAS',
  commercialName: 'aurora gastro lab & bar',
  nit: '901.442.883',
  dv: '1',
  address: 'Cra 35 # 8A - 42, El Poblado',
  city: 'Medellín, Antioquia',
  phone: '(+57) 314 892 4410',
  printerPaperWidth: '80mm',
  autoKickCashDrawer: true,
  autoCutPaper: true,
  dianResolution: {
    prefix: 'FEA',
    fromNumber: 1001,
    toNumber: 50000,
    currentNumber: 1428,
    resolutionNumber: '18764002981721',
    resolutionDate: '2026-01-15',
    validUntil: '2027-01-15',
    technicalKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
    softwareId: 'dian-soft-aurora-2026-v4',
    softwarePin: '77291',
    environment: 'habilitacion'
  },
  activeModules: [
    'pos',
    'reports_z',
    'expenses',
    'inventory',
    'finance',
    'waiter_orders',
    'kds',
    'deliveries',
    'drivers',
    'waiter_shifts',
    'ai_copilot',
    'superadmin',
    'admin_settings'
  ]
};

export const INITIAL_TENANT: TenantConfig = {
  id: 'tenant-aurora-col',
  companyName: 'Grupo Gastronómico Aurora SAS',
  nit: '901.442.883-1',
  contactEmail: 'gerencia@aurora-os.co',
  plan: 'enterprise_multi_chain',
  licenseStatus: 'active',
  expiresAt: '2027-12-31',
  branches: [
    INITIAL_BRANCH_CONFIG,
    {
      ...INITIAL_BRANCH_CONFIG,
      id: 'branch-bog-02',
      name: 'AURORA BOGOTA ZONA G',
      commercialName: 'aurora gastro lab bogota',
      address: 'Cl. 69A # 5 - 59, Zona G',
      city: 'Bogotá, D.C.',
      phone: '(+57) 301 552 1190',
      printerPaperWidth: '58mm',
      dianResolution: {
        ...INITIAL_BRANCH_CONFIG.dianResolution,
        prefix: 'FEB',
        fromNumber: 5001,
        toNumber: 25000,
        currentNumber: 5120
      }
    }
  ]
};

export const INITIAL_TABLES: RestaurantTable[] = [
  // Salón Principal
  { id: 't1', number: 1, name: 'Mesa 01', zone: 'salon_principal', capacity: 4, status: 'occupied', waiterName: 'Mateo Gómez', openedAt: '19:40', totalAmount: 184000, guestsCount: 3 },
  { id: 't2', number: 2, name: 'Mesa 02', zone: 'salon_principal', capacity: 2, status: 'available' },
  { id: 't3', number: 3, name: 'Mesa 03', zone: 'salon_principal', capacity: 4, status: 'occupied', waiterName: 'Valentina Ríos', openedAt: '20:15', totalAmount: 96000, guestsCount: 2 },
  { id: 't4', number: 4, name: 'Mesa 04', zone: 'salon_principal', capacity: 6, status: 'billing', waiterName: 'Mateo Gómez', openedAt: '18:50', totalAmount: 342000, guestsCount: 5 },
  { id: 't5', number: 5, name: 'Mesa 05', zone: 'salon_principal', capacity: 4, status: 'available' },
  { id: 't6', number: 6, name: 'Mesa 06', zone: 'salon_principal', capacity: 8, status: 'reserved', guestsCount: 6 },
  
  // Terraza
  { id: 't7', number: 7, name: 'Terraza 01', zone: 'terraza', capacity: 4, status: 'occupied', waiterName: 'Santiago Vélez', openedAt: '20:00', totalAmount: 145000, guestsCount: 4 },
  { id: 't8', number: 8, name: 'Terraza 02', zone: 'terraza', capacity: 2, status: 'available' },
  { id: 't9', number: 9, name: 'Terraza 03', zone: 'terraza', capacity: 4, status: 'available' },
  { id: 't10', number: 10, name: 'Terraza 04', zone: 'terraza', capacity: 4, status: 'occupied', waiterName: 'Santiago Vélez', openedAt: '20:30', totalAmount: 78000, guestsCount: 2 },

  // VIP Lounge
  { id: 't11', number: 11, name: 'VIP Suite 1', zone: 'vip_lounge', capacity: 10, status: 'occupied', waiterName: 'Valentina Ríos', openedAt: '19:10', totalAmount: 680000, guestsCount: 8 },
  { id: 't12', number: 12, name: 'VIP Suite 2', zone: 'vip_lounge', capacity: 8, status: 'available' },

  // Barra
  { id: 't13', number: 13, name: 'Barra 01', zone: 'barra', capacity: 1, status: 'occupied', waiterName: 'Carlos Barman', openedAt: '20:45', totalAmount: 38000, guestsCount: 1 },
  { id: 't14', number: 14, name: 'Barra 02', zone: 'barra', capacity: 1, status: 'available' },
  { id: 't15', number: 15, name: 'Barra 03', zone: 'barra', capacity: 1, status: 'available' },
  { id: 't16', number: 16, name: 'Barra 04', zone: 'barra', capacity: 1, status: 'available' }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  // Sede Medellín El Poblado (branch-med-01)
  { id: 'inv-1', code: 'CAR-001', name: 'Lomo Fino Angus (Corte)', category: 'carnes', currentStock: 14.5, minimumStock: 8.0, unit: 'kg', unitCost: 48000, supplierId: 'sup-1', supplierName: 'Carnes Premium Los Andes', lastRestockedAt: '2026-08-25', branchId: 'branch-med-01' },
  { id: 'inv-2', code: 'CAR-002', name: 'Costilla de Cerdo San Luis', category: 'carnes', currentStock: 22.0, minimumStock: 10.0, unit: 'kg', unitCost: 26000, supplierId: 'sup-1', supplierName: 'Carnes Premium Los Andes', lastRestockedAt: '2026-08-26', branchId: 'branch-med-01' },
  { id: 'inv-3', code: 'CAR-003', name: 'Punta de Anca Madurada', category: 'carnes', currentStock: 18.0, minimumStock: 12.0, unit: 'kg', unitCost: 42000, supplierId: 'sup-1', supplierName: 'Carnes Premium Los Andes', lastRestockedAt: '2026-08-24', branchId: 'branch-med-01' },
  { id: 'inv-4', code: 'LAC-001', name: 'Queso Paipa Denominación Origen', category: 'lacteos', currentStock: 6.2, minimumStock: 4.0, unit: 'kg', unitCost: 32000, supplierId: 'sup-2', supplierName: 'Lácteos del Valle Boyacense', lastRestockedAt: '2026-08-27', branchId: 'branch-med-01' },
  { id: 'inv-5', code: 'LIC-001', name: 'Ron Medellín Añejo 8 Años (750ml)', category: 'licores_bebidas', currentStock: 14, minimumStock: 6, unit: 'botella', unitCost: 45000, supplierId: 'sup-3', supplierName: 'Distribuidora Licores de Antioquia', lastRestockedAt: '2026-08-20', branchId: 'branch-med-01' },
  { id: 'inv-6', code: 'LIC-002', name: 'Gin Hendrick\'s (700ml)', category: 'licores_bebidas', currentStock: 5, minimumStock: 3, unit: 'botella', unitCost: 140000, supplierId: 'sup-3', supplierName: 'Distribuidora Licores de Antioquia', lastRestockedAt: '2026-08-15', branchId: 'branch-med-01' },
  { id: 'inv-7', code: 'VER-001', name: 'Aguacate Hass de Exportación', category: 'verduras', currentStock: 16.0, minimumStock: 5.0, unit: 'kg', unitCost: 8500, supplierId: 'sup-4', supplierName: 'Agrícola del Oriente', lastRestockedAt: '2026-08-28', branchId: 'branch-med-01' },
  { id: 'inv-8', code: 'EMP-001', name: 'Caja Kraft Térmica Domicilios (Eco)', category: 'empaques', currentStock: 280, minimumStock: 100, unit: 'unidad', unitCost: 1200, supplierId: 'sup-5', supplierName: 'Empaques Biodegradables SAS', lastRestockedAt: '2026-08-22', branchId: 'branch-med-01' },

  // Sede Bogotá Zona G (branch-bog-02)
  { id: 'inv-bog-1', code: 'CAR-BOG-01', name: 'Bife de Chorizo Angus Argentino', category: 'carnes', currentStock: 16.0, minimumStock: 10.0, unit: 'kg', unitCost: 52000, supplierId: 'sup-1', supplierName: 'Carnes Premium Los Andes', lastRestockedAt: '2026-08-26', branchId: 'branch-bog-02' },
  { id: 'inv-bog-2', code: 'VER-BOG-01', name: 'Papa Criolla & Pastusa Lavada', category: 'verduras', currentStock: 45.0, minimumStock: 20.0, unit: 'kg', unitCost: 3200, supplierId: 'sup-4', supplierName: 'Agrícola del Oriente', lastRestockedAt: '2026-08-27', branchId: 'branch-bog-02' },
  { id: 'inv-bog-3', code: 'LIC-BOG-01', name: 'Cerveza BBC Artesanal Monserrate (330ml)', category: 'licores_bebidas', currentStock: 48, minimumStock: 18, unit: 'botella', unitCost: 7800, supplierId: 'sup-3', supplierName: 'Distribuidora Licores de Antioquia', lastRestockedAt: '2026-08-25', branchId: 'branch-bog-02' },
  { id: 'inv-bog-4', code: 'LAC-BOG-01', name: 'Queso Sabana Madurado Artesanal', category: 'lacteos', currentStock: 9.0, minimumStock: 5.0, unit: 'kg', unitCost: 36000, supplierId: 'sup-2', supplierName: 'Lácteos del Valle Boyacense', lastRestockedAt: '2026-08-24', branchId: 'branch-bog-02' },
  { id: 'inv-bog-5', code: 'EMP-BOG-01', name: 'Empaques Biodegradables Bogotá Delivery', category: 'empaques', currentStock: 320, minimumStock: 120, unit: 'unidad', unitCost: 1350, supplierId: 'sup-5', supplierName: 'Empaques Biodegradables SAS', lastRestockedAt: '2026-08-28', branchId: 'branch-bog-02' }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', nit: '900.541.220-4', name: 'Carnes Premium Los Andes', contactName: 'Julián Morales', phone: '310 445 9901', email: 'pedidos@carneslosandes.com', paymentTermsDays: 15, leadTimeDays: 1, category: 'Carnes & Cortes', deliveryDays: ['Lun', 'Mié', 'Vie'], paymentTerms: '15 días neto', address: 'Autopista Sur # 65-10', city: 'Medellín' },
  { id: 'sup-2', nit: '860.123.998-1', name: 'Lácteos del Valle Boyacense', contactName: 'Martha Suárez', phone: '315 221 4488', email: 'ventas@lacteosboyaca.co', paymentTermsDays: 30, leadTimeDays: 2, category: 'Lácteos & Quesos', deliveryDays: ['Mar', 'Jue'], paymentTerms: '30 días neto', address: 'Zona Industrial Belén', city: 'Medellín' },
  { id: 'sup-3', nit: '890.900.120-7', name: 'Distribuidora Licores de Antioquia', contactName: 'Felipe Henao', phone: '300 555 0124', email: 'fhenao@licoresantioquia.com', paymentTermsDays: 7, leadTimeDays: 1, category: 'Licores & Bar', deliveryDays: ['Mié', 'Sáb'], paymentTerms: 'Contado / 7 días', address: 'Calle 10 # 43E-12', city: 'Medellín' },
  { id: 'sup-4', nit: '901.229.870-9', name: 'Agrícola del Oriente SAS', contactName: 'Guillermo Restrepo', phone: '318 777 4432', email: 'agricola@oriente.com.co', paymentTermsDays: 8, leadTimeDays: 1, category: 'Frutas & Verduras', deliveryDays: ['Lun', 'Mié', 'Vie'], paymentTerms: '8 días', address: 'Central Mayorista Bloque 14', city: 'Itagüí' },
  { id: 'sup-5', nit: '901.882.110-3', name: 'Empaques Biodegradables SAS', contactName: 'Andrea Cardona', phone: '312 900 3311', email: 'contacto@empaqueseco.com', paymentTermsDays: 30, leadTimeDays: 3, category: 'Empaques & Desechables', deliveryDays: ['Jue'], paymentTerms: '30 días', address: 'Carrera 50 # 29-40', city: 'Medellín' },
  { id: 'sup-6', nit: '900.781.442-8', name: 'Suministros & Aseo Institucional SAS', contactName: 'Rodrigo Gómez', phone: '316 412 8800', email: 'ventas@aseoinstitucional.co', paymentTermsDays: 30, leadTimeDays: 2, category: 'Aseo & Mantenimiento', deliveryDays: ['Mar', 'Vie'], paymentTerms: '30 días neto', address: 'Av. Guayabal # 15-30', city: 'Medellín' },
  { id: 'sup-7', nit: '800.231.990-2', name: 'Papelería & Tecnología POS Colombia', contactName: 'Camila Torres', phone: '311 556 7722', email: 'pedidos@papeleriapos.com', paymentTermsDays: 15, leadTimeDays: 1, category: 'Papelería & Rollos POS', deliveryDays: ['Lun', 'Jue'], paymentTerms: '15 días', address: 'Cra 46 # 52-20', city: 'Medellín' }
];

export const INITIAL_OPERATIONAL_SUPPLIES: OperationalSupply[] = [
  { id: 'ops-1', code: 'OPS-001', name: 'Bombillos LED Cálidos 12W (Salón / Terrazas)', category: 'mantenimiento_iluminacion', currentStock: 12, minimumStock: 4, unit: 'unidad', unitCost: 14500, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Depósito Mantenimiento', lastRestockedAt: '2026-08-20' },
  { id: 'ops-2', code: 'OPS-002', name: 'Tubos LED Alta Luminosidad Campana Cocina', category: 'mantenimiento_iluminacion', currentStock: 6, minimumStock: 2, unit: 'unidad', unitCost: 28000, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Bodega Central', lastRestockedAt: '2026-08-15' },
  { id: 'ops-3', code: 'OPS-003', name: 'Rollos Térmicos de Papel 80mm x 70m (Facturación POS)', category: 'papeleria_pos', currentStock: 48, minimumStock: 20, unit: 'rollo', unitCost: 3800, supplierId: 'sup-7', supplierName: 'Papelería & Tecnología POS Colombia', location: 'Cajón Caja 01', lastRestockedAt: '2026-08-26' },
  { id: 'ops-4', code: 'OPS-004', name: 'Rollos Térmicos 58mm x 50m (Comanderas Cocina)', category: 'papeleria_pos', currentStock: 35, minimumStock: 15, unit: 'rollo', unitCost: 2900, supplierId: 'sup-7', supplierName: 'Papelería & Tecnología POS Colombia', location: 'Módulo Cocina', lastRestockedAt: '2026-08-26' },
  { id: 'ops-5', code: 'OPS-005', name: 'Desengrasante Alcalino Grado Alimentario (Galón 3.8L)', category: 'aseo_limpieza', currentStock: 5, minimumStock: 2, unit: 'galon', unitCost: 42000, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Cuarto de Aseo', lastRestockedAt: '2026-08-25' },
  { id: 'ops-6', code: 'OPS-006', name: 'Detergente Clorado Sanitizante Vajillas & Superficies', category: 'aseo_limpieza', currentStock: 8, minimumStock: 3, unit: 'galon', unitCost: 35000, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Cuarto de Aseo', lastRestockedAt: '2026-08-25' },
  { id: 'ops-7', code: 'OPS-007', name: 'Jabón Líquido Antibacterial Manos / Baños Clientes', category: 'aseo_limpieza', currentStock: 4, minimumStock: 2, unit: 'galon', unitCost: 28000, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Cuarto de Aseo', lastRestockedAt: '2026-08-24' },
  { id: 'ops-8', code: 'OPS-008', name: 'Papel Higiénico Institucional Jumbo Hoja Doble', category: 'aseo_limpieza', currentStock: 18, minimumStock: 8, unit: 'rollo', unitCost: 9500, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Depósito Baños', lastRestockedAt: '2026-08-22' },
  { id: 'ops-9', code: 'OPS-009', name: 'Guantes Nitrilo Negro Sin Polvo Talla M (Caja x100)', category: 'seguridad_epp', currentStock: 9, minimumStock: 4, unit: 'caja', unitCost: 34000, supplierId: 'sup-6', supplierName: 'Suministros & Aseo Institucional SAS', location: 'Bodega Cocina', lastRestockedAt: '2026-08-26' },
  { id: 'ops-10', code: 'OPS-010', name: 'Servilletas de Mesa Bistro Cuadradas (Paquete x500)', category: 'menaje_operativo', currentStock: 24, minimumStock: 10, unit: 'paquete', unitCost: 11000, supplierId: 'sup-5', supplierName: 'Empaques Biodegradables SAS', location: 'Estación de Meseros', lastRestockedAt: '2026-08-27' },
  { id: 'ops-11', code: 'OPS-011', name: 'Talonarios de Comanda Manual Físico de Respaldo', category: 'papeleria_pos', currentStock: 15, minimumStock: 5, unit: 'unidad', unitCost: 4500, supplierId: 'sup-7', supplierName: 'Papelería & Tecnología POS Colombia', location: 'Caja Principal', lastRestockedAt: '2026-08-10' }
];

export const INITIAL_PURCHASE_INVOICES: PurchaseInvoice[] = [
  {
    id: 'fac-com-01',
    invoiceNumber: 'FE-88912',
    supplierId: 'sup-1',
    supplierName: 'Carnes Premium Los Andes',
    supplierNit: '900.541.220-4',
    date: '2026-08-28',
    dueDate: '2026-09-12',
    paymentMethod: 'transferencia_bancolombia',
    paymentStatus: 'paid',
    items: [
      {
        id: 'pi-item-1',
        supplyType: 'insumo_cocina',
        supplyId: 'inv-1',
        name: 'Lomo Fino Angus (Corte)',
        quantity: 20,
        unit: 'kg',
        unitCost: 48000,
        subtotal: 960000,
        taxRate: 0,
        taxAmount: 0,
        total: 960000
      },
      {
        id: 'pi-item-2',
        supplyType: 'insumo_cocina',
        supplyId: 'inv-3',
        name: 'Punta de Anca Madurada',
        quantity: 15,
        unit: 'kg',
        unitCost: 42000,
        subtotal: 630000,
        taxRate: 0,
        taxAmount: 0,
        total: 630000
      }
    ],
    subtotal: 1590000,
    taxTotal: 0,
    totalAmount: 1590000,
    notes: 'Despacho semanal carnes refrigeradas con cadena de frío verificada',
    receivedBy: 'Mateo Gómez (Jefe de Compras)',
    createdAt: '2026-08-28T09:30:00Z',
    branchId: 'branch-med-01'
  },
  {
    id: 'fac-com-02',
    invoiceNumber: 'FAC-44120',
    supplierId: 'sup-6',
    supplierName: 'Suministros & Aseo Institucional SAS',
    supplierNit: '900.781.442-8',
    date: '2026-08-27',
    dueDate: '2026-09-27',
    paymentMethod: 'credito_proveedor',
    paymentStatus: 'pending',
    items: [
      {
        id: 'pi-item-3',
        supplyType: 'material_operativo',
        supplyId: 'ops-5',
        name: 'Desengrasante Alcalino Grado Alimentario (Galón 3.8L)',
        quantity: 6,
        unit: 'galon',
        unitCost: 42000,
        subtotal: 252000,
        taxRate: 0.19,
        taxAmount: 47880,
        total: 299880
      },
      {
        id: 'pi-item-4',
        supplyType: 'material_operativo',
        supplyId: 'ops-1',
        name: 'Bombillos LED Cálidos 12W (Salón / Terrazas)',
        quantity: 10,
        unit: 'unidad',
        unitCost: 14500,
        subtotal: 145000,
        taxRate: 0.19,
        taxAmount: 27550,
        total: 172550
      }
    ],
    subtotal: 397000,
    taxTotal: 75430,
    totalAmount: 472430,
    notes: 'Factura crédito 30 días. Aseo y mantenimiento preventivo',
    receivedBy: 'Mariana Ríos (Administradora)',
    createdAt: '2026-08-27T11:15:00Z',
    branchId: 'branch-med-01'
  }
];

export const INITIAL_MENU: MenuItem[] = [
  // Entradas
  {
    id: 'm1',
    code: 'ENT-01',
    name: 'Empanaditas Criollas con Ají de la Casa (x4)',
    category: 'entradas',
    price: 18000,
    taxRate: 0.08,
    cost: 5200,
    description: 'Empanadas crocantes de maíz rellenas de carne desmechada, papa criolla y hogao tradicional.',
    station: 'cocina_caliente',
    isAvailable: true,
    preparationMinutes: 8,
    recipeIngredients: [{ ingredientId: 'inv-1', quantity: 0.1, unit: 'kg' }]
  },
  {
    id: 'm2',
    code: 'ENT-02',
    name: 'Chicharrón Crocante al Barril & Guacamole',
    category: 'entradas',
    price: 28000,
    taxRate: 0.08,
    cost: 8400,
    description: 'Chicharrón de 12 horas al barril con piel ultra crujiente, servido con guacamole de aguacate Hass.',
    station: 'parrilla',
    isAvailable: true,
    preparationMinutes: 12,
    recipeIngredients: [
      { ingredientId: 'inv-2', quantity: 0.25, unit: 'kg' },
      { ingredientId: 'inv-7', quantity: 0.15, unit: 'kg' }
    ]
  },
  {
    id: 'm3',
    code: 'ENT-03',
    name: 'Arepitas de Choclo con Queso Paipa',
    category: 'entradas',
    price: 19000,
    taxRate: 0.08,
    cost: 4900,
    description: 'Arepas artesanales de maíz tierno asadas al carbón con abundante queso Paipa fundido.',
    station: 'cocina_caliente',
    isAvailable: true,
    preparationMinutes: 9,
    recipeIngredients: [{ ingredientId: 'inv-4', quantity: 0.12, unit: 'kg' }]
  },

  // Fuertes & Asados
  {
    id: 'm4',
    code: 'AS-01',
    name: 'Lomo al Trapo en Costra de Sal & Romero (350g)',
    category: 'asados',
    price: 64000,
    taxRate: 0.08,
    cost: 19800,
    description: 'Corte de lomo fino envuelto en lienzo de algodón con sal marina y hierbas, cocido directo a las brasas.',
    station: 'parrilla',
    isAvailable: true,
    preparationMinutes: 18,
    recipeIngredients: [{ ingredientId: 'inv-1', quantity: 0.35, unit: 'kg' }]
  },
  {
    id: 'm5',
    code: 'AS-02',
    name: 'Costillas San Luis BBQ de Guayaba Agria (500g)',
    category: 'asados',
    price: 56000,
    taxRate: 0.08,
    cost: 16200,
    description: 'Costillas glaseadas en reducción de guayaba agria de Santander, cocidas a fuego lento por 6 horas.',
    station: 'parrilla',
    isAvailable: true,
    preparationMinutes: 15,
    recipeIngredients: [{ ingredientId: 'inv-2', quantity: 0.5, unit: 'kg' }]
  },
  {
    id: 'm6',
    code: 'AS-03',
    name: 'Punta de Anca Madurada al Carbón (400g)',
    category: 'asados',
    price: 68000,
    taxRate: 0.08,
    cost: 21500,
    description: 'Corte con borde de grasa crocante, término a elección con papas rústicas y chimichurri artesanal.',
    station: 'parrilla',
    isAvailable: true,
    preparationMinutes: 20,
    recipeIngredients: [{ ingredientId: 'inv-3', quantity: 0.4, unit: 'kg' }]
  },
  {
    id: 'm7',
    code: 'FUE-01',
    name: 'Hamburguesa Aurora Trufada con Chicharrón',
    category: 'fuertes',
    price: 39000,
    taxRate: 0.08,
    cost: 12400,
    description: 'Blend de 200g res Angus, queso Paipa fundido, polvo de chicharrón crocante, mayonesa de trufa negra en pan brioche.',
    station: 'cocina_caliente',
    isAvailable: true,
    preparationMinutes: 14,
    recipeIngredients: [
      { ingredientId: 'inv-1', quantity: 0.15, unit: 'kg' },
      { ingredientId: 'inv-4', quantity: 0.05, unit: 'kg' }
    ]
  },
  {
    id: 'm8',
    code: 'FUE-02',
    name: 'Cazuela de Mariscos Pacífica',
    category: 'fuertes',
    price: 58000,
    taxRate: 0.08,
    cost: 18900,
    description: 'Mariscos frescos en leche de coco infusionada con hierbas de azotea, pimentón asado y patacón crocante.',
    station: 'cocina_caliente',
    isAvailable: true,
    preparationMinutes: 16,
    recipeIngredients: []
  },

  // Bebidas & Cócteles
  {
    id: 'm9',
    code: 'BEB-01',
    name: 'Limonada de Coco Cremosa',
    category: 'bebidas',
    price: 14000,
    taxRate: 0.08,
    cost: 3200,
    description: 'Extracto natural de coco fresco batido con zumo de limón Tahití y hierbabuena.',
    station: 'barra_bebidas',
    isAvailable: true,
    preparationMinutes: 4,
    recipeIngredients: []
  },
  {
    id: 'm10',
    code: 'BEB-02',
    name: 'Jugo Natural de Maracuyá en Agua/Leche',
    category: 'bebidas',
    price: 9500,
    taxRate: 0.08,
    cost: 2100,
    description: 'Pulpa 100% natural sin conservantes.',
    station: 'barra_bebidas',
    isAvailable: true,
    preparationMinutes: 3,
    recipeIngredients: []
  },
  {
    id: 'm11',
    code: 'COC-01',
    name: 'Cóctel Ron Medellín Pasión 8 Años',
    category: 'cocteles',
    price: 32000,
    taxRate: 0.08,
    cost: 8200,
    description: 'Ron Medellín 8 años, cordial de maracuyá asado, bitter de cacao colombiano y humo de roble.',
    station: 'barra_bebidas',
    isAvailable: true,
    preparationMinutes: 6,
    recipeIngredients: [{ ingredientId: 'inv-5', quantity: 0.06, unit: 'botella' }]
  },
  {
    id: 'm12',
    code: 'COC-02',
    name: 'Gin Tonic Botánico Hendrick\'s & Romero',
    category: 'cocteles',
    price: 42000,
    taxRate: 0.08,
    cost: 14500,
    description: 'Ginebra Hendrick\'s, tónica premium, pepino persa y ramita de romero flameado.',
    station: 'barra_bebidas',
    isAvailable: true,
    preparationMinutes: 5,
    recipeIngredients: [{ ingredientId: 'inv-6', quantity: 0.07, unit: 'botella' }]
  },

  // Postres
  {
    id: 'm13',
    code: 'POS-01',
    name: 'Volcán de Arequipe & Queso Paipa Caliente',
    category: 'postres',
    price: 21000,
    taxRate: 0.08,
    cost: 5800,
    description: 'Bizcocho tibio relleno de arequipe de leche de cabra, corazón fundido de queso Paipa y helado de vainilla.',
    station: 'postres',
    isAvailable: true,
    preparationMinutes: 10,
    recipeIngredients: [{ ingredientId: 'inv-4', quantity: 0.04, unit: 'kg' }]
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    documentType: 'CC',
    documentNumber: '1037649821',
    fullName: 'Andrés Felipe Morales Restrepo',
    phone: '314 559 8812',
    email: 'andres.morales@techcolombia.com',
    orderCount: 14,
    totalSpent: 1240000,
    defaultAddressId: 'addr-1-1',
    addresses: [
      { id: 'addr-1-1', alias: 'Casa Centro', address: 'Calle 6 # 3-132', neighborhood: 'Centro', city: 'Villeta', referenceNotes: 'Frente al Parque Principal. Casa blanca.' },
      { id: 'addr-1-2', alias: 'Sede San Cayetano', address: 'Carrera 4 # 8-45', neighborhood: 'Barrio San Cayetano', city: 'Villeta', referenceNotes: 'Cerca a la cancha múltiple' }
    ]
  },
  {
    id: 'cust-2',
    documentType: 'NIT',
    documentNumber: '900881920-3',
    fullName: 'INVERSIONES GÓMEZ & ASOCIADOS SAS',
    phone: '300 771 9922',
    email: 'facturacion@gomezcorp.com.co',
    orderCount: 8,
    totalSpent: 2850000,
    defaultAddressId: 'addr-2-1',
    addresses: [
      { id: 'addr-2-1', alias: 'Sede Principal Villeta', address: 'Calle 5 # 4-20', neighborhood: 'Centro', city: 'Villeta', referenceNotes: 'Piso 2, Edificio La Casona' },
      { id: 'addr-2-2', alias: 'Bodega San Cayetano', address: 'Carrera 6 # 9-12', neighborhood: 'Barrio San Cayetano', city: 'Villeta', referenceNotes: 'Portón Gris con franja azul' }
    ]
  },
  {
    id: 'cust-3',
    documentType: 'CC',
    documentNumber: '43990812',
    fullName: 'Carolina Echeverri Salazar',
    phone: '311 340 1289',
    email: 'caro.echeverri@gmail.com',
    orderCount: 5,
    totalSpent: 420000,
    defaultAddressId: 'addr-3-1',
    addresses: [
      { id: 'addr-3-1', alias: 'Casa Barrio San Cayetano', address: 'Calle 7 # 2-30', neighborhood: 'Barrio San Cayetano', city: 'Villeta', referenceNotes: 'Casa esquinera blanca' }
    ]
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  { id: 'drv-1', name: 'Juan David Osorio', phone: '312 884 1199', vehicleType: 'moto', vehiclePlate: 'KLD-48F', isAvailable: true, activeDeliveriesCount: 1, totalDeliveriesCompleted: 428, pendingCashToReconcile: 94000 },
  { id: 'drv-2', name: 'Carlos Mario Pineda', phone: '315 776 2200', vehicleType: 'moto', vehiclePlate: 'TRX-19E', isAvailable: true, activeDeliveriesCount: 0, totalDeliveriesCompleted: 312, pendingCashToReconcile: 0 },
  { id: 'drv-3', name: 'Sebastián Betancur', phone: '301 990 4455', vehicleType: 'bicicleta', vehiclePlate: 'ECO-04', isAvailable: false, activeDeliveriesCount: 2, totalDeliveriesCompleted: 185, pendingCashToReconcile: 56000 }
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  { id: 'exp-1', voucherNumber: 'EG-0824', category: 'materia_prima', description: 'Compra semanal lomo fino y cortes madurados', amount: 1450000, taxDeductible: true, paymentMethod: 'transferencia_bancolombia', paidTo: 'Carnes Premium Los Andes', paidAt: '2026-08-27', approvedBy: 'Isaias SuperAdmin', status: 'paid' },
  { id: 'exp-2', voucherNumber: 'EG-0825', category: 'servicios', description: 'Factura EPM Energía y Gas Natural', amount: 890000, taxDeductible: true, paymentMethod: 'transferencia_bancolombia', paidTo: 'Empresas Públicas de Medellín EPM', paidAt: '2026-08-26', approvedBy: 'Isaias SuperAdmin', status: 'paid' },
  { id: 'exp-3', voucherNumber: 'EG-0826', category: 'mantenimiento', description: 'Mantenimiento preventivo extractor y campana extractora', amount: 350000, taxDeductible: true, paymentMethod: 'efectivo', paidTo: 'TecniCocinas Industriales', paidAt: '2026-08-25', approvedBy: 'Isaias SuperAdmin', status: 'paid' },
  { id: 'exp-4', voucherNumber: 'EG-0827', category: 'nomina', description: 'Anticipo quincenal meseros y cocina', amount: 2800000, taxDeductible: true, paymentMethod: 'transferencia_bancolombia', paidTo: 'Nómina Operativa Aurora', paidAt: '2026-08-24', approvedBy: 'Isaias SuperAdmin', status: 'paid' },
  { id: 'exp-5', voucherNumber: 'EG-0828', category: 'marketing', description: 'Pauta digital Instagram & Campaña Gastronómica', amount: 450000, taxDeductible: true, paymentMethod: 'datafono', paidTo: 'Meta Ads Colombia', paidAt: '2026-08-22', approvedBy: 'Isaias SuperAdmin', status: 'paid' }
];

export const INITIAL_WAITER_SHIFTS: WaiterShift[] = [
  { id: 'ws-1', waiterId: 'w-1', waiterName: 'Mateo Gómez', shiftStart: '15:00', status: 'active', tablesServedCount: 12, totalSalesGenerated: 1420000, tipsCollected: 142000, cashCollected: 520000, creditCardSales: 680000, transferSales: 220000 },
  { id: 'ws-2', waiterId: 'w-2', waiterName: 'Valentina Ríos', shiftStart: '16:00', status: 'active', tablesServedCount: 9, totalSalesGenerated: 1120000, tipsCollected: 112000, cashCollected: 310000, creditCardSales: 540000, transferSales: 270000 },
  { id: 'ws-3', waiterId: 'w-3', waiterName: 'Santiago Vélez', shiftStart: '17:30', status: 'active', tablesServedCount: 6, totalSalesGenerated: 680000, tipsCollected: 68000, cashCollected: 190000, creditCardSales: 350000, transferSales: 140000 }
];

export const INITIAL_PARKED_ORDERS: PosOrder[] = [
  {
    id: 'ord-park-1',
    orderNumber: 'PED-441',
    orderType: 'dine_in',
    tableId: 't4',
    tableName: 'Mesa 04',
    waiterId: 'w-1',
    waiterName: 'Mateo Gómez',
    guestsCount: 4,
    customer: {
      documentType: 'NIT',
      documentNumber: '900881920-3',
      fullName: 'INVERSIONES GÓMEZ & ASOCIADOS SAS',
      email: 'facturacion@gomezcorp.com.co',
      phone: '300 771 9922'
    },
    items: [
      { id: 'oi-1', menuItemId: 'm4', name: 'Lomo al Trapo en Costra de Sal & Romero', unitPrice: 64000, quantity: 2, taxRate: 0.08, station: 'parrilla', status: 'cooking', notes: 'Término Medio 1/2', addedAt: '18:52' },
      { id: 'oi-2', menuItemId: 'm6', name: 'Punta de Anca Madurada al Carbón', unitPrice: 68000, quantity: 1, taxRate: 0.08, station: 'parrilla', status: 'cooking', notes: 'Término 3/4', addedAt: '18:52' },
      { id: 'oi-3', menuItemId: 'm11', name: 'Cóctel Ron Medellín Pasión 8 Años', unitPrice: 32000, quantity: 3, taxRate: 0.08, station: 'barra_bebidas', status: 'ready', addedAt: '19:10' },
      { id: 'oi-4', menuItemId: 'm13', name: 'Volcán de Arequipe & Queso Paipa', unitPrice: 21000, quantity: 2, taxRate: 0.08, station: 'postres', status: 'pending', addedAt: '19:45' }
    ],
    subtotal: 316666,
    taxImpoconsumo: 25334,
    taxIva: 0,
    tipAmount: 34200,
    discountAmount: 0,
    total: 376200,
    status: 'parked',
    isParked: true,
    parkedReason: 'Esperando aprobación DIAN para Factura Electrónica con NIT Corporativo',
    requiresElectronicInvoice: true,
    dianDocumentType: '01',
    createdAt: new Date(Date.now() - 11 * 60000).toISOString()
  },
  {
    id: 'ord-park-2',
    orderNumber: 'DOM-702',
    orderType: 'delivery',
    guestsCount: 2,
    customer: {
      documentType: 'NIT',
      documentNumber: '901442110-8',
      fullName: 'GRUPO CONSULTOR ANDINO SAS',
      email: 'pagos@grupoandino.co',
      phone: '315 889 0011'
    },
    items: [
      { id: 'oi-5', menuItemId: 'm7', name: 'Hamburguesa Aurora Trufada', unitPrice: 39000, quantity: 4, taxRate: 0.08, station: 'cocina_caliente', status: 'cooking', notes: 'Papas rústicas aparte', addedAt: '19:30' },
      { id: 'oi-6', menuItemId: 'm9', name: 'Limonada de Coco Cremosa', unitPrice: 14000, quantity: 4, taxRate: 0.08, station: 'barra_bebidas', status: 'ready', addedAt: '19:30' }
    ],
    subtotal: 196296,
    taxImpoconsumo: 15704,
    taxIva: 0,
    tipAmount: 0,
    discountAmount: 0,
    total: 212000,
    status: 'parked',
    isParked: true,
    parkedReason: 'Bifurcación Domicilio: Factura Electrónica requerida por cliente corporativo',
    requiresElectronicInvoice: true,
    dianDocumentType: '01',
    createdAt: new Date(Date.now() - 6 * 60000).toISOString()
  }
];

export const INITIAL_COMPLETED_ORDERS: PosOrder[] = [
  {
    id: 'ord-comp-1',
    orderNumber: 'POS-1044',
    orderType: 'dine_in',
    tableId: 't1',
    tableName: 'Mesa 01',
    waiterId: 'w-1',
    waiterName: 'Mateo Gómez',
    guestsCount: 2,
    customer: {
      documentType: 'NIT',
      documentNumber: '900.881.920-3',
      fullName: 'INVERSIONES GASTRO ANDES SAS',
      email: 'facturas@gastroandes.com',
      phone: '300 771 9922'
    },
    items: [
      { id: 'item-c1', menuItemId: 'm4', name: 'Lomo al Trapo en Costra de Sal & Romero', unitPrice: 64000, quantity: 2, taxRate: 0.08, station: 'parrilla', status: 'served', notes: 'Término Medio 1/2', addedAt: '13:10' },
      { id: 'item-c2', menuItemId: 'm9', name: 'Limonada de Coco Cremosa', unitPrice: 14000, quantity: 2, taxRate: 0.08, station: 'barra_bebidas', status: 'served', addedAt: '13:10' },
      { id: 'item-c3', menuItemId: 'm13', name: 'Volcán de Arequipe & Queso Paipa', unitPrice: 21000, quantity: 1, taxRate: 0.08, station: 'postres', status: 'served', addedAt: '13:40' }
    ],
    subtotal: 163889,
    taxImpoconsumo: 13111,
    taxIva: 0,
    tipAmount: 17700,
    discountAmount: 0,
    total: 194700,
    status: 'completed',
    isParked: false,
    paymentMethod: 'datafono',
    amountPaid: 194700,
    changeDue: 0,
    requiresElectronicInvoice: true,
    dianDocumentType: '01',
    dianInvoiceNumber: 'FE-01044',
    dianCufe: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    dianQrCode: 'https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    dianStatus: 'approved_by_dian',
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    completedAt: new Date(Date.now() - 3.5 * 3600000).toISOString()
  },
  {
    id: 'ord-comp-2',
    orderNumber: 'POS-1043',
    orderType: 'dine_in',
    tableId: 't3',
    tableName: 'Mesa 03',
    waiterId: 'w-1',
    waiterName: 'Mateo Gómez',
    guestsCount: 4,
    customer: {
      documentType: 'CC',
      documentNumber: '1020485992',
      fullName: 'Carlos Alberto Restrepo',
      email: 'carlos.restrepo@gmail.com',
      phone: '315 448 9922'
    },
    items: [
      { id: 'item-c4', menuItemId: 'm6', name: 'Punta de Anca Madurada al Carbón', unitPrice: 68000, quantity: 2, taxRate: 0.08, station: 'parrilla', status: 'served', notes: 'Término 3/4', addedAt: '13:30' },
      { id: 'item-c5', menuItemId: 'm7', name: 'Hamburguesa Aurora Trufada', unitPrice: 39000, quantity: 2, taxRate: 0.08, station: 'cocina_caliente', status: 'served', addedAt: '13:30' },
      { id: 'item-c6', menuItemId: 'm11', name: 'Cóctel Ron Medellín Pasión 8 Años', unitPrice: 32000, quantity: 4, taxRate: 0.08, station: 'barra_bebidas', status: 'served', addedAt: '13:35' }
    ],
    subtotal: 316667,
    taxImpoconsumo: 25333,
    taxIva: 0,
    tipAmount: 34200,
    discountAmount: 0,
    total: 376200,
    status: 'completed',
    isParked: false,
    paymentMethod: 'efectivo',
    amountPaid: 400000,
    changeDue: 23800,
    requiresElectronicInvoice: false,
    dianDocumentType: 'POS01',
    dianInvoiceNumber: 'POS-1043',
    dianStatus: 'approved_by_dian',
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    completedAt: new Date(Date.now() - 2.5 * 3600000).toISOString()
  },
  {
    id: 'ord-comp-3',
    orderNumber: 'POS-1042',
    orderType: 'takeout',
    tableName: 'Barra / Rápida',
    waiterId: 'w-2',
    waiterName: 'Valentina Ríos',
    guestsCount: 1,
    customer: {
      documentType: 'CC',
      documentNumber: '1037612984',
      fullName: 'Daniela Salazar',
      email: 'daniela.salazar@outlook.com',
      phone: '301 884 1120'
    },
    items: [
      { id: 'item-c7', menuItemId: 'm1', name: 'Empanadas de Lomo en Masa de Maíz Capio (x4)', unitPrice: 22000, quantity: 2, taxRate: 0.08, station: 'cocina_caliente', status: 'served', addedAt: '14:15' },
      { id: 'item-c8', menuItemId: 'm10', name: 'Cerveza Artesanal IPA Monserrate', unitPrice: 16000, quantity: 2, taxRate: 0.08, station: 'barra_bebidas', status: 'served', addedAt: '14:15' }
    ],
    subtotal: 70370,
    taxImpoconsumo: 5630,
    taxIva: 0,
    tipAmount: 7600,
    discountAmount: 0,
    total: 83600,
    status: 'completed',
    isParked: false,
    paymentMethod: 'transferencia_bancolombia',
    amountPaid: 83600,
    changeDue: 0,
    requiresElectronicInvoice: false,
    dianDocumentType: 'POS01',
    dianInvoiceNumber: 'POS-1042',
    dianStatus: 'approved_by_dian',
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    completedAt: new Date(Date.now() - 1.8 * 3600000).toISOString()
  },
  {
    id: 'ord-comp-4',
    orderNumber: 'DOM-701',
    orderType: 'delivery',
    tableName: 'Domicilio #DOM-701',
    waiterId: 'w-2',
    waiterName: 'Call Center',
    guestsCount: 2,
    customer: {
      documentType: 'CC',
      documentNumber: '43920112',
      fullName: 'Mariana Duque Gómez',
      email: 'mariana.duque@hotmail.com',
      phone: '312 994 3310'
    },
    items: [
      { id: 'item-c9', menuItemId: 'm7', name: 'Hamburguesa Aurora Trufada', unitPrice: 39000, quantity: 2, taxRate: 0.08, station: 'cocina_caliente', status: 'served', notes: 'Sin cebolla', addedAt: '14:40' },
      { id: 'item-c10', menuItemId: 'm9', name: 'Limonada de Coco Cremosa', unitPrice: 14000, quantity: 2, taxRate: 0.08, station: 'barra_bebidas', status: 'served', addedAt: '14:40' }
    ],
    subtotal: 98148,
    taxImpoconsumo: 7852,
    taxIva: 0,
    tipAmount: 0,
    discountAmount: 0,
    total: 106000,
    status: 'completed',
    isParked: false,
    paymentMethod: 'nequi',
    amountPaid: 106000,
    changeDue: 0,
    requiresElectronicInvoice: false,
    dianDocumentType: 'POS01',
    dianInvoiceNumber: 'POS-1041',
    dianStatus: 'approved_by_dian',
    createdAt: new Date(Date.now() - 1.5 * 3600000).toISOString(),
    completedAt: new Date(Date.now() - 1.2 * 3600000).toISOString()
  },
  {
    id: 'ord-comp-5',
    orderNumber: 'POS-1040',
    orderType: 'dine_in',
    tableId: 't6',
    tableName: 'Mesa 06 (VIP)',
    waiterId: 'w-1',
    waiterName: 'Mateo Gómez',
    guestsCount: 6,
    customer: {
      documentType: 'NIT',
      documentNumber: '901.442.110-8',
      fullName: 'ESTRATEGIA DIGITAL COLOMBIA SAS',
      email: 'contabilidad@estrategiadigital.co',
      phone: '318 440 2299'
    },
    items: [
      { id: 'item-c11', menuItemId: 'm5', name: 'Tomahawk Steak Prime (1.200g)', unitPrice: 185000, quantity: 2, taxRate: 0.08, station: 'parrilla', status: 'served', notes: 'Término 1/2 sellado al romero', addedAt: '15:10' },
      { id: 'item-c12', menuItemId: 'm3', name: 'Chicharrón Crujiente en Reducción de Panela', unitPrice: 34000, quantity: 2, taxRate: 0.08, station: 'cocina_caliente', status: 'served', addedAt: '15:10' },
      { id: 'item-c13', menuItemId: 'm12', name: 'Gin Tonic Botánico Selva Andina', unitPrice: 38000, quantity: 4, taxRate: 0.08, station: 'barra_bebidas', status: 'served', addedAt: '15:15' },
      { id: 'item-c14', menuItemId: 'm14', name: 'Milhoja de Caramelo Salado & Guanábana', unitPrice: 19000, quantity: 3, taxRate: 0.08, station: 'postres', status: 'served', addedAt: '15:50' }
    ],
    subtotal: 691667,
    taxImpoconsumo: 55333,
    taxIva: 0,
    tipAmount: 74700,
    discountAmount: 0,
    total: 821700,
    status: 'completed',
    isParked: false,
    paymentMethod: 'datafono',
    amountPaid: 821700,
    changeDue: 0,
    requiresElectronicInvoice: true,
    dianDocumentType: '01',
    dianInvoiceNumber: 'FE-01040',
    dianCufe: '4a8b792e3c4d5f6a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a',
    dianQrCode: 'https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=4a8b792e3c4d5f6a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a',
    dianStatus: 'approved_by_dian',
    createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    completedAt: new Date(Date.now() - 0.5 * 3600000).toISOString()
  },
  {
    id: 'ord-comp-6',
    orderNumber: 'POS-1039',
    orderType: 'dine_in',
    tableId: 't2',
    tableName: 'Mesa 02',
    waiterId: 'w-1',
    waiterName: 'Mateo Gómez',
    guestsCount: 2,
    customer: {
      documentType: 'CC',
      documentNumber: '71889201',
      fullName: 'Santiago Henao',
      email: 'santiago.henao@epm.com.co',
      phone: '316 771 0022'
    },
    items: [
      { id: 'item-c15', menuItemId: 'm8', name: 'Salmón del Pacífico en Costra de Almendras', unitPrice: 56000, quantity: 2, taxRate: 0.08, station: 'cocina_caliente', status: 'served', addedAt: '16:00' },
      { id: 'item-c16', menuItemId: 'm9', name: 'Limonada de Coco Cremosa', unitPrice: 14000, quantity: 2, taxRate: 0.08, station: 'barra_bebidas', status: 'served', addedAt: '16:00' }
    ],
    subtotal: 129630,
    taxImpoconsumo: 10370,
    taxIva: 0,
    tipAmount: 14000,
    discountAmount: 0,
    total: 154000,
    status: 'completed',
    isParked: false,
    paymentMethod: 'efectivo',
    amountPaid: 160000,
    changeDue: 6000,
    requiresElectronicInvoice: false,
    dianDocumentType: 'POS01',
    dianInvoiceNumber: 'POS-1039',
    dianStatus: 'approved_by_dian',
    createdAt: new Date(Date.now() - 0.4 * 3600000).toISOString(),
    completedAt: new Date(Date.now() - 0.2 * 3600000).toISOString()
  }
];

export const INITIAL_Z_REPORTS: ZReportClose[] = [
  {
    id: 'z-prev-1',
    consecutiveNumber: 'Z-20260827-01',
    branchId: 'branch-med-01',
    date: '27/08/2026',
    openedAt: '08:00:00',
    closedAt: '23:45:10',
    cashierName: 'Valentina Ríos (Cajera Principal)',
    initialCashFloat: 200000,
    grossSales: 3420000,
    discountsTotal: 0,
    netSales: 3109091,
    taxImpoconsumo8: 248727,
    taxIva19: 0,
    exemptSales: 0,
    voluntaryTips: 310909,
    cashSales: 1250000,
    cardSales: 1560000,
    transferSales: 610000,
    deliveryPlatformSales: 450000,
    initialInvoiceNumber: 'POS-1010',
    finalInvoiceNumber: 'POS-1038',
    totalInvoicesIssued: 29,
    electronicInvoicesCount: 8,
    posDocumentsCount: 21,
    cancelledInvoicesCount: 0,
    expectedCashInDrawer: 1450000,
    actualCashInDrawer: 1450000,
    cashDifference: 0,
    isBalanced: true,
    notes: 'Cierre fiscal sin descuadres. DIAN sincronizado 100%.'
  }
];

export const INITIAL_DELIVERIES: DeliveryOrder[] = [
  {
    id: 'del-1',
    orderNumber: 'DOM-891',
    customerId: 'cust-1',
    customerName: 'Andrés Felipe Morales',
    customerPhone: '314 559 8812',
    deliveryAddress: {
      id: 'addr-1-1',
      alias: 'Casa Centro',
      address: 'Calle 6 # 3-132',
      neighborhood: 'Centro',
      city: 'Villeta',
      referenceNotes: 'Frente al Parque Principal. Casa blanca.'
    },
    items: [
      { id: 'doi-1', menuItemId: 'm5', name: 'Costillas San Luis BBQ de Guayaba', unitPrice: 56000, quantity: 1, taxRate: 0.08, station: 'parrilla', status: 'ready', addedAt: '20:10' },
      { id: 'doi-2', menuItemId: 'm1', name: 'Empanaditas Criollas con Ají (x4)', unitPrice: 18000, quantity: 1, taxRate: 0.08, station: 'cocina_caliente', status: 'ready', addedAt: '20:10' },
      { id: 'doi-3', menuItemId: 'm9', name: 'Limonada de Coco Cremosa', unitPrice: 14000, quantity: 2, taxRate: 0.08, station: 'barra_bebidas', status: 'ready', addedAt: '20:10' }
    ],
    subtotal: 94444,
    taxAmount: 7556,
    deliveryFee: 6000,
    tipAmount: 5000,
    total: 113000,
    paymentMethod: 'transferencia_bancolombia',
    paymentStatus: 'collected',
    bifurcation: 'local_receipt', // Direct ESC/POS thermal print
    status: 'in_transit',
    driverId: 'drv-1',
    driverName: 'Juan David Osorio',
    createdAt: new Date(Date.now() - 35 * 60000).toISOString(),
    dispatchedAt: new Date(Date.now() - 15 * 60000).toISOString(),
    estimatedDeliveryTime: '20:50'
  },
  {
    id: 'del-2',
    orderNumber: 'DOM-892',
    customerId: 'cust-3',
    customerName: 'Carolina Echeverri',
    customerPhone: '311 340 1289',
    deliveryAddress: {
      id: 'addr-3-1',
      alias: 'Casa Barrio San Cayetano',
      address: 'Calle 7 # 2-30',
      neighborhood: 'Barrio San Cayetano',
      city: 'Villeta',
      referenceNotes: 'Casa esquinera blanca'
    },
    items: [
      { id: 'doi-4', menuItemId: 'm7', name: 'Hamburguesa Aurora Trufada', unitPrice: 39000, quantity: 2, taxRate: 0.08, station: 'cocina_caliente', status: 'cooking', addedAt: '20:35' },
      { id: 'doi-5', menuItemId: 'm9', name: 'Limonada de Coco Cremosa', unitPrice: 14000, quantity: 2, taxRate: 0.08, station: 'barra_bebidas', status: 'ready', addedAt: '20:35' }
    ],
    subtotal: 98148,
    taxAmount: 7852,
    deliveryFee: 7000,
    tipAmount: 5000,
    total: 118000,
    paymentMethod: 'efectivo',
    paymentStatus: 'pending',
    bifurcation: 'local_receipt',
    status: 'in_kitchen',
    driverId: 'drv-3',
    driverName: 'Sebastián Betancur',
    createdAt: new Date(Date.now() - 4 * 60000).toISOString(),
    estimatedDeliveryTime: '21:15'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'Isaías (Admin Plataforma)',
    username: 'isaias',
    email: 'isaias@auroragastro.co',
    role: 'superadmin',
    roleLabel: 'Super Administrador / Propietario',
    pin: '8942',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 314 892 4410',
    badgeCode: 'AUR-001',
    twoFactorEnabled: true,
    twoFactorMethod: 'totp',
    status: 'active',
    allowedIps: ['192.168.1.100', '190.27.112.54'],
    permissions: [
      'pos',
      'reports_z',
      'expenses',
      'inventory',
      'finance',
      'waiter_orders',
      'kds',
      'deliveries',
      'drivers',
      'waiter_shifts',
      'ai_copilot',
      'superadmin',
      'admin_settings'
    ]
  },
  {
    id: 'usr-admin-1',
    name: 'Mariana Valencia',
    username: 'admin',
    email: 'mariana.gerencia@auroragastro.co',
    role: 'admin',
    roleLabel: 'Administradora de Sede & Control',
    pin: '4321',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 311 982 7701',
    badgeCode: 'AUR-000',
    twoFactorEnabled: true,
    twoFactorMethod: 'totp',
    status: 'active',
    allowedIps: ['192.168.1.100', '192.168.1.101'],
    permissions: [
      'pos',
      'reports_z',
      'expenses',
      'inventory',
      'finance',
      'waiter_orders',
      'kds',
      'deliveries',
      'drivers',
      'waiter_shifts',
      'ai_copilot',
      'admin_settings'
    ]
  },
  {
    id: 'usr-2',
    name: 'Valentina Ríos',
    username: 'caja',
    email: 'caja.principal@auroragastro.co',
    role: 'cajero',
    roleLabel: 'Cajera Principal & DIAN POS',
    pin: '2468',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 301 445 8921',
    badgeCode: 'AUR-002',
    twoFactorEnabled: false,
    status: 'active',
    permissions: ['pos', 'reports_z', 'expenses', 'finance', 'waiter_orders', 'ai_copilot']
  },
  {
    id: 'usr-3',
    name: 'Mateo Gómez',
    username: 'mesero',
    email: 'mateo.gomez@auroragastro.co',
    role: 'mesero',
    roleLabel: 'Capitán de Salón & Comandas',
    pin: '1122',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 320 891 2234',
    badgeCode: 'AUR-003',
    twoFactorEnabled: false,
    status: 'active',
    permissions: ['waiter_orders', 'waiter_shifts', 'pos']
  },
  {
    id: 'usr-4',
    name: 'Carlos Mendoza ("El Paisa")',
    username: 'chef',
    email: 'cocina@auroragastro.co',
    role: 'cocinero',
    roleLabel: 'Chef Ejecutivo & KDS Cocina',
    pin: '9988',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 318 667 9901',
    badgeCode: 'AUR-004',
    twoFactorEnabled: false,
    status: 'active',
    permissions: ['kds', 'inventory']
  },
  {
    id: 'usr-5',
    name: 'Julián Castro',
    username: 'delivery',
    email: 'domicilios@auroragastro.co',
    role: 'repartidor',
    roleLabel: 'Coordinador de Domicilios',
    pin: '5544',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 312 334 5511',
    badgeCode: 'AUR-005',
    twoFactorEnabled: false,
    status: 'active',
    permissions: ['deliveries', 'drivers']
  },
  {
    id: 'usr-6',
    name: 'Dra. Claudia Morales',
    username: 'contador',
    email: 'auditoria.fiscal@auroragastro.co',
    role: 'contador',
    roleLabel: 'Contadora Pública, Auditora Fiscal & Control de Inventarios',
    pin: '7788',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    branchId: 'branch-med-01',
    phone: '+57 304 556 1289',
    badgeCode: 'AUR-006',
    twoFactorEnabled: false,
    status: 'active',
    permissions: ['reports_z', 'finance', 'expenses', 'inventory', 'ai_copilot']
  }
];

export const INITIAL_SECURITY_CONFIG: SecurityPolicyConfig = {
  whitelistEnabled: true,
  whitelistMode: 'strict_block',
  currentWifiSsid: 'Aurora_GastroLab_Corp_5G',
  currentPublicIp: '181.129.45.21',
  require2FaForAdmins: true,
  adminSessionTimeoutMinutes: 30,
  whitelistRules: [
    {
      id: 'wl-1',
      type: 'wifi_ssid',
      label: 'Wi-Fi Salón & Barra Principal',
      value: 'Aurora_GastroLab_Corp_5G',
      description: 'Red Wi-Fi WPA3 corporativa con VLAN aislada para comandas',
      isActive: true,
      addedAt: '2026-01-10'
    },
    {
      id: 'wl-2',
      type: 'wifi_ssid',
      label: 'Wi-Fi Cocina & Producción KDS',
      value: 'Aurora_Kitchen_KDS_Mesh',
      description: 'Red Wi-Fi 5GHz de baja latencia exclusiva para pantallas KDS',
      isActive: true,
      addedAt: '2026-01-10'
    },
    {
      id: 'wl-3',
      type: 'ip_address',
      label: 'Subred Local Restaurante (DHCP)',
      value: '192.168.1.0/24',
      description: 'Rango de direcciones IP locales autorizadas para el punto de venta',
      isActive: true,
      addedAt: '2026-01-15'
    },
    {
      id: 'wl-4',
      type: 'ip_address',
      label: 'IP Estática Despacho Contable',
      value: '190.27.112.54',
      description: 'IP pública fija autorizada para el contador y revisor fiscal',
      isActive: true,
      addedAt: '2026-02-01'
    },
    {
      id: 'wl-5',
      type: 'device_id',
      label: 'Terminal Táctil Sunmi T2 (Caja)',
      value: 'SUNMI-T2-COL-MED-01',
      description: 'Hardware POS fijo con gaveta electrónica integrada',
      isActive: true,
      addedAt: '2026-01-12'
    },
    {
      id: 'wl-6',
      type: 'device_id',
      label: 'iPad Pro M2 Barra (Barman)',
      value: 'APPLE-IPAD-BAR-09A',
      description: 'Dispositivo móvil autorizado para Barman y coctelería',
      isActive: true,
      addedAt: '2026-02-14'
    }
  ]
};

export const INITIAL_EMAIL_REPORTS_CONFIG: EmailReportsConfig = {
  recipients: [
    {
      id: 'rec-1',
      name: 'Carlos Duque (Dueño / Gerente General)',
      email: 'gerencia@auroragastro.co',
      role: 'owner',
      isActive: true,
      receiveDailyZ: true,
      receiveCashAudits: true,
      receiveWeeklyReport: true,
      receiveMonthlyTax: true,
      receiveLowStockAlert: true,
      receiveCancellationAlert: true
    },
    {
      id: 'rec-2',
      name: 'Dra. Claudia Meza (Contadora & Revisoría)',
      email: 'contador.fiscal@grupogastronomico.co',
      role: 'accountant',
      isActive: true,
      receiveDailyZ: true,
      receiveCashAudits: true,
      receiveWeeklyReport: false,
      receiveMonthlyTax: true,
      receiveLowStockAlert: false,
      receiveCancellationAlert: true
    },
    {
      id: 'rec-3',
      name: 'Mariana Valencia (Administradora de Turno)',
      email: 'mariana.gerencia@auroragastro.co',
      role: 'manager',
      isActive: true,
      receiveDailyZ: true,
      receiveCashAudits: true,
      receiveWeeklyReport: true,
      receiveMonthlyTax: false,
      receiveLowStockAlert: true,
      receiveCancellationAlert: true
    }
  ],
  schedule: {
    sendDailyZReport: true,
    sendCashDrawerAudits: true,
    sendWeeklySummary: true,
    weeklyDay: 'lunes',
    sendMonthlyTaxReport: true
  },
  alerts: {
    notifyLowStock: true,
    notifyOrderCancellations: true,
    minOrderCancellationAmountAlert: 30000,
    notifyDiscountSurges: true
  },
  smtpServer: {
    provider: 'Aurora Enterprise SMTP Relay (SendGrid / AWS SES)',
    senderEmail: 'notificaciones-fiscales@auroragastro.co',
    status: 'connected',
    lastTestedAt: '2026-09-02 10:14:00'
  }
};

