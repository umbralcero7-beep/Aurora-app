/**
 * AURORA OS - Types & Domain Models
 * Multi-tenant Gastronomic SaaS ERP/CRM & DIAN Fiscal Core
 */

export type ModuleType =
  | 'pos'
  | 'reports_z'
  | 'expenses'
  | 'inventory'
  | 'finance'
  | 'waiter_orders'
  | 'kds'
  | 'deliveries'
  | 'drivers'
  | 'waiter_shifts'
  | 'ai_copilot'
  | 'superadmin';

export type UserRole =
  | 'superadmin'
  | 'admin'
  | 'cajero'
  | 'mesero'
  | 'cocinero'
  | 'repartidor';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  pin: string;
  avatar: string;
  branchId: string;
  permissions: ModuleType[];
  phone?: string;
  badgeCode?: string;
}

export type TableStatus = 'available' | 'occupied' | 'billing' | 'reserved';

export interface RestaurantTable {
  id: string;
  number: number;
  name: string;
  zone: 'salon_principal' | 'terraza' | 'vip_lounge' | 'barra';
  capacity: number;
  status: TableStatus;
  currentOrderId?: string;
  waiterName?: string;
  openedAt?: string;
  totalAmount?: number;
  guestsCount?: number;
}

export interface MenuItemModifier {
  id: string;
  name: string;
  priceDelta: number;
}

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  category: 'entradas' | 'fuertes' | 'asados' | 'bebidas' | 'cocteles' | 'postres';
  price: number;
  taxRate: number; // 0.08 (Impoconsumo) or 0.19 (IVA) or 0.00
  cost: number;
  description: string;
  station: 'cocina_caliente' | 'parrilla' | 'barra_bebidas' | 'postres';
  image?: string;
  isAvailable: boolean;
  preparationMinutes: number;
  recipeIngredients: { ingredientId: string; quantity: number; unit: string }[];
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  taxRate: number;
  notes?: string;
  station: 'cocina_caliente' | 'parrilla' | 'barra_bebidas' | 'postres';
  status: 'pending' | 'cooking' | 'ready' | 'served' | 'cancelled';
  addedAt: string;
}

export type OrderType = 'dine_in' | 'takeout' | 'delivery';
export type OrderStatus = 'open' | 'parked' | 'ready_to_bill' | 'completed' | 'cancelled';
export type PaymentMethod = 'efectivo' | 'datafono' | 'transferencia_bancolombia' | 'nequi' | 'daviplata' | 'mixto';

export interface CustomerAddress {
  id: string;
  alias: string; // e.g. "Casa", "Oficina", "Apto 402"
  address: string;
  neighborhood: string;
  city: string;
  referenceNotes?: string;
}

export interface Customer {
  id: string;
  documentType: 'CC' | 'NIT' | 'CE' | 'Pasaporte';
  documentNumber: string;
  fullName: string;
  phone: string;
  email: string;
  addresses: CustomerAddress[];
  defaultAddressId?: string;
  orderCount: number;
  totalSpent: number;
}

export type DeliveryBifurcationType = 'electronic_invoice' | 'local_receipt';

export interface DeliveryOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: CustomerAddress;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  tipAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'collected';
  bifurcation: DeliveryBifurcationType;
  status: 'received' | 'in_kitchen' | 'ready_for_pickup' | 'in_transit' | 'delivered' | 'cancelled';
  driverId?: string;
  driverName?: string;
  createdAt: string;
  estimatedDeliveryTime?: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  dianInvoiceNumber?: string;
  dianCufe?: string;
}

export interface PosOrder {
  id: string;
  orderNumber: string;
  orderType: OrderType;
  tableId?: string;
  tableName?: string;
  waiterId?: string;
  waiterName?: string;
  guestsCount?: number;
  customer?: {
    documentType: string;
    documentNumber: string;
    fullName: string;
    email: string;
    phone: string;
  };
  items: OrderItem[];
  subtotal: number;
  taxImpoconsumo: number;
  taxIva: number;
  tipAmount: number;
  discountAmount: number;
  total: number;
  status: OrderStatus;
  isParked: boolean;
  parkedReason?: string;
  paymentMethod?: PaymentMethod;
  amountPaid?: number;
  changeDue?: number;
  requiresElectronicInvoice: boolean;
  dianDocumentType?: '01' | 'POS01'; // Factura Electrónica 01 vs Documento Equivalente POS01
  dianInvoiceNumber?: string;
  dianCufe?: string;
  dianQrCode?: string;
  dianStatus?: 'draft' | 'signed' | 'sent_to_dian' | 'approved_by_dian' | 'contingency';
  createdAt: string;
  completedAt?: string;
}

export interface DianResolution {
  prefix: string;
  fromNumber: number;
  toNumber: number;
  currentNumber: number;
  resolutionNumber: string;
  resolutionDate: string;
  validUntil: string;
  technicalKey: string;
  softwareId: string;
  softwarePin: string;
  environment: 'habilitacion' | 'produccion';
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: 'carnes' | 'verduras' | 'lacteos' | 'licores_bebidas' | 'secos_abarrotes' | 'empaques';
  currentStock: number;
  minimumStock: number;
  unit: 'kg' | 'g' | 'lt' | 'ml' | 'unidad' | 'botella';
  unitCost: number;
  supplierId: string;
  supplierName: string;
  lastRestockedAt: string;
}

export interface OperationalSupply {
  id: string;
  code: string;
  name: string;
  category: 'aseo_limpieza' | 'papeleria_pos' | 'mantenimiento_iluminacion' | 'menaje_operativo' | 'seguridad_epp';
  currentStock: number;
  minimumStock: number;
  unit: 'unidad' | 'paquete' | 'rollo' | 'caja' | 'galon' | 'litro';
  unitCost: number;
  supplierId: string;
  supplierName: string;
  location: string;
  lastRestockedAt: string;
}

export interface PurchaseInvoiceItem {
  id: string;
  supplyType: 'insumo_cocina' | 'material_operativo';
  supplyId: string;
  name: string;
  quantity: number;
  unit: string;
  unitCost: number;
  subtotal: number;
  taxRate: number; // 0.19 or 0
  taxAmount: number;
  total: number;
}

export interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  supplierNit: string;
  date: string;
  dueDate?: string;
  paymentMethod: PaymentMethod | 'credito_proveedor';
  paymentStatus: 'paid' | 'pending';
  items: PurchaseInvoiceItem[];
  subtotal: number;
  taxTotal: number;
  totalAmount: number;
  notes?: string;
  receivedBy: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  nit: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  paymentTermsDays: number;
  leadTimeDays: number;
  category?: string;
  deliveryDays?: string[];
  paymentTerms?: string;
  address?: string;
  city?: string;
}

export interface ExpenseRecord {
  id: string;
  voucherNumber: string;
  category: 'materia_prima' | 'compras_insumos' | 'nomina' | 'servicios' | 'mantenimiento' | 'arriendo' | 'impuestos_dian' | 'marketing';
  description: string;
  amount: number;
  taxDeductible: boolean;
  paymentMethod: PaymentMethod;
  paidTo: string;
  paidAt: string;
  approvedBy: string;
  status: 'paid' | 'pending_approval';
}

export interface ZReportClose {
  id: string;
  consecutiveNumber: string;
  branchId: string;
  date: string;
  openedAt: string;
  closedAt: string;
  cashierName: string;
  initialCashFloat: number;
  // Totals
  grossSales: number;
  discountsTotal: number;
  netSales: number;
  // Taxes
  taxImpoconsumo8: number;
  taxIva19: number;
  exemptSales: number;
  // Tips
  voluntaryTips: number;
  // Payment Breakdown
  cashSales: number;
  cardSales: number;
  transferSales: number;
  deliveryPlatformSales: number;
  // DIAN Audit Trail
  initialInvoiceNumber: string;
  finalInvoiceNumber: string;
  totalInvoicesIssued: number;
  electronicInvoicesCount: number;
  posDocumentsCount: number;
  cancelledInvoicesCount: number;
  // Cash Drawer Audit
  expectedCashInDrawer: number;
  actualCashInDrawer: number;
  cashDifference: number; // positive = surplus, negative = deficit
  isBalanced: boolean;
  notes?: string;
}

export interface WaiterShift {
  id: string;
  waiterId: string;
  waiterName: string;
  shiftStart: string;
  shiftEnd?: string;
  status: 'active' | 'closed';
  tablesServedCount: number;
  totalSalesGenerated: number;
  tipsCollected: number;
  cashCollected: number;
  creditCardSales: number;
  transferSales: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleType: 'moto' | 'bicicleta' | 'carro';
  vehiclePlate: string;
  isAvailable: boolean;
  activeDeliveriesCount: number;
  totalDeliveriesCompleted: number;
  pendingCashToReconcile: number;
}

export interface BranchConfig {
  id: string;
  tenantId: string;
  name: string;
  nit: string;
  dv: string;
  commercialName: string;
  address: string;
  city: string;
  phone: string;
  printerPaperWidth: '58mm' | '80mm';
  printerIpAddress?: string;
  autoKickCashDrawer: boolean;
  autoCutPaper: boolean;
  dianResolution: DianResolution;
  activeModules: ModuleType[];
}

export interface TenantConfig {
  id: string;
  companyName: string;
  nit: string;
  contactEmail: string;
  plan: 'starter' | 'pro_gastronomic' | 'enterprise_multi_chain';
  licenseStatus: 'active' | 'trial' | 'suspended';
  expiresAt: string;
  branches: BranchConfig[];
}

export interface DianXmlLog {
  id: string;
  invoiceNumber: string;
  documentType: '01' | 'POS01';
  cufeCude: string;
  issueDate: string;
  issueTime: string;
  customerNit: string;
  totalAmount: number;
  xmlContent: string;
  signedXmlContent: string;
  dianResponseStatus: 'ACCEPTED' | 'ACCEPTED_WITH_OBSERVATION' | 'REJECTED' | 'CONTINGENCY_QUEUED';
  dianTrackId: string;
}

export interface ModulePricingInfo {
  id: ModuleType;
  name: string;
  shortDesc: string;
  monthlyPriceUsd: number;
  monthlyPriceCop: number;
  icon: string;
  category: 'core' | 'operations' | 'fiscal' | 'advanced';
  isPopular?: boolean;
}

export interface LicenseSerialCertificate {
  serial: string;
  tenantId: string;
  companyName: string;
  nit: string;
  adminEmail: string;
  activeModules: ModuleType[];
  moduleCount: number;
  monthlyFeeUsd: number;
  monthlyFeeCop: number;
  issuedAt: string;
  signatureHmac: string;
  status: 'valid' | 'expired' | 'revoked';
  environment: 'production' | 'staging';
}

export interface TenantRegistrationPayload {
  companyName: string;
  nit: string;
  adminName: string;
  adminEmail: string;
  password: string;
  city: string;
  phone: string;
  selectedModules: ModuleType[];
  monthlyFeeUsd: number;
}
