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
