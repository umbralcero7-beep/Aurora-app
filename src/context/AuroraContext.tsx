/**
 * AURORA OS - Core Reactive Context
 * Multi-Tenant State, WebSocket Simulator, DIAN Fiscal Engine & POS Dispatcher
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  ModuleType,
  RestaurantTable,
  MenuItem,
  InventoryItem,
  OperationalSupply,
  PurchaseInvoice,
  PurchaseInvoiceItem,
  Supplier,
  ExpenseRecord,
  Customer,
  Driver,
  WaiterShift,
  BranchConfig,
  TenantConfig,
  PosOrder,
  DeliveryOrder,
  OrderItem,
  PaymentMethod,
  ZReportClose,
  User,
  UserRole,
  TenantRegistrationPayload,
  LicenseSerialCertificate,
  SecurityPolicyConfig,
  WhitelistRule,
  EmailReportsConfig,
  EmailRecipient
} from '../types';
import {
  INITIAL_BRANCH_CONFIG,
  INITIAL_TENANT,
  INITIAL_TABLES,
  INITIAL_MENU,
  INITIAL_INVENTORY,
  INITIAL_OPERATIONAL_SUPPLIES,
  INITIAL_PURCHASE_INVOICES,
  INITIAL_SUPPLIERS,
  INITIAL_EXPENSES,
  INITIAL_WAITER_SHIFTS,
  INITIAL_PARKED_ORDERS,
  INITIAL_COMPLETED_ORDERS,
  INITIAL_Z_REPORTS,
  INITIAL_DELIVERIES,
  INITIAL_CUSTOMERS,
  INITIAL_DRIVERS,
  INITIAL_USERS,
  INITIAL_SECURITY_CONFIG,
  INITIAL_EMAIL_REPORTS_CONFIG
} from '../data/initialData';
import { generateClientLicenseSerial } from '../data/modulesPricing';
import { generateDianInvoiceUbl, sendDianInvoiceEmailApi, SendInvoiceEmailResponse } from '../utils/dianUbl';
import { sounds } from '../utils/audio';

export interface PosCartItem extends OrderItem {}

interface AuroraContextType {
  // Navigation & Multi-Tenancy
  activeModule: ModuleType;
  setActiveModule: (mod: ModuleType) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  toggleMobileMenu: () => void;
  tenant: TenantConfig;
  activeBranch: BranchConfig;
  setActiveBranch: (branch: BranchConfig) => void;
  updateBranchPrinterWidth: (width: '58mm' | '80mm') => void;

  // POS State
  cartItems: PosCartItem[];
  addToCart: (item: MenuItem, notes?: string) => void;
  updateCartItemQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  activeTable: RestaurantTable | null;
  setActiveTable: (table: RestaurantTable | null) => void;
  includeTip: boolean;
  setIncludeTip: (inc: boolean) => void;
  discountPercent: number;
  setDiscountPercent: (pct: number) => void;
  cartSubtotal: number;
  cartTaxImpoconsumo: number;
  cartTaxIva: number;
  cartTipAmount: number;
  cartDiscountAmount: number;
  cartTotal: number;

  // Checkout & Orders
  checkoutOrder: (
    paymentMethod: PaymentMethod,
    amountPaid: number,
    requiresFE: boolean,
    customerData?: { documentType: string; documentNumber: string; fullName: string; email: string; phone: string }
  ) => Promise<PosOrder>;
  sendDianEmail: (order: PosOrder, emailOverride?: string) => Promise<SendInvoiceEmailResponse>;
  sendComandaToKitchen: (
    table: RestaurantTable | null,
    items: { item: MenuItem; quantity: number; notes?: string }[],
    waiterName?: string,
    guestsCount?: number
  ) => PosOrder;
  parkCurrentOrder: (reason: string) => void;
  parkedOrders: PosOrder[];
  resumeParkedOrder: (orderId: string) => void;
  deleteParkedOrder: (orderId: string) => void;
  completedOrders: PosOrder[];

  // Tables
  tables: RestaurantTable[];
  updateTableStatus: (tableId: string, status: RestaurantTable['status']) => void;
  updateTableGuestsCount: (tableId: string, guestsCount: number) => void;

  // KDS Kitchen Display
  kdsItems: { orderId: string; orderNumber: string; tableName: string; item: OrderItem; createdAt: string }[];
  updateKdsItemStatus: (orderId: string, itemId: string, status: OrderItem['status']) => void;
  bumpEntireKdsOrder: (orderId: string) => void;

  // Deliveries & Bifurcation
  deliveries: DeliveryOrder[];
  createDeliveryOrder: (
    customer: Customer,
    addressId: string,
    items: OrderItem[],
    bifurcation: 'electronic_invoice' | 'local_receipt',
    paymentMethod: PaymentMethod,
    deliveryFee?: number,
    tip?: number
  ) => Promise<DeliveryOrder>;
  updateDeliveryStatus: (deliveryId: string, status: DeliveryOrder['status'], driverId?: string) => void;

  // Waiter Shifts & Bitácora
  waiterShifts: WaiterShift[];
  activeShift: WaiterShift | null;
  openWaiterShift: (waiterName: string) => void;
  closeWaiterShift: (shiftId: string) => void;

  // Expenses
  expenses: ExpenseRecord[];
  addExpense: (expense: Omit<ExpenseRecord, 'id' | 'voucherNumber'>) => void;

  // Inventory, Supplies & Purchases
  inventory: InventoryItem[];
  operationalSupplies: OperationalSupply[];
  menu: MenuItem[];
  suppliers: Supplier[];
  purchaseInvoices: PurchaseInvoice[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => InventoryItem;
  updateInventoryItem: (id: string, updated: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  restockInventory: (itemId: string, addedQuantity: number) => void;
  addOperationalSupply: (supply: Omit<OperationalSupply, 'id'>) => OperationalSupply;
  updateOperationalSupply: (id: string, updated: Partial<OperationalSupply>) => void;
  restockOperationalSupply: (id: string, addedQuantity: number) => void;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Supplier;
  updateSupplier: (id: string, updated: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  recordPurchaseInvoice: (invoice: Omit<PurchaseInvoice, 'id' | 'createdAt'>) => PurchaseInvoice;
  payPurchaseInvoice: (invoiceId: string, paymentMethod?: string, expenseVoucherNumber?: string) => void;
  bulkAddMenuItems: (items: Omit<MenuItem, 'id'>[]) => { addedCount: number; updatedCount: number };
  addMenuItem: (item: Omit<MenuItem, 'id'>) => MenuItem;
  updateMenuItem: (id: string, updated: Partial<MenuItem>) => void;
  cancelDeliveryOrder: (deliveryId: string, reason?: string) => void;
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'orderCount' | 'totalSpent'>) => Customer;
  drivers: Driver[];

  // Reports & Z-Close
  zReports: ZReportClose[];
  generateZReport: (cashierName: string, actualCash: number, initialFloat?: number, notes?: string) => ZReportClose;

  // Modals & Inspectors
  viewingReceiptOrder: PosOrder | null;
  setViewingReceiptOrder: (order: PosOrder | null) => void;
  viewingXmlOrder: PosOrder | null;
  setViewingXmlOrder: (order: PosOrder | null) => void;

  // Auth & Session
  users: User[];
  currentUser: User | null;
  isAuthenticated: boolean;
  isTerminalLocked: boolean;
  loginWithPin: (pin: string) => Promise<{
    success: boolean;
    message?: string;
    user?: User;
    code?: string;
    sqlState?: string;
    latencyMs?: number;
    dbTelemetry?: {
      rdbms: string;
      sqlState: string;
      orm: string;
      queryExecutionTimeMs: number;
      workerThread: string;
      sqlQuery: string;
    };
  }>;
  loginWithCredentials: (
    usernameOrEmail: string,
    passwordOrPin: string,
    branchId?: string
  ) => Promise<{
    success: boolean;
    message?: string;
    user?: User;
    code?: string;
    sqlState?: string;
    latencyMs?: number;
    dbTelemetry?: {
      rdbms: string;
      sqlState: string;
      orm: string;
      queryExecutionTimeMs: number;
      workerThread: string;
      sqlQuery: string;
    };
  }>;
  quickLogin: (user: User) => void;
  lockTerminal: () => void;
  unlockTerminal: (pin: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  switchUser: (userId: string, pin?: string) => Promise<{ success: boolean; message?: string }>;
  registerRestaurantTenant: (payload: TenantRegistrationPayload) => Promise<{
    success: boolean;
    message?: string;
    tenant?: TenantConfig;
    user?: User;
    license?: LicenseSerialCertificate;
    error?: string;
  }>;
  activeLicense: LicenseSerialCertificate | null;
  setActiveLicense: (lic: LicenseSerialCertificate | null) => void;

  // RBAC & Permission Control
  isModuleAllowed: (mod: ModuleType) => boolean;
  allowedModules: ModuleType[];
  saveUser: (userData: Partial<User> & { name: string; username: string; role: UserRole; pin: string }) => User;
  updateUserPermissions: (userId: string, permissions: ModuleType[]) => void;
  deleteUser: (userId: string) => void;

  // Global Administration & Security Whitelist
  securityConfig: SecurityPolicyConfig;
  updateSecurityConfig: (updated: Partial<SecurityPolicyConfig>) => void;
  addWhitelistRule: (rule: Omit<WhitelistRule, 'id' | 'addedAt'>) => WhitelistRule;
  updateWhitelistRule: (id: string, updated: Partial<WhitelistRule>) => void;
  deleteWhitelistRule: (id: string) => void;

  // Global Email Reports & Fiscal Dispatch
  emailReportsConfig: EmailReportsConfig;
  updateEmailReportsConfig: (updated: Partial<EmailReportsConfig>) => void;
  addEmailRecipient: (recipient: Omit<EmailRecipient, 'id'>) => EmailRecipient;
  updateEmailRecipient: (id: string, updated: Partial<EmailRecipient>) => void;
  deleteEmailRecipient: (id: string) => void;
  sendTestEmailReport: (reportType: string, recipientEmail?: string) => Promise<{ success: boolean; message: string; previewHtml?: string }>;

  // Additional Menu & Inventory Bulk Operations
  deleteMenuItem: (id: string) => void;
  bulkAddInventoryItems: (items: Omit<InventoryItem, 'id'>[]) => { addedCount: number; updatedCount: number };

  // Real-time Event Log / WebSocket simulation
  liveEvents: { id: string; timestamp: string; title: string; detail: string; type: 'pos' | 'kds' | 'dian' | 'delivery' }[];
  triggerLiveEvent: (title: string, detail: string, type: 'pos' | 'kds' | 'dian' | 'delivery') => void;
}

const ALL_SYSTEM_MODULES: ModuleType[] = [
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
];

export const getUserAllowedModules = (user: User | null | undefined): ModuleType[] => {
  if (!user) return [];
  if (user.role === 'superadmin') return ALL_SYSTEM_MODULES;
  // El contador únicamente tiene acceso delimitado a los módulos fiscales, auditoría, finanzas, inventario de sede y copilot
  if (user.role === 'contador') {
    return ['reports_z', 'finance', 'expenses', 'inventory', 'ai_copilot'];
  }
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    return user.permissions;
  }
  // Default presets based on role if permissions array is not defined
  if (user.role === 'cajero') return ['pos', 'reports_z', 'expenses', 'finance', 'waiter_orders', 'ai_copilot'];
  if (user.role === 'mesero') return ['waiter_orders', 'waiter_shifts', 'pos'];
  if (user.role === 'cocinero') return ['kds', 'inventory'];
  if (user.role === 'repartidor') return ['deliveries', 'drivers'];
  if (user.role === 'admin') return ALL_SYSTEM_MODULES.filter(m => m !== 'superadmin');
  return ['pos'];
};

export const getDefaultModuleForUser = (user: User | null | undefined): ModuleType => {
  if (!user) return 'pos';
  const allowed = getUserAllowedModules(user);
  if (user.role === 'contador' && allowed.includes('reports_z')) return 'reports_z';
  if (user.role === 'mesero' && allowed.includes('waiter_orders')) return 'waiter_orders';
  if (user.role === 'cocinero' && allowed.includes('kds')) return 'kds';
  if (user.role === 'repartidor' && allowed.includes('deliveries')) return 'deliveries';
  if (user.role === 'cajero' && allowed.includes('pos')) return 'pos';
  if (user.role === 'superadmin' && allowed.includes('superadmin')) return 'superadmin';
  return allowed[0] || 'pos';
};

const AuroraContext = createContext<AuroraContextType | null>(null);

export const AuroraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModule, setActiveModule] = useState<ModuleType>('pos');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const toggleMobileMenu = () => setIsMobileMenuOpen(prev => !prev);
  const [tenant, setTenant] = useState<TenantConfig>(INITIAL_TENANT);
  const [activeBranch, setActiveBranch] = useState<BranchConfig>(INITIAL_BRANCH_CONFIG);
  const [activeLicense, setActiveLicense] = useState<LicenseSerialCertificate | null>(() =>
    generateClientLicenseSerial(INITIAL_TENANT.companyName, INITIAL_TENANT.contactEmail, INITIAL_BRANCH_CONFIG.activeModules, 79)
  );

  // POS
  const [tables, setTables] = useState<RestaurantTable[]>(INITIAL_TABLES);
  const [activeTable, setActiveTable] = useState<RestaurantTable | null>(null);
  const [cartItems, setCartItems] = useState<PosCartItem[]>([]);
  const [includeTip, setIncludeTip] = useState<boolean>(true);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [parkedOrders, setParkedOrders] = useState<PosOrder[]>(INITIAL_PARKED_ORDERS);
  const [completedOrders, setCompletedOrders] = useState<PosOrder[]>(INITIAL_COMPLETED_ORDERS);

  // Deliveries
  const [deliveries, setDeliveries] = useState<DeliveryOrder[]>(INITIAL_DELIVERIES);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);

  // Inventory, Supplies, Menu & Expenses
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [operationalSupplies, setOperationalSupplies] = useState<OperationalSupply[]>(INITIAL_OPERATIONAL_SUPPLIES);
  const [menu, setMenu] = useState<MenuItem[]>(INITIAL_MENU);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [purchaseInvoices, setPurchaseInvoices] = useState<PurchaseInvoice[]>(INITIAL_PURCHASE_INVOICES);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);

  // Waiters & Shifts
  const [waiterShifts, setWaiterShifts] = useState<WaiterShift[]>(INITIAL_WAITER_SHIFTS);
  const [activeShift] = useState<WaiterShift | null>(INITIAL_WAITER_SHIFTS[0]);

  // Z-Reports
  const [zReports, setZReports] = useState<ZReportClose[]>(INITIAL_Z_REPORTS);

  // Global Administration, Security & Email Reports State
  const [securityConfig, setSecurityConfig] = useState<SecurityPolicyConfig>(() => {
    try {
      const saved = localStorage.getItem('aurora_security_config');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return INITIAL_SECURITY_CONFIG;
  });

  const [emailReportsConfig, setEmailReportsConfig] = useState<EmailReportsConfig>(() => {
    try {
      const saved = localStorage.getItem('aurora_email_config');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return INITIAL_EMAIL_REPORTS_CONFIG;
  });

  // Auth & Session State with Persistent Local Storage Database
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const savedUsers = localStorage.getItem('aurora_users_db');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasContador = parsed.some((u: User) => u.role === 'contador');
          if (!hasContador) {
            const contadorUser = INITIAL_USERS.find(u => u.role === 'contador');
            if (contadorUser) {
              parsed.push(contadorUser);
            }
          }

          // Ensure any contador has inventory permission and updated roleLabel
          parsed.forEach((u: User) => {
            if (u.role === 'contador') {
              if (!Array.isArray(u.permissions)) u.permissions = [];
              if (!u.permissions.includes('inventory')) {
                u.permissions.push('inventory');
              }
              if (!u.permissions.includes('reports_z')) {
                u.permissions.push('reports_z');
              }
              u.roleLabel = 'Contadora Pública, Auditora Fiscal & Control de Inventarios';
            }
          });

          try {
            localStorage.setItem('aurora_users_db', JSON.stringify(parsed));
          } catch (err) {
            // ignore
          }
          return parsed;
        }
      }
    } catch (e) {
      // ignore
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const isAuthSaved = localStorage.getItem('aurora_session_authenticated');
      if (isAuthSaved === 'true') {
        const saved = localStorage.getItem('aurora_session_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          const savedDb = localStorage.getItem('aurora_users_db');
          const userPool = savedDb ? JSON.parse(savedDb) : INITIAL_USERS;
          const match = userPool.find((u: User) => u.id === parsed.id || u.username === parsed.username);
          return match || parsed;
        }
      }
    } catch (e) {
      // ignore
    }
    return null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('aurora_session_authenticated');
      const savedUser = localStorage.getItem('aurora_session_user');
      if (saved === 'true' && savedUser) {
        return true;
      }
    } catch (e) {
      // ignore
    }
    return false;
  });
  const [isTerminalLocked, setIsTerminalLocked] = useState<boolean>(false);

  // Modals
  const [viewingReceiptOrder, setViewingReceiptOrder] = useState<PosOrder | null>(null);
  const [viewingXmlOrder, setViewingXmlOrder] = useState<PosOrder | null>(null);

  // Live WebSocket Event Stream
  const [liveEvents, setLiveEvents] = useState<{ id: string; timestamp: string; title: string; detail: string; type: 'pos' | 'kds' | 'dian' | 'delivery' }[]>([
    { id: 'ev-1', timestamp: '20:45:10', title: 'WebSocket Conectado', detail: 'Canal Tokio MPSC /kds/realtime sincronizado', type: 'kds' },
    { id: 'ev-2', timestamp: '20:46:22', title: 'Comanda Despachada', detail: 'Mesa 01 envió 2x Lomo al Trapo a Parrilla', type: 'pos' }
  ]);

  const triggerLiveEvent = (title: string, detail: string, type: 'pos' | 'kds' | 'dian' | 'delivery') => {
    const newEv = {
      id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toLocaleTimeString('es-CO'),
      title,
      detail,
      type
    };
    setLiveEvents(prev => [newEv, ...prev.slice(0, 24)]);
  };

  const updateBranchPrinterWidth = (width: '58mm' | '80mm') => {
    setActiveBranch(prev => ({
      ...prev,
      printerPaperWidth: width
    }));
    triggerLiveEvent('Configuración Impresora Actualizada', `Ancho de papel térmico cambiado a ${width}`, 'pos');
  };

  // Cart Computations
  const cartSubtotal = cartItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity) / 1.08, 0);
  const cartTaxImpoconsumo = cartItems.reduce((acc, it) => acc + ((it.unitPrice * it.quantity) - (it.unitPrice * it.quantity) / 1.08), 0);
  const cartTaxIva = 0;
  const rawTotal = cartItems.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
  const cartDiscountAmount = rawTotal * (discountPercent / 100);
  const cartTipAmount = includeTip ? (rawTotal - cartDiscountAmount) * 0.1 : 0;
  const cartTotal = rawTotal - cartDiscountAmount + cartTipAmount;

  const addToCart = (item: MenuItem, notes?: string) => {
    sounds.playBeep(880, 0.05);
    setCartItems(prev => {
      const existing = prev.find(p => p.menuItemId === item.id && (p.notes || '') === (notes || ''));
      if (existing) {
        return prev.map(p => p.id === existing.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [
        ...prev,
        {
          id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          menuItemId: item.id,
          name: item.name,
          unitPrice: item.price,
          quantity: 1,
          taxRate: item.taxRate,
          notes,
          station: item.station,
          status: 'pending',
          addedAt: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
        }
      ];
    });
  };

  const updateCartItemQuantity = (id: string, delta: number) => {
    sounds.playBeep(700, 0.04);
    setCartItems(prev => {
      return prev
        .map(it => {
          if (it.id === id) {
            const nextQty = it.quantity + delta;
            return nextQty > 0 ? { ...it, quantity: nextQty } : null;
          }
          return it;
        })
        .filter(Boolean) as PosCartItem[];
    });
  };

  const removeFromCart = (id: string) => {
    sounds.playBeep(440, 0.08, 'sawtooth');
    setCartItems(prev => prev.filter(it => it.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    setActiveTable(null);
    setDiscountPercent(0);
  };

  const updateTableStatus = (tableId: string, status: RestaurantTable['status']) => {
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, status } : t));
    triggerLiveEvent('Estado de Mesa', `Mesa ${tableId} actualizada a ${status}`, 'pos');
  };

  const updateTableGuestsCount = (tableId: string, guestsCount: number) => {
    const validCount = Math.max(1, Math.min(99, guestsCount));
    setTables(prev => prev.map(t => (t.id === tableId ? { ...t, guestsCount: validCount } : t)));
    setActiveTable(prev => (prev && prev.id === tableId ? { ...prev, guestsCount: validCount } : prev));
  };

  // Checkout order
  const checkoutOrder = async (
    paymentMethod: PaymentMethod,
    amountPaid: number,
    requiresFE: boolean,
    customerData?: { documentType: string; documentNumber: string; fullName: string; email: string; phone: string }
  ): Promise<PosOrder> => {
    sounds.playCashDrawerSuccess();
    const resolution = activeBranch.dianResolution;
    const invNum = `${resolution.prefix}${resolution.currentNumber}`;

    const newOrder: PosOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: invNum,
      orderType: activeTable ? 'dine_in' : 'takeout',
      branchId: activeBranch.id,
      tenantId: tenant.id,
      tableId: activeTable?.id,
      tableName: activeTable?.name,
      waiterName: activeTable?.waiterName || 'Mateo Gómez',
      customer: customerData,
      items: [...cartItems],
      subtotal: Math.round(cartSubtotal),
      taxImpoconsumo: Math.round(cartTaxImpoconsumo),
      taxIva: Math.round(cartTaxIva),
      tipAmount: Math.round(cartTipAmount),
      discountAmount: Math.round(cartDiscountAmount),
      total: Math.round(cartTotal),
      status: 'completed',
      isParked: false,
      paymentMethod,
      amountPaid,
      changeDue: Math.max(0, amountPaid - Math.round(cartTotal)),
      requiresElectronicInvoice: requiresFE,
      dianDocumentType: requiresFE ? '01' : 'POS01',
      dianInvoiceNumber: invNum,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      dianStatus: 'approved_by_dian'
    };

    // Calculate DIAN XML & CUFE
    const dianResult = await generateDianInvoiceUbl(newOrder, activeBranch, resolution);
    newOrder.dianCufe = dianResult.cufeCude;
    newOrder.dianQrCode = dianResult.qrCodeUrl;

    // Increment resolution counter
    setActiveBranch(prev => ({
      ...prev,
      dianResolution: {
        ...prev.dianResolution,
        currentNumber: prev.dianResolution.currentNumber + 1
      }
    }));

    // Free table if associated
    if (activeTable) {
      updateTableStatus(activeTable.id, 'available');
    }

    // Auto deduct inventory based on recipes
    setInventory(prevInv => {
      const updated = [...prevInv];
      cartItems.forEach(cartIt => {
        const menuItem = menu.find(m => m.id === cartIt.menuItemId);
        if (menuItem) {
          menuItem.recipeIngredients.forEach(ing => {
            const invIndex = updated.findIndex(i => i.id === ing.ingredientId);
            if (invIndex !== -1) {
              const deductQty = ing.quantity * cartIt.quantity;
              updated[invIndex] = {
                ...updated[invIndex],
                currentStock: Math.max(0, Number((updated[invIndex].currentStock - deductQty).toFixed(2)))
              };
            }
          });
        }
      });
      return updated;
    });

    setCompletedOrders(prev => [newOrder, ...prev]);
    clearCart();

    triggerLiveEvent(
      requiresFE ? 'Factura Electrónica Emitida' : 'Documento POS Generado',
      `${invNum} - Total: $${newOrder.total.toLocaleString()} - CUFE: ${dianResult.cufeCude.substring(0, 16)}...`,
      'dian'
    );

    // Auto-dispatch invoice email if customer email provided
    if (customerData?.email && customerData.email.includes('@')) {
      sendDianInvoiceEmailApi(newOrder, activeBranch, customerData.email, dianResult.signedXml)
        .then(emailRes => {
          if (emailRes.success) {
            triggerLiveEvent(
              'Factura Electrónica Enviada por Correo',
              `Factura ${invNum} enviada a ${customerData.email} (${emailRes.deliveryStatus || 'Exitoso'})`,
              'dian'
            );
          }
        })
        .catch(err => console.warn('DIAN Email background send error:', err));
    }

    return newOrder;
  };

  const sendDianEmail = async (order: PosOrder, emailOverride?: string): Promise<SendInvoiceEmailResponse> => {
    const targetEmail = emailOverride || order.customer?.email;
    if (!targetEmail || !targetEmail.includes('@')) {
      return { success: false, error: 'No se especificó una dirección de correo válida.' };
    }
    const dianResult = await generateDianInvoiceUbl(order, activeBranch, activeBranch.dianResolution);
    const result = await sendDianInvoiceEmailApi(order, activeBranch, targetEmail, dianResult.signedXml);
    if (result.success) {
      triggerLiveEvent(
        'Factura Electrónica Enviada por Correo',
        `Factura ${order.dianInvoiceNumber || order.orderNumber} enviada a ${targetEmail} (${result.deliveryStatus || 'Exitoso'})`,
        'dian'
      );
    }
    return result;
  };

  const sendComandaToKitchen = (
    table: RestaurantTable | null,
    items: { item: MenuItem; quantity: number; notes?: string }[],
    waiterName?: string,
    guestsCount?: number
  ): PosOrder => {
    sounds.playKitchenChime();
    const finalGuests = guestsCount !== undefined ? guestsCount : (table?.guestsCount || 2);

    const orderItems: OrderItem[] = items.map((it, idx) => ({
      id: `it-cmd-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
      menuItemId: it.item.id,
      name: it.item.name,
      unitPrice: it.item.price,
      quantity: it.quantity,
      taxRate: it.item.taxRate,
      notes: it.notes,
      station: it.item.station,
      status: 'pending',
      addedAt: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
    }));

    const rawTotal = orderItems.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
    const subtotal = orderItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity) / 1.08, 0);
    const taxImpoconsumo = orderItems.reduce((acc, it) => acc + ((it.unitPrice * it.quantity) - (it.unitPrice * it.quantity) / 1.08), 0);
    const tipAmount = rawTotal * 0.1; // Standard 10% voluntary tip
    const total = rawTotal + tipAmount;

    // Check if table already has an active parked order
    const existingIndex = parkedOrders.findIndex(o => table && o.tableId === table.id);
    let targetOrder: PosOrder;

    if (existingIndex !== -1) {
      const existing = parkedOrders[existingIndex];
      const mergedItems = [...existing.items, ...orderItems];
      const newRaw = mergedItems.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
      const newSub = mergedItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity) / 1.08, 0);
      const newTax = mergedItems.reduce((acc, it) => acc + ((it.unitPrice * it.quantity) - (it.unitPrice * it.quantity) / 1.08), 0);
      const newTip = newRaw * 0.1;
      const newTot = newRaw + newTip;

      targetOrder = {
        ...existing,
        items: mergedItems,
        guestsCount: finalGuests,
        subtotal: Math.round(newSub),
        taxImpoconsumo: Math.round(newTax),
        tipAmount: Math.round(newTip),
        total: Math.round(newTot)
      };

      setParkedOrders(prev => prev.map((o, idx) => idx === existingIndex ? targetOrder : o));
    } else {
      const orderNum = `CMD-${Math.floor(100 + Math.random() * 900)}`;
      targetOrder = {
        id: `ord-cmd-${Date.now()}`,
        orderNumber: orderNum,
        orderType: table ? 'dine_in' : 'takeout',
        tableId: table?.id,
        tableName: table?.name || 'Venta Rápida',
        waiterName: waiterName || table?.waiterName || 'Mesero General',
        guestsCount: finalGuests,
        items: orderItems,
        subtotal: Math.round(subtotal),
        taxImpoconsumo: Math.round(taxImpoconsumo),
        taxIva: 0,
        tipAmount: Math.round(tipAmount),
        discountAmount: 0,
        total: Math.round(total),
        status: 'parked',
        isParked: true,
        parkedReason: `Comanda de ${table ? table.name : 'Mostrador'}`,
        requiresElectronicInvoice: false,
        createdAt: new Date().toISOString()
      };
      setParkedOrders(prev => [targetOrder, ...prev]);
    }

    // Update table status and amount
    if (table) {
      setTables(prev => prev.map(t => {
        if (t.id === table.id) {
          return {
            ...t,
            status: 'occupied',
            guestsCount: finalGuests,
            waiterName: waiterName || t.waiterName || 'Mesero General',
            totalAmount: targetOrder.total,
            openedAt: t.openedAt || new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
          };
        }
        return t;
      }));
    }

    triggerLiveEvent(
      'Comanda Transmitida (Tokio WS)',
      `${table ? table.name : 'Mostrador'} (👥 ${finalGuests} comensales) transmitió ${items.reduce((a, b) => a + b.quantity, 0)} items a KDS Cocina & Barra vía WebSocket MPSC`,
      'kds'
    );

    return targetOrder;
  };

  const parkCurrentOrder = (reason: string) => {
    if (cartItems.length === 0) return;
    const parked: PosOrder = {
      id: `ord-park-${Date.now()}`,
      orderNumber: `WAIT-${Math.floor(100 + Math.random() * 900)}`,
      orderType: activeTable ? 'dine_in' : 'takeout',
      branchId: activeBranch.id,
      tenantId: tenant.id,
      tableId: activeTable?.id,
      tableName: activeTable?.name || 'Venta Rápida',
      waiterName: activeTable?.waiterName || 'Mesero General',
      items: [...cartItems],
      subtotal: Math.round(cartSubtotal),
      taxImpoconsumo: Math.round(cartTaxImpoconsumo),
      taxIva: Math.round(cartTaxIva),
      tipAmount: Math.round(cartTipAmount),
      discountAmount: Math.round(cartDiscountAmount),
      total: Math.round(cartTotal),
      status: 'parked',
      isParked: true,
      parkedReason: reason,
      requiresElectronicInvoice: false,
      createdAt: new Date().toISOString()
    };
    setParkedOrders(prev => [parked, ...prev]);
    clearCart();
    triggerLiveEvent('Cuenta en Espera', `${parked.orderNumber} guardada: "${reason}"`, 'pos');
  };

  const resumeParkedOrder = (orderId: string) => {
    const found = parkedOrders.find(o => o.id === orderId);
    if (found) {
      setCartItems(found.items);
      if (found.tableId) {
        const t = tables.find(tbl => tbl.id === found.tableId);
        if (t) setActiveTable(t);
      }
      setParkedOrders(prev => prev.filter(o => o.id !== orderId));
      triggerLiveEvent('Cuenta Reanudada', `${found.orderNumber} cargada en carrito POS`, 'pos');
    }
  };

  const deleteParkedOrder = (orderId: string) => {
    setParkedOrders(prev => prev.filter(o => o.id !== orderId));
    triggerLiveEvent('Cuenta Cancelada', `Cuenta en espera ${orderId} eliminada`, 'pos');
  };

  // KDS items extractor from active tables & parked orders & deliveries
  const kdsItems = [
    // From parked orders
    ...parkedOrders.flatMap(o => o.items.filter(it => it.status !== 'served').map(it => ({
      orderId: o.id,
      orderNumber: o.orderNumber,
      tableName: o.tableName || 'Mostrador',
      item: it,
      createdAt: o.createdAt
    }))),
    // From in-transit or in-kitchen deliveries
    ...deliveries.filter(d => d.status === 'in_kitchen' || d.status === 'received').flatMap(d => d.items.filter(it => it.status !== 'served').map(it => ({
      orderId: d.id,
      orderNumber: d.orderNumber,
      tableName: `Domicilio: ${d.customerName}`,
      item: it,
      createdAt: d.createdAt
    })))
  ];

  const updateKdsItemStatus = (orderId: string, itemId: string, status: OrderItem['status']) => {
    sounds.playBeep(status === 'ready' ? 1200 : 900, 0.08);
    // Update inside parked orders
    setParkedOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        return {
          ...order,
          items: order.items.map(it => it.id === itemId ? { ...it, status } : it)
        };
      }
      return order;
    }));
    // Update inside deliveries
    setDeliveries(prev => prev.map(del => {
      if (del.id === orderId) {
        return {
          ...del,
          items: del.items.map(it => it.id === itemId ? { ...it, status } : it)
        };
      }
      return del;
    }));
    triggerLiveEvent('KDS Actualización', `Plato en orden ${orderId} marcado como: ${status}`, 'kds');
  };

  const bumpEntireKdsOrder = (orderId: string) => {
    sounds.playKitchenChime();
    setParkedOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        return {
          ...order,
          items: order.items.map(it => ({ ...it, status: 'ready' }))
        };
      }
      return order;
    }));
    setDeliveries(prev => prev.map(del => {
      if (del.id === orderId) {
        return {
          ...del,
          status: 'ready_for_pickup',
          items: del.items.map(it => ({ ...it, status: 'ready' }))
        };
      }
      return del;
    }));
    triggerLiveEvent('KDS Despacho Completo', `Orden ${orderId} lista para servir/entregar`, 'kds');
  };

  // Deliveries with REQUIRED BIFURCATION
  const createDeliveryOrder = async (
    customer: Customer,
    addressId: string,
    items: OrderItem[],
    bifurcation: 'electronic_invoice' | 'local_receipt',
    paymentMethod: PaymentMethod,
    deliveryFee = 6000,
    tip = 0
  ): Promise<DeliveryOrder> => {
    const addr = customer.addresses.find(a => a.id === addressId) || customer.addresses[0];
    const subtotal = items.reduce((acc, it) => acc + (it.unitPrice * it.quantity) / 1.08, 0);
    const taxAmount = items.reduce((acc, it) => acc + ((it.unitPrice * it.quantity) - (it.unitPrice * it.quantity) / 1.08), 0);
    const itemsTotal = items.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);
    const total = itemsTotal + deliveryFee + tip;
    const orderNum = `DOM-${Math.floor(800 + Math.random() * 200)}`;

    const newDelivery: DeliveryOrder = {
      id: `del-${Date.now()}`,
      orderNumber: orderNum,
      customerId: customer.id,
      customerName: customer.fullName,
      customerPhone: customer.phone,
      deliveryAddress: addr,
      items,
      subtotal: Math.round(subtotal),
      taxAmount: Math.round(taxAmount),
      deliveryFee,
      tipAmount: tip,
      total: Math.round(total),
      paymentMethod,
      paymentStatus: bifurcation === 'electronic_invoice' ? 'pending' : (paymentMethod === 'efectivo' ? 'pending' : 'collected'),
      bifurcation,
      status: 'in_kitchen',
      createdAt: new Date().toISOString(),
      estimatedDeliveryTime: new Date(Date.now() + 40 * 60000).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
    };

    // BIFURCATION LOGIC:
    if (bifurcation === 'electronic_invoice') {
      // Send directly to "Cuentas en Espera" in POS for DIAN validation and payment
      const parkedForDian: PosOrder = {
        id: `ord-dian-del-${Date.now()}`,
        orderNumber: orderNum,
        orderType: 'delivery',
        tableName: `Domicilio (${addr?.neighborhood || 'Villeta'})`,
        customer: {
          documentType: customer.documentType,
          documentNumber: customer.documentNumber,
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone
        },
        items,
        subtotal: Math.round(subtotal),
        taxImpoconsumo: Math.round(taxAmount),
        taxIva: 0,
        tipAmount: tip,
        discountAmount: 0,
        total: Math.round(total),
        status: 'parked',
        isParked: true,
        parkedReason: `[DOMICILIO - DIAN] ${customer.fullName}`,
        requiresElectronicInvoice: true,
        dianDocumentType: '01',
        createdAt: new Date().toISOString()
      };
      setParkedOrders(prev => [parkedForDian, ...prev]);
      triggerLiveEvent(
        'Bifurcación Domicilio: Factura Electrónica',
        `Orden ${orderNum} enviada a Cuentas en Espera POS con etiqueta [DOMICILIO - DIAN] para emisión UBL 2.1 y cobro`,
        'dian'
      );
    } else {
      // Local Receipt: direct local charge & direct ESC/POS print simulation
      triggerLiveEvent(
        'Bifurcación Domicilio: Ticket Local',
        `Orden ${orderNum} procesada con cobro local e impresión térmica directa`,
        'delivery'
      );
    }

    setDeliveries(prev => [newDelivery, ...prev]);
    sounds.playKitchenChime();
    return newDelivery;
  };

  const updateDeliveryStatus = (deliveryId: string, status: DeliveryOrder['status'], driverId?: string) => {
    sounds.playBeep(800, 0.05);
    setDeliveries(prev => prev.map(del => {
      if (del.id === deliveryId) {
        const driver = drivers.find(d => d.id === driverId);
        return {
          ...del,
          status,
          driverId: driverId || del.driverId,
          driverName: driver?.name || del.driverName,
          dispatchedAt: status === 'in_transit' ? new Date().toISOString() : del.dispatchedAt,
          deliveredAt: status === 'delivered' ? new Date().toISOString() : del.deliveredAt
        };
      }
      return del;
    }));
    triggerLiveEvent('Estado Domicilio', `Pedido ${deliveryId} actualizado a: ${status}`, 'delivery');
  };

  const cancelDeliveryOrder = (deliveryId: string, reason = 'Cancelado por el operador/cliente') => {
    sounds.playBeep(350, 0.1, 'sawtooth');
    setDeliveries(prev => prev.map(del => {
      if (del.id === deliveryId) {
        return {
          ...del,
          status: 'cancelled' as const,
          cancelledReason: reason
        };
      }
      return del;
    }));
    triggerLiveEvent('Domicilio Anulado', `Pedido ${deliveryId} marcado como anulado: "${reason}"`, 'delivery');
  };

  // Waiter Shifts
  const openWaiterShift = (waiterName: string) => {
    const newShift: WaiterShift = {
      id: `ws-${Date.now()}`,
      waiterId: `w-${Date.now()}`,
      waiterName,
      shiftStart: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
      status: 'active',
      tablesServedCount: 0,
      totalSalesGenerated: 0,
      tipsCollected: 0,
      cashCollected: 0,
      creditCardSales: 0,
      transferSales: 0
    };
    setWaiterShifts(prev => [newShift, ...prev]);
    triggerLiveEvent('Turno de Mesero Abierto', `Mesero ${waiterName} inició turno operativo`, 'pos');
  };

  const closeWaiterShift = (shiftId: string) => {
    setWaiterShifts(prev => prev.map(s => s.id === shiftId ? { ...s, status: 'closed', shiftEnd: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) } : s));
    triggerLiveEvent('Turno de Mesero Cerrado', `Arqueo y cierre completado para turno ${shiftId}`, 'pos');
  };

  // Helper to compute normalized base unit cost (for gram, ml, or piece)
  const computeCostPerGramOrUnit = (unit: string, unitCost: number): number => {
    const u = (unit || '').toLowerCase().trim();
    if (u === 'kg') return Number((unitCost / 1000).toFixed(4));
    if (u === 'l' || u === 'lt' || u === 'litro') return Number((unitCost / 1000).toFixed(4));
    return Number(unitCost.toFixed(2));
  };

  // Expenses
  const addExpense = (expense: Omit<ExpenseRecord, 'id' | 'voucherNumber'>) => {
    let maxSeq = 1000;
    expenses.forEach(e => {
      const match = e.voucherNumber?.match(/EG-(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxSeq) maxSeq = num;
      }
    });
    const voucherNumber = `EG-${String(maxSeq + 1).padStart(4, '0')}`;
    const newExp: ExpenseRecord = {
      ...expense,
      id: `exp-${Date.now()}`,
      voucherNumber
    };
    setExpenses(prev => [newExp, ...prev]);

    // If this expense is paying a purchase invoice, update invoice to paid
    if (newExp.purchaseInvoiceId) {
      setPurchaseInvoices(prev => prev.map(inv =>
        inv.id === newExp.purchaseInvoiceId ? { ...inv, paymentStatus: 'paid' } : inv
      ));
    }

    triggerLiveEvent('Gasto Registrado', `Egreso ${newExp.voucherNumber}: $${newExp.amount.toLocaleString('es-CO')} - ${newExp.description}`, 'pos');
    return newExp;
  };

  // Inventory (Kitchen) & Multi-Unit Supplies
  const addInventoryItem = (itemData: Omit<InventoryItem, 'id'>): InventoryItem => {
    const costPerGramOrUnit = itemData.costPerGramOrUnit ?? computeCostPerGramOrUnit(itemData.unit, itemData.unitCost);
    const newItem: InventoryItem = {
      ...itemData,
      id: `inv-${Date.now()}`,
      costPerGramOrUnit,
      lastRestockedAt: itemData.lastRestockedAt || new Date().toISOString().split('T')[0]
    };
    setInventory(prev => [newItem, ...prev]);
    triggerLiveEvent('Insumo Registrado', `Nuevo insumo registrado: ${newItem.name} (${newItem.unit})`, 'pos');
    return newItem;
  };

  const updateInventoryItem = (id: string, updated: Partial<InventoryItem>) => {
    setInventory(prev => prev.map(inv => {
      if (inv.id === id) {
        const unit = updated.unit ?? inv.unit;
        const unitCost = updated.unitCost ?? inv.unitCost;
        const costPerGramOrUnit = updated.costPerGramOrUnit ?? computeCostPerGramOrUnit(unit, unitCost);
        return {
          ...inv,
          ...updated,
          costPerGramOrUnit
        };
      }
      return inv;
    }));
    triggerLiveEvent('Insumo Actualizado', `Insumo ${id} actualizado`, 'pos');
  };

  const deleteInventoryItem = (id: string) => {
    setInventory(prev => prev.filter(inv => inv.id !== id));
    triggerLiveEvent('Insumo Eliminado', `Insumo ${id} eliminado`, 'pos');
  };

  const restockInventory = (itemId: string, addedQuantity: number) => {
    setInventory(prev => prev.map(inv => {
      if (inv.id === itemId) {
        return {
          ...inv,
          currentStock: Number((inv.currentStock + addedQuantity).toFixed(2)),
          lastRestockedAt: new Date().toISOString().split('T')[0]
        };
      }
      return inv;
    }));
    triggerLiveEvent('Entrada de Inventario Cocina', `Stock actualizado para insumo ${itemId} (+${addedQuantity})`, 'pos');
  };

  // Operational Supplies (Out of Kitchen)
  const addOperationalSupply = (supplyData: Omit<OperationalSupply, 'id'>): OperationalSupply => {
    const newSupply: OperationalSupply = {
      ...supplyData,
      id: `ops-${Date.now()}`
    };
    setOperationalSupplies(prev => [newSupply, ...prev]);
    triggerLiveEvent('Insumo Operativo Creado', `Nuevo material registrado: ${newSupply.name}`, 'pos');
    return newSupply;
  };

  const updateOperationalSupply = (id: string, updated: Partial<OperationalSupply>) => {
    setOperationalSupplies(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
    triggerLiveEvent('Insumo Operativo Actualizado', `Material ${id} modificado`, 'pos');
  };

  const restockOperationalSupply = (id: string, addedQuantity: number) => {
    setOperationalSupplies(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          currentStock: Number((s.currentStock + addedQuantity).toFixed(2)),
          lastRestockedAt: new Date().toISOString().split('T')[0]
        };
      }
      return s;
    }));
    triggerLiveEvent('Entrada Material Operativo', `Stock reabastecido para ${id} (+${addedQuantity})`, 'pos');
  };

  // Suppliers
  const addSupplier = (supplierData: Omit<Supplier, 'id'>): Supplier => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`
    };
    setSuppliers(prev => [newSupplier, ...prev]);
    triggerLiveEvent('Proveedor Registrado', `Proveedor añadido: ${newSupplier.name} (NIT: ${newSupplier.nit})`, 'pos');
    return newSupplier;
  };

  const updateSupplier = (id: string, updated: Partial<Supplier>) => {
    setSuppliers(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
    triggerLiveEvent('Proveedor Actualizado', `Datos de proveedor ${id} actualizados`, 'pos');
  };

  const deleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
    triggerLiveEvent('Proveedor Eliminado', `Proveedor ${id} eliminado del directorio`, 'pos');
  };

  // Purchase Invoices
  const recordPurchaseInvoice = (invoiceData: Omit<PurchaseInvoice, 'id' | 'createdAt'>): PurchaseInvoice => {
    const newInvoice: PurchaseInvoice = {
      ...invoiceData,
      id: `fac-com-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    // Update stocks automatically and recalculate cost per gram/unit
    newInvoice.items.forEach(item => {
      if (item.supplyType === 'insumo_cocina' && item.supplyId) {
        setInventory(prev => prev.map(inv => {
          if (inv.id === item.supplyId || inv.name.toLowerCase() === item.name.toLowerCase()) {
            const costPerGramOrUnit = computeCostPerGramOrUnit(inv.unit, item.unitCost);
            return {
              ...inv,
              currentStock: Number((inv.currentStock + item.quantity).toFixed(2)),
              unitCost: item.unitCost,
              costPerGramOrUnit,
              lastRestockedAt: newInvoice.date
            };
          }
          return inv;
        }));
      } else if (item.supplyType === 'material_operativo' && item.supplyId) {
        setOperationalSupplies(prev => prev.map(ops => {
          if (ops.id === item.supplyId || ops.name.toLowerCase() === item.name.toLowerCase()) {
            return {
              ...ops,
              currentStock: Number((ops.currentStock + item.quantity).toFixed(2)),
              unitCost: item.unitCost,
              lastRestockedAt: newInvoice.date
            };
          }
          return ops;
        }));
      }
    });

    // Record corresponding expense if paid or pending
    const newExpense: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      voucherNumber: `EG-COM-${newInvoice.invoiceNumber}`,
      category: 'insumos_proveedores',
      description: `Compra Factura ${newInvoice.invoiceNumber} - ${newInvoice.supplierName}`,
      amount: newInvoice.totalAmount,
      taxDeductible: true,
      paidTo: newInvoice.supplierName,
      paidAt: `${newInvoice.date} 12:00:00`,
      approvedBy: newInvoice.receivedBy,
      paymentMethod: (newInvoice.paymentMethod === 'credito_proveedor' ? 'efectivo' : newInvoice.paymentMethod) as PaymentMethod,
      status: newInvoice.paymentStatus === 'paid' ? 'paid' : 'pending_approval',
      supplierId: newInvoice.supplierId,
      supplierName: newInvoice.supplierName,
      supplierNit: newInvoice.supplierNit,
      purchaseInvoiceId: newInvoice.id,
      pendingInvoiceNumber: newInvoice.invoiceNumber
    };
    setExpenses(prev => [newExpense, ...prev]);

    setPurchaseInvoices(prev => [newInvoice, ...prev]);
    sounds.playKitchenChime();
    triggerLiveEvent(
      'Factura de Compra Registrada',
      `Factura ${newInvoice.invoiceNumber} (${newInvoice.supplierName}) por $${newInvoice.totalAmount.toLocaleString('es-CO')} ingresada. Stocks actualizados.`,
      'pos'
    );
    return newInvoice;
  };

  const payPurchaseInvoice = (invoiceId: string, paymentMethod?: string, expenseVoucherNumber?: string) => {
    setPurchaseInvoices(prev => prev.map(inv => {
      if (inv.id === invoiceId) {
        return {
          ...inv,
          paymentStatus: 'paid',
          paymentMethod: (paymentMethod || inv.paymentMethod) as any
        };
      }
      return inv;
    }));
    triggerLiveEvent(
      'Factura Proveedor Pagada',
      `Factura ${invoiceId} saldada ${expenseVoucherNumber ? `(Egreso ${expenseVoucherNumber})` : ''}`,
      'pos'
    );
  };

  // Menu Management & Bulk Import
  const addMenuItem = (itemData: Omit<MenuItem, 'id'>): MenuItem => {
    const newItem: MenuItem = {
      ...itemData,
      id: `m-${Date.now()}`
    };
    setMenu(prev => [newItem, ...prev]);
    triggerLiveEvent('Plato Agregado al Menú', `${newItem.name} ($${newItem.price.toLocaleString()}) añadido a la carta`, 'pos');
    return newItem;
  };

  const updateMenuItem = (id: string, updated: Partial<MenuItem>) => {
    setMenu(prev => prev.map(m => m.id === id ? { ...m, ...updated } : m));
    triggerLiveEvent('Plato Actualizado', `Plato ${id} modificado en carta`, 'pos');
  };

  const bulkAddMenuItems = (items: Omit<MenuItem, 'id'>[]): { addedCount: number; updatedCount: number } => {
    let added = 0;
    let updated = 0;

    setMenu(prevMenu => {
      const nextMenu = [...prevMenu];
      items.forEach(newItem => {
        const existingIdx = nextMenu.findIndex(
          m => (newItem.code && m.code.toLowerCase() === newItem.code.toLowerCase()) ||
               m.name.toLowerCase() === newItem.name.toLowerCase()
        );
        if (existingIdx !== -1) {
          nextMenu[existingIdx] = {
            ...nextMenu[existingIdx],
            ...newItem,
            id: nextMenu[existingIdx].id
          };
          updated++;
        } else {
          nextMenu.push({
            ...newItem,
            id: `m-bulk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
          });
          added++;
        }
      });
      return nextMenu;
    });

    sounds.playKitchenChime();
    triggerLiveEvent(
      'Carga Masiva de Menú Completada',
      `Se procesaron ${items.length} platos (${added} nuevos creados, ${updated} actualizados)`,
      'pos'
    );

    return { addedCount: added, updatedCount: updated };
  };

  const deleteMenuItem = (id: string) => {
    setMenu(prev => prev.filter(m => m.id !== id));
    sounds.playBeep(220, 0.1);
    triggerLiveEvent('Plato Eliminado', `Plato ${id} retirado de la carta gastronómica`, 'pos');
  };

  const bulkAddInventoryItems = (items: Omit<InventoryItem, 'id'>[]): { addedCount: number; updatedCount: number } => {
    let added = 0;
    let updated = 0;

    setInventory(prevInv => {
      const nextInv = [...prevInv];
      items.forEach(newItem => {
        const existingIdx = nextInv.findIndex(
          i => (newItem.code && i.code.toLowerCase() === newItem.code.toLowerCase()) ||
               i.name.toLowerCase() === newItem.name.toLowerCase()
        );
        const costPerGramOrUnit = newItem.costPerGramOrUnit ?? computeCostPerGramOrUnit(newItem.unit, newItem.unitCost);
        if (existingIdx !== -1) {
          nextInv[existingIdx] = {
            ...nextInv[existingIdx],
            ...newItem,
            costPerGramOrUnit,
            id: nextInv[existingIdx].id
          };
          updated++;
        } else {
          nextInv.push({
            ...newItem,
            costPerGramOrUnit,
            id: `inv-bulk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            lastRestockedAt: newItem.lastRestockedAt || new Date().toISOString().split('T')[0]
          });
          added++;
        }
      });
      return nextInv;
    });

    sounds.playKitchenChime();
    triggerLiveEvent(
      'Importación de Insumos Masiva',
      `Se importaron ${items.length} materias primas (${added} nuevos, ${updated} actualizados)`,
      'pos'
    );

    return { addedCount: added, updatedCount: updated };
  };

  const addCustomer = (custData: Omit<Customer, 'id' | 'orderCount' | 'totalSpent'>): Customer => {
    const newCust: Customer = {
      ...custData,
      id: `cust-${Date.now()}`,
      orderCount: 1,
      totalSpent: 0
    };
    setCustomers(prev => [newCust, ...prev]);
    return newCust;
  };

  // Z-Report Generator
  const generateZReport = (cashierName: string, actualCash: number, initialFloat = 200000, notes?: string): ZReportClose => {
    sounds.playKitchenChime();
    const consecutive = `Z-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-01`;
    const gross = completedOrders.reduce((acc, o) => acc + o.total, 0);
    const impoconsumo = completedOrders.reduce((acc, o) => acc + o.taxImpoconsumo, 0);
    const iva = completedOrders.reduce((acc, o) => acc + o.taxIva, 0);
    const tips = completedOrders.reduce((acc, o) => acc + o.tipAmount, 0);
    const cash = completedOrders.filter(o => o.paymentMethod === 'efectivo').reduce((acc, o) => acc + o.total, 0);
    const cards = completedOrders.filter(o => o.paymentMethod === 'datafono').reduce((acc, o) => acc + o.total, 0);
    const transfers = completedOrders.filter(o => o.paymentMethod === 'transferencia_bancolombia' || o.paymentMethod === 'nequi' || o.paymentMethod === 'daviplata').reduce((acc, o) => acc + o.total, 0);

    const expectedCash = initialFloat + cash;
    const diff = actualCash - expectedCash;

    const newZ: ZReportClose = {
      id: `z-${Date.now()}`,
      consecutiveNumber: consecutive,
      branchId: activeBranch.id,
      date: new Date().toLocaleDateString('es-CO'),
      openedAt: '08:00:00',
      closedAt: new Date().toLocaleTimeString('es-CO'),
      cashierName,
      initialCashFloat: initialFloat,
      grossSales: gross,
      discountsTotal: 0,
      netSales: gross - tips,
      taxImpoconsumo8: impoconsumo,
      taxIva19: iva,
      exemptSales: 0,
      voluntaryTips: tips,
      cashSales: cash,
      cardSales: cards,
      transferSales: transfers,
      deliveryPlatformSales: deliveries.reduce((acc, d) => acc + d.total, 0),
      initialInvoiceNumber: `${activeBranch.dianResolution.prefix}${activeBranch.dianResolution.fromNumber}`,
      finalInvoiceNumber: `${activeBranch.dianResolution.prefix}${activeBranch.dianResolution.currentNumber}`,
      totalInvoicesIssued: completedOrders.length,
      electronicInvoicesCount: completedOrders.filter(o => o.requiresElectronicInvoice).length,
      posDocumentsCount: completedOrders.filter(o => !o.requiresElectronicInvoice).length,
      cancelledInvoicesCount: 0,
      expectedCashInDrawer: expectedCash,
      actualCashInDrawer: actualCash,
      cashDifference: diff,
      isBalanced: Math.abs(diff) < 100,
      notes
    };

    setZReports(prev => [newZ, ...prev]);
    triggerLiveEvent('Cierre Z Generado', `Reporte fiscal ${consecutive} cerrado por ${cashierName}`, 'dian');
    return newZ;
  };

  // Auth Functions with Rust Backend & PostgreSQL Validation
  const loginWithPin = async (
    pin: string
  ): Promise<{
    success: boolean;
    message?: string;
    user?: User;
    code?: string;
    sqlState?: string;
    latencyMs?: number;
    dbTelemetry?: {
      rdbms: string;
      sqlState: string;
      orm: string;
      queryExecutionTimeMs: number;
      workerThread: string;
      sqlQuery: string;
    };
  }> => {
    try {
      const response = await fetch('/api/auth/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, branchId: activeBranch.id })
      });

      const data = await response.json();

      if (response.ok && data.success && data.user) {
        const matchedUser: User = data.user;
        setCurrentUser(matchedUser);
        setIsAuthenticated(true);
        setIsTerminalLocked(false);
        try {
          localStorage.setItem('aurora_session_user', JSON.stringify(matchedUser));
          localStorage.setItem('aurora_session_authenticated', 'true');
          if (data.token) {
            localStorage.setItem('aurora_session_token', data.token);
          }
        } catch (e) {
          // ignore
        }
        sounds.playCashRegister();
        triggerLiveEvent(
          'Acceso Autorizado POS (PostgreSQL)',
          `${matchedUser.name} (${matchedUser.roleLabel}) verificado vía Rust Tokio [${data.dbTelemetry?.queryExecutionTimeMs || 1}ms]`,
          'pos'
        );
        if (matchedUser.role === 'mesero') setActiveModule('waiter_orders');
        else if (matchedUser.role === 'cocinero') setActiveModule('kds');
        else if (matchedUser.role === 'repartidor') setActiveModule('deliveries');
        else if (matchedUser.role === 'contador') setActiveModule('reports_z');

        return {
          success: true,
          user: matchedUser,
          dbTelemetry: data.dbTelemetry,
          sqlState: data.sqlState || '00000',
          latencyMs: data.latencyMs || data.dbTelemetry?.queryExecutionTimeMs
        };
      }

      sounds.playError();
      return {
        success: false,
        message: data.message || 'PIN no reconocido en el esquema de PostgreSQL.',
        code: data.code || 'PG_ERR_PIN_NOT_FOUND',
        sqlState: data.sqlState || '28P01',
        latencyMs: data.latencyMs,
        dbTelemetry: data.dbTelemetry
      };
    } catch (err) {
      // Offline fallback: check local user list
      const matchedUser = users.find(u => u.pin === pin);
      if (matchedUser) {
        setCurrentUser(matchedUser);
        setIsAuthenticated(true);
        setIsTerminalLocked(false);
        sounds.playCashRegister();
        return {
          success: true,
          user: matchedUser,
          dbTelemetry: {
            rdbms: 'PostgreSQL 16.2 (Local Cache Replica)',
            sqlState: '00000',
            orm: 'sqlx-postgres offline mode',
            queryExecutionTimeMs: 0.8,
            workerThread: 'client-worker',
            sqlQuery: `SELECT * FROM public.users WHERE pin = '${pin}';`
          }
        };
      }
      sounds.playError();
      return {
        success: false,
        message: 'No fue posible validar el PIN con el servicio de autenticación en PostgreSQL.',
        code: 'PG_ERR_CONNECTION_REFUSED',
        sqlState: '08006'
      };
    }
  };

  const loginWithCredentials = async (
    usernameOrEmail: string,
    passwordOrPin: string,
    branchId?: string
  ): Promise<{
    success: boolean;
    message?: string;
    user?: User;
    code?: string;
    sqlState?: string;
    latencyMs?: number;
    dbTelemetry?: {
      rdbms: string;
      sqlState: string;
      orm: string;
      queryExecutionTimeMs: number;
      workerThread: string;
      sqlQuery: string;
    };
  }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernameOrEmail, password: passwordOrPin, branchId })
      });

      const data = await response.json();

      if (response.ok && data.success && data.user) {
        const matchedUser: User = data.user;
        if (branchId) {
          const branch = tenant.branches.find(b => b.id === branchId);
          if (branch) setActiveBranch(branch);
        }

        setCurrentUser(matchedUser);
        setIsAuthenticated(true);
        setIsTerminalLocked(false);
        try {
          localStorage.setItem('aurora_session_user', JSON.stringify(matchedUser));
          localStorage.setItem('aurora_session_authenticated', 'true');
          if (data.token) {
            localStorage.setItem('aurora_session_token', data.token);
          }
        } catch (e) {
          // ignore
        }
        sounds.playCashRegister();
        triggerLiveEvent(
          'Sesión Iniciada (PostgreSQL Rust Axum)',
          `${matchedUser.name} inició sesión en ${activeBranch.commercialName} [${data.dbTelemetry?.queryExecutionTimeMs || 1}ms]`,
          'pos'
        );
        if (matchedUser.role === 'mesero') setActiveModule('waiter_orders');
        else if (matchedUser.role === 'cocinero') setActiveModule('kds');
        else if (matchedUser.role === 'repartidor') setActiveModule('deliveries');
        else if (matchedUser.role === 'contador') setActiveModule('reports_z');

        return {
          success: true,
          user: matchedUser,
          dbTelemetry: data.dbTelemetry,
          sqlState: data.sqlState || '00000',
          latencyMs: data.latencyMs || data.dbTelemetry?.queryExecutionTimeMs
        };
      }

      sounds.playError();
      return {
        success: false,
        message: data.message || 'Credenciales inválidas en el esquema de PostgreSQL.',
        code: data.code || 'PG_ERR_INVALID_CREDENTIALS',
        sqlState: data.sqlState || '28P01',
        latencyMs: data.latencyMs,
        dbTelemetry: data.dbTelemetry
      };
    } catch (err) {
      // Local fallback in case of network issue
      const cleanUser = usernameOrEmail.trim().toLowerCase();
      const cleanPass = passwordOrPin.trim();

      const matchedUser = users.find(
        u =>
          u.username.toLowerCase() === cleanUser ||
          u.email.toLowerCase() === cleanUser ||
          (u.role === 'superadmin' && (cleanUser === 'admin' || cleanUser === 'admin@auroragastro.co' || cleanUser === 'isaias' || cleanUser === 'isaias@auroragastro.co'))
      );

      if (!matchedUser) {
        sounds.playError();
        return {
          success: false,
          message: 'Usuario o correo electrónico no encontrado en la base de datos.',
          code: 'PG_ERR_USER_NOT_FOUND',
          sqlState: '02000'
        };
      }

      if (matchedUser.pin !== cleanPass) {
        sounds.playError();
        return {
          success: false,
          message: 'Contraseña o PIN incorrecto. Credenciales no autorizadas.',
          code: 'PG_ERR_INVALID_PASSWORD',
          sqlState: '28P01'
        };
      }

      if (branchId) {
        const branch = tenant.branches.find(b => b.id === branchId);
        if (branch) setActiveBranch(branch);
      }

      setCurrentUser(matchedUser);
      setIsAuthenticated(true);
      setIsTerminalLocked(false);
      try {
        localStorage.setItem('aurora_session_user', JSON.stringify(matchedUser));
        localStorage.setItem('aurora_session_authenticated', 'true');
      } catch (e) {
        // ignore
      }
      sounds.playCashRegister();
      triggerLiveEvent(
        'Sesión Iniciada (Cache)',
        `${matchedUser.name} inició sesión en ${activeBranch.commercialName}`,
        'pos'
      );
      if (matchedUser.role === 'mesero') setActiveModule('waiter_orders');
      else if (matchedUser.role === 'cocinero') setActiveModule('kds');
      else if (matchedUser.role === 'repartidor') setActiveModule('deliveries');
      else if (matchedUser.role === 'contador') setActiveModule('reports_z');

      return {
        success: true,
        user: matchedUser,
        dbTelemetry: {
          rdbms: 'PostgreSQL 16.2 (Local Cache Replica)',
          sqlState: '00000',
          orm: 'sqlx-postgres offline mode',
          queryExecutionTimeMs: 1.0,
          workerThread: 'client-worker',
          sqlQuery: `SELECT * FROM public.users WHERE username = '${cleanUser}';`
        }
      };
    }
  };

  const quickLogin = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setIsTerminalLocked(false);
    try {
      localStorage.setItem('aurora_session_user', JSON.stringify(user));
      localStorage.setItem('aurora_session_authenticated', 'true');
    } catch (e) {
      // ignore
    }
    sounds.playCashRegister();
    triggerLiveEvent(
      'Acceso Rápido Demo',
      `Cambiado a perfil: ${user.name} (${user.roleLabel})`,
      'pos'
    );
    if (user.role === 'mesero') setActiveModule('waiter_orders');
    else if (user.role === 'cocinero') setActiveModule('kds');
    else if (user.role === 'repartidor') setActiveModule('deliveries');
    else if (user.role === 'contador') setActiveModule('reports_z');
  };

  const lockTerminal = () => {
    setIsTerminalLocked(true);
    sounds.playBeep(440, 0.08);
    triggerLiveEvent('Terminal Bloqueado', 'Terminal puesto en espera para cambio de guardia', 'pos');
  };

  const unlockTerminal = async (pin: string): Promise<{ success: boolean; message?: string }> => {
    // Only the current locked user or an active administrator can unlock
    if (currentUser && currentUser.pin === pin) {
      setIsTerminalLocked(false);
      sounds.playCashRegister();
      triggerLiveEvent('Terminal Desbloqueado', `${currentUser.name} desbloqueó la terminal`, 'pos');
      return { success: true };
    }

    // Supervisor override: an admin or superadmin can unlock with their own PIN
    const supervisorMatch = users.find(u => (u.role === 'admin' || u.role === 'superadmin') && u.pin === pin);
    if (supervisorMatch) {
      setCurrentUser(supervisorMatch);
      setIsTerminalLocked(false);
      sounds.playCashRegister();
      triggerLiveEvent('Terminal Desbloqueado (Supervisor)', `${supervisorMatch.name} autorizó desbloqueo`, 'pos');
      return { success: true };
    }

    sounds.playError();
    return { success: false, message: 'PIN incorrecto. Ingrese su PIN de usuario o autorización de supervisor.' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setIsTerminalLocked(false);
    setCurrentUser(null);
    try {
      localStorage.setItem('aurora_session_authenticated', 'false');
      localStorage.removeItem('aurora_session_user');
    } catch (e) {
      // ignore
    }
    sounds.playBeep(330, 0.1);
    triggerLiveEvent('Sesión Cerrada', 'Usuario cerró sesión en el sistema', 'pos');
  };

  const switchUser = async (userId: string, pin?: string): Promise<{ success: boolean; message?: string }> => {
    const user = users.find(u => u.id === userId);
    if (!user) return { success: false, message: 'Usuario no encontrado' };
    if (pin && user.pin !== pin) {
      sounds.playError();
      return { success: false, message: 'PIN incorrecto para este usuario' };
    }
    quickLogin(user);
    return { success: true };
  };

  const registerRestaurantTenant = async (payload: TenantRegistrationPayload): Promise<{
    success: boolean;
    message?: string;
    tenant?: TenantConfig;
    user?: User;
    license?: LicenseSerialCertificate;
    error?: string;
  }> => {
    try {
      const response = await fetch('/api/auth/register-restaurant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        if (data.tenant) setTenant(data.tenant);
        if (data.tenant?.branches?.[0]) setActiveBranch(data.tenant.branches[0]);
        if (data.license) setActiveLicense(data.license);
        if (data.user) {
          setUsers(prev => [data.user, ...prev]);
          setCurrentUser(data.user);
          setIsAuthenticated(true);
          setIsTerminalLocked(false);
          try {
            localStorage.setItem('aurora_session_user', JSON.stringify(data.user));
            localStorage.setItem('aurora_session_authenticated', 'true');
            if (data.token) localStorage.setItem('aurora_session_token', data.token);
          } catch (e) {
            // ignore
          }
        }
        sounds.playCashRegister();
        triggerLiveEvent(
          'Nuevo Restaurante Provisionado',
          `${payload.companyName} activado con Serial: ${data.license?.serial}`,
          'pos'
        );
        return {
          success: true,
          message: data.message,
          tenant: data.tenant,
          user: data.user,
          license: data.license
        };
      }

      // Offline fallback: generate locally
      const license = generateClientLicenseSerial(
        payload.companyName,
        payload.adminEmail,
        payload.selectedModules,
        payload.monthlyFeeUsd
      );

      const tenantSlug = payload.companyName.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 12);
      const tenantId = `tenant-${tenantSlug}-${Math.random().toString(36).substring(2, 6)}`;
      const branchId = `branch-${tenantSlug}-01`;

      const newTenant: TenantConfig = {
        id: tenantId,
        companyName: payload.companyName,
        nit: payload.nit || '901.000.000-1',
        contactEmail: payload.adminEmail,
        plan: payload.selectedModules.length > 6 ? 'enterprise_multi_chain' : 'pro_gastronomic',
        licenseStatus: 'active',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        branches: [
          {
            id: branchId,
            tenantId,
            name: `${payload.companyName} - Sede Principal`,
            nit: payload.nit || '901.000.000-1',
            dv: '1',
            commercialName: payload.companyName,
            address: 'Calle Principal #10-20',
            city: payload.city || 'Medellín',
            phone: payload.phone || '+57 300 000 0000',
            printerPaperWidth: '80mm',
            autoKickCashDrawer: true,
            autoCutPaper: true,
            dianResolution: {
              prefix: 'FE',
              fromNumber: 1,
              toNumber: 50000,
              currentNumber: 1,
              resolutionNumber: '18764000001',
              resolutionDate: '2026-01-01',
              validUntil: '2027-12-31',
              technicalKey: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
              softwareId: 'a3b89012-4411-44bb-8822-ccddeeff0011',
              softwarePin: '99881',
              environment: 'produccion'
            },
            activeModules: payload.selectedModules
          }
        ]
      };

      const newUser: User = {
        id: `usr-${Date.now().toString(36)}`,
        name: payload.adminName || 'Administrador',
        username: payload.adminEmail.split('@')[0],
        email: payload.adminEmail,
        role: 'superadmin',
        roleLabel: `Propietario / Admin (${payload.companyName})`,
        pin: (payload as any).password?.trim() || '8942',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        branchId,
        phone: payload.phone,
        badgeCode: 'AUR-001',
        permissions: payload.selectedModules
      };

      setTenant(newTenant);
      setActiveBranch(newTenant.branches[0]);
      setActiveLicense(license);
      setUsers(prev => [newUser, ...prev]);
      setCurrentUser(newUser);
      setIsAuthenticated(true);
      setIsTerminalLocked(false);
      sounds.playCashRegister();

      return {
        success: true,
        message: 'Restaurante registrado con éxito',
        tenant: newTenant,
        user: newUser,
        license
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error al registrar restaurante'
      };
    }
  };

  const isModuleAllowed = useCallback((mod: ModuleType): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'superadmin') return true;
    const allowed = getUserAllowedModules(currentUser);
    return allowed.includes(mod);
  }, [currentUser]);

  const allowedModules = useMemo(() => {
    return getUserAllowedModules(currentUser);
  }, [currentUser]);

  // Auto-sync / Route protection: if current user is not allowed in activeModule, switch to their primary default
  useEffect(() => {
    if (isAuthenticated && currentUser && allowedModules.length > 0) {
      if (!isModuleAllowed(activeModule)) {
        const defaultMod = getDefaultModuleForUser(currentUser);
        setActiveModule(defaultMod);
      }
    }
  }, [currentUser, isAuthenticated, allowedModules, activeModule, isModuleAllowed]);

  const saveUser = useCallback((userData: Partial<User> & { name: string; username: string; role: UserRole; pin: string }): User => {
    const existingIndex = users.findIndex(u => (userData.id && u.id === userData.id) || u.username.toLowerCase() === userData.username.toLowerCase());
    let updatedUser: User;

    const roleLabelMap: Record<UserRole, string> = {
      superadmin: 'SuperAdmin SaaS & Propietario',
      admin: 'Administrador de Sede',
      contador: 'Contador / Auditor Fiscal & Control de Inventarios',
      cajero: 'Cajero Principal & Facturación',
      mesero: 'Mesero & Comandero',
      cocinero: 'Cocinero & Jefe de Partida',
      repartidor: 'Repartidor / Motorizado'
    };

    if (existingIndex >= 0) {
      const existing = users[existingIndex];
      updatedUser = {
        ...existing,
        ...userData,
        roleLabel: userData.roleLabel || (userData.role ? roleLabelMap[userData.role] : existing.roleLabel),
        permissions: userData.permissions || existing.permissions || getUserAllowedModules(existing)
      };
      setUsers(prev => {
        const next = [...prev];
        next[existingIndex] = updatedUser;
        try {
          localStorage.setItem('aurora_users_db', JSON.stringify(next));
        } catch (e) {
          // ignore
        }
        return next;
      });
    } else {
      const newId = userData.id || `usr-${Date.now().toString(36)}`;
      const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

      updatedUser = {
        id: newId,
        name: userData.name,
        username: userData.username.trim().toLowerCase(),
        email: userData.email || `${userData.username.trim().toLowerCase()}@${tenant.companyName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'auroragastro'}.co`,
        role: userData.role,
        roleLabel: userData.roleLabel || roleLabelMap[userData.role] || 'Personal',
        pin: userData.pin,
        avatar: userData.avatar || defaultAvatar,
        branchId: userData.branchId || activeBranch.id,
        phone: userData.phone || '+57 300 000 0000',
        badgeCode: userData.badgeCode || `AUR-${Math.floor(100 + Math.random() * 900)}`,
        permissions: userData.permissions || getUserAllowedModules({ role: userData.role } as User)
      };

      setUsers(prev => {
        const next = [updatedUser, ...prev];
        try {
          localStorage.setItem('aurora_users_db', JSON.stringify(next));
        } catch (e) {
          // ignore
        }
        return next;
      });
    }

    if (currentUser && (currentUser.id === updatedUser.id || currentUser.username === updatedUser.username)) {
      setCurrentUser(updatedUser);
      try {
        localStorage.setItem('aurora_session_user', JSON.stringify(updatedUser));
      } catch (e) {
        // ignore
      }
    }

    sounds.playCashRegister();
    triggerLiveEvent(
      'Personal & Permisos (RBAC)',
      `Actualizado: ${updatedUser.name} (${updatedUser.roleLabel}) con ${updatedUser.permissions?.length || 0} módulos`,
      'pos'
    );
    return updatedUser;
  }, [users, currentUser, activeBranch.id, tenant.companyName]);

  const updateUserPermissions = useCallback((userId: string, permissions: ModuleType[]) => {
    setUsers(prev => {
      const next = prev.map(u => u.id === userId ? { ...u, permissions } : u);
      try {
        localStorage.setItem('aurora_users_db', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });

    if (currentUser?.id === userId) {
      const updatedCurrent = { ...currentUser, permissions };
      setCurrentUser(updatedCurrent);
      try {
        localStorage.setItem('aurora_session_user', JSON.stringify(updatedCurrent));
      } catch (e) {
        // ignore
      }
    }

    sounds.playBeep();
    triggerLiveEvent('Permisos RBAC Modificados', `Permisos actualizados para usuario ID ${userId}`, 'pos');
  }, [currentUser]);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => {
      const next = prev.filter(u => u.id !== userId);
      try {
        localStorage.setItem('aurora_users_db', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep(220, 0.1);
    triggerLiveEvent('Usuario Desvinculado', `Empleado ID ${userId} eliminado de la sucursal`, 'pos');
  }, []);

  // ----------------------------------------------------
  // Global Administration, Security Whitelist & Email Config Handlers
  // ----------------------------------------------------
  const updateSecurityConfig = useCallback((updated: Partial<SecurityPolicyConfig>) => {
    setSecurityConfig(prev => {
      const next = { ...prev, ...updated };
      try {
        localStorage.setItem('aurora_security_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep();
    triggerLiveEvent('Seguridad Global Modificada', 'Políticas de lista blanca o 2FA actualizadas', 'pos');
  }, []);

  const addWhitelistRule = useCallback((rule: Omit<WhitelistRule, 'id' | 'addedAt'>): WhitelistRule => {
    const newRule: WhitelistRule = {
      ...rule,
      id: `wl-${Date.now()}`,
      addedAt: new Date().toISOString().split('T')[0]
    };
    setSecurityConfig(prev => {
      const next = {
        ...prev,
        whitelistRules: [newRule, ...prev.whitelistRules]
      };
      try {
        localStorage.setItem('aurora_security_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep();
    triggerLiveEvent('Regla de Red Agregada', `Acceso autorizado: ${newRule.label} (${newRule.value})`, 'pos');
    return newRule;
  }, []);

  const updateWhitelistRule = useCallback((id: string, updated: Partial<WhitelistRule>) => {
    setSecurityConfig(prev => {
      const next = {
        ...prev,
        whitelistRules: prev.whitelistRules.map(r => r.id === id ? { ...r, ...updated } : r)
      };
      try {
        localStorage.setItem('aurora_security_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep();
  }, []);

  const deleteWhitelistRule = useCallback((id: string) => {
    setSecurityConfig(prev => {
      const next = {
        ...prev,
        whitelistRules: prev.whitelistRules.filter(r => r.id !== id)
      };
      try {
        localStorage.setItem('aurora_security_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep(220, 0.1);
    triggerLiveEvent('Regla de Red Eliminada', `Regla ID ${id} revocada del firewall local`, 'pos');
  }, []);

  const updateEmailReportsConfig = useCallback((updated: Partial<EmailReportsConfig>) => {
    setEmailReportsConfig(prev => {
      const next = { ...prev, ...updated };
      try {
        localStorage.setItem('aurora_email_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep();
    triggerLiveEvent('Configuración de Reportes', 'Parámetros de correo electrónico actualizados', 'pos');
  }, []);

  const addEmailRecipient = useCallback((recipient: Omit<EmailRecipient, 'id'>): EmailRecipient => {
    const newRec: EmailRecipient = {
      ...recipient,
      id: `rec-${Date.now()}`
    };
    setEmailReportsConfig(prev => {
      const next = {
        ...prev,
        recipients: [...prev.recipients, newRec]
      };
      try {
        localStorage.setItem('aurora_email_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep();
    triggerLiveEvent('Destinatario de Reportes Agregado', `${newRec.name} <${newRec.email}>`, 'pos');
    return newRec;
  }, []);

  const updateEmailRecipient = useCallback((id: string, updated: Partial<EmailRecipient>) => {
    setEmailReportsConfig(prev => {
      const next = {
        ...prev,
        recipients: prev.recipients.map(r => r.id === id ? { ...r, ...updated } : r)
      };
      try {
        localStorage.setItem('aurora_email_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep();
  }, []);

  const deleteEmailRecipient = useCallback((id: string) => {
    setEmailReportsConfig(prev => {
      const next = {
        ...prev,
        recipients: prev.recipients.filter(r => r.id !== id)
      };
      try {
        localStorage.setItem('aurora_email_config', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
    sounds.playBeep(220, 0.1);
  }, []);

  const sendTestEmailReport = useCallback(async (reportType: string, recipientEmail?: string): Promise<{ success: boolean; message: string; previewHtml?: string }> => {
    sounds.playKitchenChime();
    const target = recipientEmail || emailReportsConfig.recipients.filter(r => r.isActive).map(r => r.email).join(', ') || 'gerencia@auroragastro.co';
    
    // Simulate real report transmission
    await new Promise(r => setTimeout(r, 600));

    triggerLiveEvent(
      'Reporte Fiscal Transmitido',
      `Envío exitoso de reporte "${reportType}" a destinatarios: ${target}`,
      'dian'
    );

    return {
      success: true,
      message: `Reporte de ${reportType} transmitido exitosamente por el servidor SMTP a: ${target}`
    };
  }, [emailReportsConfig]);

  return (
    <AuroraContext.Provider
      value={{
        activeModule,
        setActiveModule,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        toggleMobileMenu,
        tenant,
        activeBranch,
        setActiveBranch,
        updateBranchPrinterWidth,
        registerRestaurantTenant,
        activeLicense,
        setActiveLicense,

        // Auth & RBAC
        users,
        currentUser,
        isAuthenticated,
        isTerminalLocked,
        loginWithPin,
        loginWithCredentials,
        quickLogin,
        lockTerminal,
        unlockTerminal,
        logout,
        switchUser,
        isModuleAllowed,
        allowedModules,
        saveUser,
        updateUserPermissions,
        deleteUser,

        cartItems,
        addToCart,
        updateCartItemQuantity,
        removeFromCart,
        clearCart,
        activeTable,
        setActiveTable,
        includeTip,
        setIncludeTip,
        discountPercent,
        setDiscountPercent,
        cartSubtotal,
        cartTaxImpoconsumo,
        cartTaxIva,
        cartTipAmount,
        cartDiscountAmount,
        cartTotal,

        checkoutOrder,
        sendDianEmail,
        sendComandaToKitchen,
        parkCurrentOrder,
        parkedOrders,
        resumeParkedOrder,
        deleteParkedOrder,
        completedOrders,

        tables,
        updateTableStatus,
        updateTableGuestsCount,

        kdsItems,
        updateKdsItemStatus,
        bumpEntireKdsOrder,

        deliveries,
        createDeliveryOrder,
        updateDeliveryStatus,
        cancelDeliveryOrder,

        waiterShifts,
        activeShift,
        openWaiterShift,
        closeWaiterShift,

        expenses,
        addExpense,

        inventory,
        operationalSupplies,
        menu,
        suppliers,
        purchaseInvoices,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        restockInventory,
        addOperationalSupply,
        updateOperationalSupply,
        restockOperationalSupply,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        recordPurchaseInvoice,
        payPurchaseInvoice,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        bulkAddMenuItems,
        bulkAddInventoryItems,
        customers,
        addCustomer,
        drivers,

        // Global Administration, Security & Email Reports
        securityConfig,
        updateSecurityConfig,
        addWhitelistRule,
        updateWhitelistRule,
        deleteWhitelistRule,
        emailReportsConfig,
        updateEmailReportsConfig,
        addEmailRecipient,
        updateEmailRecipient,
        deleteEmailRecipient,
        sendTestEmailReport,

        zReports,
        generateZReport,

        viewingReceiptOrder,
        setViewingReceiptOrder,
        viewingXmlOrder,
        setViewingXmlOrder,

        liveEvents,
        triggerLiveEvent
      }}
    >
      {children}
    </AuroraContext.Provider>
  );
};

export const useAurora = () => {
  const context = useContext(AuroraContext);
  if (!context) {
    throw new Error('useAurora must be used within an AuroraProvider');
  }
  return context;
};
