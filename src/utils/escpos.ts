/**
 * Thermal ESC/POS Binary & ASCII Builder
 * Supports 58mm (32 cols) and 80mm (48 cols) Receipt Generation
 */

import { PosOrder, BranchConfig } from '../types';
import QRCode from 'qrcode';

export interface EscPosFormattedOutput {
  widthMm: '58mm' | '80mm';
  columnWidth: number;
  lines: string[];
  rawText: string;
  hexBytesPreview: string;
  qrDataUrl?: string;
}

export function formatCurrencyCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

function padLine(left: string, right: string, width: number): string {
  const spaceNeeded = width - left.length - right.length;
  if (spaceNeeded <= 0) {
    return left.substring(0, width - right.length - 1) + ' ' + right;
  }
  return left + ' '.repeat(spaceNeeded) + right;
}

function centerText(text: string, width: number): string {
  if (text.length >= width) return text.substring(0, width);
  const leftPad = Math.floor((width - text.length) / 2);
  return ' '.repeat(leftPad) + text;
}

function divider(width: number, char = '-'): string {
  return char.repeat(width);
}

export async function generateEscPosReceipt(
  order: PosOrder,
  branch: BranchConfig,
  paperWidth: '58mm' | '80mm' = '80mm'
): Promise<EscPosFormattedOutput> {
  const colWidth = paperWidth === '58mm' ? 32 : 48;
  const lines: string[] = [];

  // Header
  lines.push(centerText(branch.commercialName.toUpperCase(), colWidth));
  lines.push(centerText(`NIT: ${branch.nit}-${branch.dv}`, colWidth));
  lines.push(centerText(branch.address, colWidth));
  lines.push(centerText(`TEL: ${branch.phone} - ${branch.city}`, colWidth));
  lines.push(divider(colWidth, '='));

  // DIAN Resolution Header
  const res = branch.dianResolution;
  const isFE = order.requiresElectronicInvoice;
  const docTitle = isFE ? 'FACTURA ELECTRONICA DE VENTA' : 'DOCUMENTO EQUIVALENTE POS';
  lines.push(centerText(docTitle, colWidth));
  lines.push(centerText(`NUMERO: ${order.dianInvoiceNumber || `${res.prefix}${res.currentNumber}`}`, colWidth));
  lines.push(centerText(`Res. DIAN No. ${res.resolutionNumber}`, colWidth));
  lines.push(centerText(`Vigencia: ${res.resolutionDate} al ${res.validUntil}`, colWidth));
  lines.push(centerText(`Rango: ${res.prefix}${res.fromNumber} al ${res.prefix}${res.toNumber}`, colWidth));
  lines.push(divider(colWidth));

  // Order Details
  const now = new Date(order.createdAt);
  lines.push(padLine(`FECHA: ${now.toLocaleDateString('es-CO')}`, `HORA: ${now.toLocaleTimeString('es-CO')}`, colWidth));
  if (order.tableName) {
    lines.push(padLine(`MESA: ${order.tableName}`, `MESERO: ${order.waiterName || 'Caja'}`, colWidth));
  } else if (order.orderType === 'delivery') {
    lines.push(centerText('*** SERVICIO A DOMICILIO ***', colWidth));
  } else {
    lines.push(centerText('*** VENTA RAPIDA / MOSTRADOR ***', colWidth));
  }

  // Customer info if available
  if (order.customer && order.customer.documentNumber) {
    lines.push(divider(colWidth, '.'));
    lines.push(`CLIENTE: ${order.customer.fullName}`);
    lines.push(`DOC: ${order.customer.documentType} ${order.customer.documentNumber}`);
    if (order.customer.email) lines.push(`EMAIL: ${order.customer.email}`);
  }

  lines.push(divider(colWidth, '='));
  lines.push(padLine('CANT DESCRIPCION', 'TOTAL', colWidth));
  lines.push(divider(colWidth, '-'));

  // Items
  for (const item of order.items) {
    const itemTotal = formatCurrencyCOP(item.unitPrice * item.quantity);
    const itemHeader = `${item.quantity}x ${item.name}`;
    lines.push(padLine(itemHeader, itemTotal, colWidth));
    if (item.notes) {
      lines.push(`   * NOTA: ${item.notes}`);
    }
  }

  lines.push(divider(colWidth, '='));

  // Totals
  lines.push(padLine('SUBTOTAL:', formatCurrencyCOP(order.subtotal), colWidth));
  if (order.taxImpoconsumo > 0) {
    lines.push(padLine('IMPOCONSUMO (8%):', formatCurrencyCOP(order.taxImpoconsumo), colWidth));
  }
  if (order.taxIva > 0) {
    lines.push(padLine('IVA (19%):', formatCurrencyCOP(order.taxIva), colWidth));
  }
  if (order.discountAmount > 0) {
    lines.push(padLine('DESCUENTO:', `-${formatCurrencyCOP(order.discountAmount)}`, colWidth));
  }
  if (order.tipAmount > 0) {
    lines.push(padLine('PROPINA VOLUNTARIA (10%):', formatCurrencyCOP(order.tipAmount), colWidth));
  }

  lines.push(divider(colWidth, '='));
  lines.push(padLine('TOTAL A PAGAR:', formatCurrencyCOP(order.total), colWidth));
  lines.push(divider(colWidth, '='));

  // Payment Breakdown
  const methodLabel = order.paymentMethod?.toUpperCase() || 'EFECTIVO';
  lines.push(padLine(`MEDIO PAGO: ${methodLabel}`, formatCurrencyCOP(order.amountPaid || order.total), colWidth));
  if (order.changeDue && order.changeDue > 0) {
    lines.push(padLine('CAMBIO / VUELTO:', formatCurrencyCOP(order.changeDue), colWidth));
  }

  lines.push(divider(colWidth, '-'));

  // CUFE / CUDE
  if (order.dianCufe) {
    const codeName = isFE ? 'CUFE' : 'CUDE';
    lines.push(centerText(`${codeName}:`, colWidth));
    // Chunk CUFE into multiple lines for receipt width
    const chunkSize = colWidth - 4;
    for (let i = 0; i < order.dianCufe.length; i += chunkSize) {
      lines.push(centerText(order.dianCufe.substring(i, i + chunkSize), colWidth));
    }
    lines.push(divider(colWidth, '-'));
  }

  // Footer & Software Provider
  lines.push(centerText('Software Proveedor Tecnologico:', colWidth));
  lines.push(centerText('AURORA OS SAS - NIT 901.442.883-1', colWidth));
  lines.push(centerText('www.aurora-os.co - Soporte DIAN', colWidth));
  lines.push(centerText('¡GRACIAS POR SU COMPRA!', colWidth));

  const rawText = lines.join('\n');

  // Generate QR
  let qrDataUrl: string | undefined;
  try {
    const qrPayload = order.dianQrCode || `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${order.dianCufe || 'AURORA-SIM-CUFE'}`;
    qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: paperWidth === '58mm' ? 140 : 180,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' }
    });
  } catch (err) {
    console.error('QR generation error', err);
  }

  // Mock ESC/POS binary stream preview (ESC @, ESC a 1, ESC !, GS V 66 0, etc.)
  const hexBytesPreview = [
    '1B 40', // ESC @ (Initialize)
    '1B 61 01', // ESC a 1 (Center)
    '1B 45 01', // ESC E 1 (Bold On)
    '41 55 52 4F 52 41 20 4F 53', // "AURORA OS"
    '0A', // LF
    '1B 45 00', // ESC E 0 (Bold Off)
    '1B 61 00', // ESC a 0 (Left align)
    '1D 56 42 00', // GS V 66 0 (Paper Cut)
    branch.autoKickCashDrawer ? '1B 70 00 19 FA' : '' // ESC p 0 25 250 (Drawer Pulse)
  ].filter(Boolean).join(' ');

  return {
    widthMm: paperWidth,
    columnWidth: colWidth,
    lines,
    rawText,
    hexBytesPreview,
    qrDataUrl
  };
}

export interface SalesReportFilterOptions {
  title?: string;
  reportType: 'sales_detail' | 'report_x' | 'close_z';
  cashierName?: string;
  initialFloat?: number;
  physicalCash?: number;
  notes?: string;
  includeItemBreakdown?: boolean;
  includeInvoiceList?: boolean;
}

export function generateEscPosSalesReport(
  orders: PosOrder[],
  branch: BranchConfig,
  paperWidth: '58mm' | '80mm' = '80mm',
  options: SalesReportFilterOptions = { reportType: 'sales_detail' }
): EscPosFormattedOutput {
  const colWidth = paperWidth === '58mm' ? 32 : 48;
  const lines: string[] = [];

  // Totals calculations
  const totalGross = orders.reduce((sum, o) => sum + o.total, 0);
  const totalImpoconsumo = orders.reduce((sum, o) => sum + (o.taxImpoconsumo || 0), 0);
  const totalIva = orders.reduce((sum, o) => sum + (o.taxIva || 0), 0);
  const totalTips = orders.reduce((sum, o) => sum + (o.tipAmount || 0), 0);
  const totalDiscounts = orders.reduce((sum, o) => sum + (o.discountAmount || 0), 0);
  const totalNet = totalGross - totalImpoconsumo - totalIva - totalTips;

  // Payments calculations
  const cashOrders = orders.filter(o => o.paymentMethod === 'efectivo');
  const cardOrders = orders.filter(o => o.paymentMethod === 'datafono');
  const transferOrders = orders.filter(o => o.paymentMethod === 'transferencia_bancolombia' || o.paymentMethod === 'nequi' || o.paymentMethod === 'daviplata');

  const totalCash = cashOrders.reduce((sum, o) => sum + o.total, 0);
  const totalCards = cardOrders.reduce((sum, o) => sum + o.total, 0);
  const totalTransfers = transferOrders.reduce((sum, o) => sum + o.total, 0);

  // Channels
  const dineInOrders = orders.filter(o => o.orderType === 'dine_in');
  const takeawayOrders = orders.filter(o => o.orderType === 'takeout');
  const deliveryOrders = orders.filter(o => o.orderType === 'delivery');

  // Item consolidation
  const itemMap = new Map<string, { name: string; quantity: number; total: number; unitPrice: number }>();
  orders.forEach(o => {
    o.items.forEach(it => {
      const key = it.menuItemId || it.name;
      const existing = itemMap.get(key);
      if (existing) {
        existing.quantity += it.quantity;
        existing.total += it.unitPrice * it.quantity;
      } else {
        itemMap.set(key, {
          name: it.name,
          quantity: it.quantity,
          total: it.unitPrice * it.quantity,
          unitPrice: it.unitPrice
        });
      }
    });
  });
  const consolidatedItems = Array.from(itemMap.values()).sort((a, b) => b.total - a.total);

  // Consecutive numbers
  const invoiceNumbers = orders
    .map(o => o.dianInvoiceNumber || o.orderNumber)
    .filter(Boolean);
  const firstDoc = invoiceNumbers[0] || `${branch.dianResolution.prefix}0001`;
  const lastDoc = invoiceNumbers[invoiceNumbers.length - 1] || `${branch.dianResolution.prefix}${branch.dianResolution.currentNumber}`;

  // 1. HEADER
  lines.push(centerText(branch.commercialName.toUpperCase(), colWidth));
  lines.push(centerText(`NIT: ${branch.nit}-${branch.dv}`, colWidth));
  lines.push(centerText(branch.address, colWidth));
  lines.push(centerText(`TEL: ${branch.phone} - ${branch.city}`, colWidth));
  lines.push(divider(colWidth, '='));

  // 2. REPORT TITLE
  let title = options.title;
  if (!title) {
    if (options.reportType === 'report_x') title = 'REPORTE X - ARQUEO PARCIAL';
    else if (options.reportType === 'close_z') title = 'CIERRE Z - FISCAL DIARIO';
    else title = 'DETALLADO DE VENTAS POS';
  }
  lines.push(centerText(title, colWidth));
  lines.push(centerText('SISTEMA POS GASTRONOMICO', colWidth));
  lines.push(divider(colWidth, '-'));

  // 3. METADATA
  const now = new Date();
  lines.push(padLine(`FECHA: ${now.toLocaleDateString('es-CO')}`, `HORA: ${now.toLocaleTimeString('es-CO')}`, colWidth));
  lines.push(padLine(`SUCURSAL: ${branch.name}`, `CAJA: CAJA-01`, colWidth));
  lines.push(padLine(`CAJERO: ${options.cashierName || 'VALENTINA RIOS'}`, `TURNO: DIA`, colWidth));
  lines.push(padLine(`RANGO DOCS:`, `${firstDoc} - ${lastDoc}`, colWidth));
  lines.push(padLine(`TRANSACCIONES:`, `${orders.length} TICKETS`, colWidth));
  lines.push(divider(colWidth, '='));

  // 4. FINANCIAL SUMMARY
  lines.push(centerText('--- RESUMEN FINANCIERO ---', colWidth));
  lines.push(padLine('BASE GRAVABLE (NETO):', formatCurrencyCOP(totalNet), colWidth));
  lines.push(padLine('IMPOCONSU (8% DIAN):', formatCurrencyCOP(totalImpoconsumo), colWidth));
  if (totalIva > 0) {
    lines.push(padLine('IVA (19% DIAN):', formatCurrencyCOP(totalIva), colWidth));
  }
  if (totalDiscounts > 0) {
    lines.push(padLine('DESCUENTOS (-):', `-${formatCurrencyCOP(totalDiscounts)}`, colWidth));
  }
  lines.push(padLine('PROPINA VOLUNTARIA (10%):', formatCurrencyCOP(totalTips), colWidth));
  lines.push(divider(colWidth, '-'));
  lines.push(padLine('TOTAL VENTAS BRUTAS:', formatCurrencyCOP(totalGross), colWidth));
  lines.push(divider(colWidth, '='));

  // 5. PAYMENT METHODS BREAKDOWN
  lines.push(centerText('--- MEDIOS DE PAGO & RECAUDO ---', colWidth));
  lines.push(padLine(`EFECTIVO (${cashOrders.length}):`, formatCurrencyCOP(totalCash), colWidth));
  lines.push(padLine(`DATAFONOS/TARJ (${cardOrders.length}):`, formatCurrencyCOP(totalCards), colWidth));
  lines.push(padLine(`TRANSF/QR (${transferOrders.length}):`, formatCurrencyCOP(totalTransfers), colWidth));
  lines.push(divider(colWidth, '-'));
  lines.push(padLine('TOTAL RECAUDADO:', formatCurrencyCOP(totalCash + totalCards + totalTransfers), colWidth));
  lines.push(divider(colWidth, '='));

  // 6. CHANNELS BREAKDOWN
  lines.push(centerText('--- CANALES DE VENTA ---', colWidth));
  lines.push(padLine(`SALON/MESAS (${dineInOrders.length}):`, formatCurrencyCOP(dineInOrders.reduce((s, o) => s + o.total, 0)), colWidth));
  lines.push(padLine(`LLEVAR/MOSTRADOR (${takeawayOrders.length}):`, formatCurrencyCOP(takeawayOrders.reduce((s, o) => s + o.total, 0)), colWidth));
  lines.push(padLine(`DOMICILIOS (${deliveryOrders.length}):`, formatCurrencyCOP(deliveryOrders.reduce((s, o) => s + o.total, 0)), colWidth));
  lines.push(divider(colWidth, '='));

  // 7. CASH COUNT / ARQUEO (If Report X or Close Z)
  if (options.initialFloat !== undefined || options.physicalCash !== undefined) {
    const float = options.initialFloat || 0;
    const physical = options.physicalCash || 0;
    const expected = float + totalCash;
    const difference = physical - expected;

    lines.push(centerText('--- ARQUEO FISICO DE CAJA ---', colWidth));
    lines.push(padLine('BASE INICIAL DE CAJA:', formatCurrencyCOP(float), colWidth));
    lines.push(padLine('(+) VENTAS EFECTIVO:', formatCurrencyCOP(totalCash), colWidth));
    lines.push(padLine('(=) EFECTIVO ESPERADO:', formatCurrencyCOP(expected), colWidth));
    lines.push(padLine('EFECTIVO CONTADO:', formatCurrencyCOP(physical), colWidth));
    lines.push(divider(colWidth, '-'));
    const diffLabel = difference === 0 ? 'DIFERENCIA: CUADRADA ($0)' : difference > 0 ? `SOBRANTE (+): ${formatCurrencyCOP(difference)}` : `FALTANTE (-): ${formatCurrencyCOP(difference)}`;
    lines.push(centerText(diffLabel, colWidth));
    lines.push(divider(colWidth, '='));
  }

  // 8. ITEMIZED SALES BREAKDOWN (Consolidated Products)
  if (options.includeItemBreakdown !== false && consolidatedItems.length > 0) {
    lines.push(centerText('--- DETALLADO DE PRODUCTOS ---', colWidth));
    if (paperWidth === '58mm') {
      lines.push(padLine('CANT DESCRIPCION', 'VALOR', colWidth));
    } else {
      lines.push(padLine('CANT  DESCRIPCION', 'TOTAL', colWidth));
    }
    lines.push(divider(colWidth, '-'));

    for (const item of consolidatedItems) {
      const qtyStr = `${item.quantity}x`.padEnd(5);
      const totalStr = formatCurrencyCOP(item.total);
      const maxDescLen = colWidth - qtyStr.length - totalStr.length - 1;
      const descStr = item.name.length > maxDescLen ? item.name.substring(0, maxDescLen) : item.name;
      lines.push(padLine(`${qtyStr}${descStr}`, totalStr, colWidth));
    }
    lines.push(divider(colWidth, '='));
  }

  // 9. INVOICE / TICKET LIST
  if (options.includeInvoiceList && orders.length > 0) {
    lines.push(centerText('--- LISTA DE COMPROBANTES ---', colWidth));
    if (paperWidth === '58mm') {
      lines.push(padLine('DOC/HORA', 'TOTAL', colWidth));
    } else {
      lines.push(padLine('COMPROBANTE / CANAL / HORA', 'TOTAL', colWidth));
    }
    lines.push(divider(colWidth, '-'));

    for (const ord of orders) {
      const doc = ord.dianInvoiceNumber || ord.orderNumber;
      const time = new Date(ord.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
      const channel = ord.tableName ? ord.tableName : ord.orderType === 'delivery' ? 'DOM' : 'POS';
      const tot = formatCurrencyCOP(ord.total);

      if (paperWidth === '58mm') {
        lines.push(padLine(`${doc} ${time}`, tot, colWidth));
        lines.push(`  [${channel}] ${ord.paymentMethod}`);
      } else {
        lines.push(padLine(`${doc} [${channel}] ${time} (${ord.paymentMethod})`, tot, colWidth));
      }
    }
    lines.push(divider(colWidth, '='));
  }

  // 10. NOTES & AUDIT
  if (options.notes) {
    lines.push('OBSERVACIONES:');
    lines.push(options.notes);
    lines.push(divider(colWidth, '-'));
  }

  // 11. SIGNATURES
  lines.push('');
  lines.push('');
  lines.push(centerText('_____________________________', colWidth));
  lines.push(centerText('FIRMA DEL CAJERO / RESPONSABLE', colWidth));
  lines.push('');
  lines.push(centerText('_____________________________', colWidth));
  lines.push(centerText('FIRMA DEL AUDITOR / GERENTE', colWidth));
  lines.push('');
  lines.push(divider(colWidth, '='));

  // 12. SOFTWARE FOOTER
  lines.push(centerText('AURORA OS v4.2 PRO - GASTRONOMIA', colWidth));
  lines.push(centerText('SOPORTE FISCAL DIAN Y FACTURACION', colWidth));
  lines.push(centerText('www.aurora-os.co', colWidth));
  lines.push(centerText('*** FIN DEL REPORTE ***', colWidth));

  const rawText = lines.join('\n');

  const hexBytesPreview = [
    '1B 40', // ESC @
    '1B 61 01', // Center
    '1B 45 01', // Bold on
    '41 55 52 4F 52 41 20 4F 53', // AURORA OS
    '0A',
    '1B 45 00', // Bold off
    '1B 61 00', // Left
    '1D 56 42 00' // Cut
  ].join(' ');

  return {
    widthMm: paperWidth,
    columnWidth: colWidth,
    lines,
    rawText,
    hexBytesPreview
  };
}

