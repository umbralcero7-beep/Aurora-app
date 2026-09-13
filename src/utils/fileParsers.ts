import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';

// Set up pdfjs worker using unpkg or fallback
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.10.38'}/build/pdf.worker.min.mjs`;
  } catch (e) {
    console.warn('PDF Worker initialization fallback:', e);
  }
}

export interface ParsedMenuItem {
  tempId: string;
  name: string;
  code: string;
  category: 'entradas' | 'fuertes' | 'asados' | 'bebidas' | 'cocteles' | 'postres';
  pvpFinal: number;
  baseGravable: number;
  impoconsumo8: number;
  station: 'Cocina' | 'Parrilla' | 'Barra' | 'Postres';
  description?: string;
  selected: boolean;
  isValid: boolean;
}

export interface ParsedInventoryItem {
  tempId: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  unitCost: number;
  currentStock: number;
  minimumStock: number;
  supplierName: string;
  selected: boolean;
  isValid: boolean;
}

// Colombian Impoconsumo 8% Motor
export function calculateFiscalImpoconsumo(pvpFinal: number) {
  const pvp = Math.max(0, Math.round(pvpFinal || 0));
  // Base Gravable = PVP / 1.08
  const baseGravable = Math.round(pvp / 1.08);
  // Impoconsumo 8% = PVP - Base Gravable
  const impoconsumo8 = pvp - baseGravable;
  return {
    pvpFinal: pvp,
    baseGravable,
    impoconsumo8
  };
}

// Clean price strings like "$ 48.000 COP", "35,000", "28.500" -> 48000, 35000, 28500
export function cleanNumericValue(val: any): number {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (!val) return 0;
  const str = String(val).trim();
  // Remove currency symbols, COP, whitespace
  const sanitized = str.replace(/[$\sCOPcop]/g, '');
  // Handle dot or comma thousands
  if (sanitized.includes('.') && sanitized.includes(',')) {
    // e.g. "45.000,50" -> 45000
    const parts = sanitized.split(',');
    const whole = parts[0].replace(/\./g, '');
    return parseInt(whole, 10) || 0;
  }
  if (sanitized.includes('.')) {
    const parts = sanitized.split('.');
    if (parts.length > 1 && parts[parts.length - 1].length === 3) {
      // Thousands separator like 45.000
      return parseInt(sanitized.replace(/\./g, ''), 10) || 0;
    }
  }
  if (sanitized.includes(',')) {
    const parts = sanitized.split(',');
    if (parts.length > 1 && parts[parts.length - 1].length === 3) {
      // Thousands separator like 45,000
      return parseInt(sanitized.replace(/,/g, ''), 10) || 0;
    }
  }
  const clean = sanitized.replace(/[^0-9]/g, '');
  return parseInt(clean, 10) || 0;
}

// Normalizes categories into recognized restaurant categories
export function normalizeMenuCategory(rawCategory: string): 'entradas' | 'fuertes' | 'asados' | 'bebidas' | 'cocteles' | 'postres' {
  const c = (rawCategory || '').toLowerCase().trim();
  if (c.includes('entrad') || c.includes('starter') || c.includes('tapa') || c.includes('aperitivo') || c.includes('snack')) {
    return 'entradas';
  }
  if (c.includes('asad') || c.includes('parrill') || c.includes('corte') || c.includes('brasa') || c.includes('angus')) {
    return 'asados';
  }
  if (c.includes('coctel') || c.includes('cóctel') || c.includes('cocktail') || c.includes('trago') || c.includes('licor')) {
    return 'cocteles';
  }
  if (c.includes('bebid') || c.includes('jugo') || c.includes('soda') || c.includes('cerveza') || c.includes('gaseosa') || c.includes('agua')) {
    return 'bebidas';
  }
  if (c.includes('postr') || c.includes('dulce') || c.includes('helad') || c.includes('torta') || c.includes('cafe') || c.includes('café')) {
    return 'postres';
  }
  return 'fuertes';
}

export function detectStationByCategory(cat: string): 'Cocina' | 'Parrilla' | 'Barra' | 'Postres' {
  if (cat === 'asados') return 'Parrilla';
  if (cat === 'bebidas' || cat === 'cocteles') return 'Barra';
  if (cat === 'postres') return 'Postres';
  return 'Cocina';
}

// Normalize units of measure
export function normalizeUnit(rawUnit: string): string {
  const u = (rawUnit || '').toLowerCase().trim();
  if (u === 'g' || u.includes('gram')) return 'g';
  if (u === 'kg' || u.includes('kilo')) return 'kg';
  if (u === 'ml' || u.includes('mili')) return 'ml';
  if (u === 'l' || u.includes('litro')) return 'L';
  if (u.includes('bot')) return 'botella';
  if (u.includes('paq')) return 'paquete';
  if (u.includes('caj')) return 'caja';
  return 'unidad';
}

// ==========================================
// EXCEL / CSV PARSER (xlsx)
// ==========================================
export async function parseExcelData(file: File, target: 'menu' | 'inventory'): Promise<{
  menuItems?: ParsedMenuItem[];
  inventoryItems?: ParsedInventoryItem[];
  detectedType: 'menu' | 'inventory';
  headersFound: string[];
  totalRowsProcessed: number;
}> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // Convert to 2D array of rows
  const rawRows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  if (!rawRows || rawRows.length === 0) {
    throw new Error('El archivo Excel o CSV está vacío o no contiene hojas legibles.');
  }

  // Find header row (first non-empty row with string columns)
  let headerRowIndex = 0;
  let headers: string[] = [];
  for (let i = 0; i < Math.min(10, rawRows.length); i++) {
    const row = rawRows[i];
    if (row && Array.isArray(row) && row.some(cell => typeof cell === 'string' && cell.trim().length > 1)) {
      headers = row.map(cell => String(cell || '').trim());
      headerRowIndex = i;
      break;
    }
  }

  if (headers.length === 0) {
    throw new Error('No se detectaron encabezados de columnas válidos en el archivo Excel/CSV.');
  }

  // Map header column indices
  const lowerHeaders = headers.map(h => h.toLowerCase());
  const findColIndex = (keywords: string[]): number => {
    return lowerHeaders.findIndex(h => keywords.some(k => h.includes(k)));
  };

  const nameIdx = findColIndex(['nombre', 'plato', 'producto', 'item', 'descripcion', 'descripción', 'insumo', 'materia prima']);
  const categoryIdx = findColIndex(['categoria', 'categoría', 'grupo', 'seccion', 'sección', 'tipo', 'rubro', 'estación', 'estacion']);
  const priceIdx = findColIndex(['pvp', 'precio final', 'precio venta', 'precio', 'valor venta', 'valor', 'total']);
  const unitIdx = findColIndex(['unidad', 'medida', 'um', 'presentacion', 'presentación', 'tipo unidad']);
  const costIdx = findColIndex(['costo', 'costo unitario', 'valor compra', 'costo compra', 'precio compra']);
  const stockIdx = findColIndex(['stock actual', 'stock', 'cantidad', 'existencia', 'saldo']);
  const minStockIdx = findColIndex(['stock minimo', 'stock mínimo', 'minimo', 'mínimo', 'alerta', 'min stock']);
  const codeIdx = findColIndex(['codigo', 'código', 'cod', 'sku', 'ref', 'referencia']);
  const supplierIdx = findColIndex(['proveedor', 'distribuidor', 'contacto']);

  // Auto-detect target if not explicitly matched
  let effectiveTarget = target;
  if (costIdx !== -1 && priceIdx === -1) {
    effectiveTarget = 'inventory';
  } else if (priceIdx !== -1 && costIdx === -1) {
    effectiveTarget = 'menu';
  }

  const dataRows = rawRows.slice(headerRowIndex + 1);

  if (effectiveTarget === 'menu') {
    const menuItems: ParsedMenuItem[] = [];
    dataRows.forEach((row, idx) => {
      if (!row || row.length === 0) return;
      const rawName = nameIdx !== -1 ? row[nameIdx] : row[0];
      const name = String(rawName || '').trim();
      if (!name) return;

      const rawCategory = categoryIdx !== -1 ? String(row[categoryIdx] || '') : 'Fuertes';
      const category = normalizeMenuCategory(rawCategory);
      const rawPrice = priceIdx !== -1 ? row[priceIdx] : (row[1] || 0);
      const pvpFinal = cleanNumericValue(rawPrice) || 25000;
      const { baseGravable, impoconsumo8 } = calculateFiscalImpoconsumo(pvpFinal);
      const rawCode = codeIdx !== -1 && row[codeIdx] ? String(row[codeIdx]).trim() : `PL-${100 + idx}`;
      const station = detectStationByCategory(category);

      menuItems.push({
        tempId: `menu-parse-${Date.now()}-${idx}`,
        name,
        code: rawCode,
        category,
        pvpFinal,
        baseGravable,
        impoconsumo8,
        station,
        description: `Importado de Excel (${name})`,
        selected: true,
        isValid: pvpFinal > 0 && name.length > 2
      });
    });

    return {
      menuItems,
      detectedType: 'menu',
      headersFound: headers,
      totalRowsProcessed: dataRows.length
    };
  } else {
    const inventoryItems: ParsedInventoryItem[] = [];
    dataRows.forEach((row, idx) => {
      if (!row || row.length === 0) return;
      const rawName = nameIdx !== -1 ? row[nameIdx] : row[0];
      const name = String(rawName || '').trim();
      if (!name) return;

      const rawCategory = categoryIdx !== -1 ? String(row[categoryIdx] || 'Abarrotes').trim() : 'Abarrotes';
      const rawUnit = unitIdx !== -1 ? String(row[unitIdx] || 'unidad') : 'unidad';
      const unit = normalizeUnit(rawUnit);
      const rawCost = costIdx !== -1 ? row[costIdx] : (priceIdx !== -1 ? row[priceIdx] : row[2]);
      const unitCost = cleanNumericValue(rawCost) || 5000;
      const rawStock = stockIdx !== -1 ? cleanNumericValue(row[stockIdx]) : 10;
      const rawMinStock = minStockIdx !== -1 ? cleanNumericValue(row[minStockIdx]) : 3;
      const rawCode = codeIdx !== -1 && row[codeIdx] ? String(row[codeIdx]).trim() : `INS-${200 + idx}`;
      const supplierName = supplierIdx !== -1 && row[supplierIdx] ? String(row[supplierIdx]).trim() : 'Proveedor Central';

      inventoryItems.push({
        tempId: `inv-parse-${Date.now()}-${idx}`,
        code: rawCode,
        name,
        category: rawCategory || 'Materia Prima',
        unit,
        unitCost,
        currentStock: rawStock,
        minimumStock: rawMinStock,
        supplierName,
        selected: true,
        isValid: name.length > 2 && unitCost >= 0
      });
    });

    return {
      inventoryItems,
      detectedType: 'inventory',
      headersFound: headers,
      totalRowsProcessed: dataRows.length
    };
  }
}

// ==========================================
// PDF PARSER & INTELLIGENT TEXT EXTRACTION
// ==========================================
export async function parsePdfData(file: File, target: 'menu' | 'inventory'): Promise<{
  menuItems?: ParsedMenuItem[];
  inventoryItems?: ParsedInventoryItem[];
  detectedType: 'menu' | 'inventory';
  rawTextExtracted: string;
  totalItemsFound: number;
}> {
  let fullText = '';

  try {
    const buffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      useSystemFonts: true
    } as any);

    const pdfDocument = await loadingTask.promise;
    const numPages = pdfDocument.numPages;

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdfDocument.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items.map((item: any) => item.str || '');
      fullText += pageStrings.join(' ') + '\n';
    }
  } catch (pdfErr) {
    console.warn('PDF.js extraction failed, attempting plain buffer text fallback:', pdfErr);
    // Fallback text extraction for simple text PDFs
    try {
      const arrayBuffer = await file.arrayBuffer();
      const textDecoder = new TextDecoder('utf-8', { fatal: false });
      const rawContent = textDecoder.decode(arrayBuffer);
      // Filter printable ASCII/Latin strings
      const extractedLines = rawContent.match(/[A-Za-z0-9áéíóúÁÉÍÓÚñÑ$.,\s\-:]{4,}/g) || [];
      fullText = extractedLines.join('\n');
    } catch (e) {
      throw new Error('No se pudo extraer texto del archivo PDF. Asegúrate de que no sea una imagen escaneada sin OCR.');
    }
  }

  if (!fullText.trim()) {
    throw new Error('El PDF no contiene texto legible (posiblemente sea una imagen escaneada sin OCR).');
  }

  // Parse lines using smart restaurant pattern matching
  const lines = fullText
    .split(/[\r\n]+/)
    .map(l => l.trim())
    .filter(l => l.length > 2);

  // Track active section/category in PDF
  let currentCategory: 'entradas' | 'fuertes' | 'asados' | 'bebidas' | 'cocteles' | 'postres' = 'fuertes';
  let currentRawCategory = 'Platos Fuertes';

  // Price line regex patterns:
  // e.g. "Lomo al Trapo Angus 300g ....... $ 48.000"
  // "Hamburguesa Clásica Artesanal $32,000"
  // "Cerveza Club Colombia Dorada 12500 COP"
  // "45.000 COP Ceviche del Pacífico"
  const pricePattern = /(?:\$|\bCOP\b)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{4,6})\s*(?:\$|\bCOP\b)?/i;

  if (target === 'menu') {
    const menuItems: ParsedMenuItem[] = [];
    let itemIndex = 1;

    for (const line of lines) {
      // Check if line represents a Category Header
      const upper = line.toUpperCase();
      if (
        upper.includes('ENTRAD') ||
        upper.includes('STARTER') ||
        upper.includes('TAPAS') ||
        upper.includes('PICADAS')
      ) {
        currentCategory = 'entradas';
        continue;
      }
      if (
        upper.includes('ASADO') ||
        upper.includes('PARRILLA') ||
        upper.includes('CORTES') ||
        upper.includes('CARNES') ||
        upper.includes('BRASA')
      ) {
        currentCategory = 'asados';
        continue;
      }
      if (
        upper.includes('COCTEL') ||
        upper.includes('CÓCTEL') ||
        upper.includes('COCKTAIL') ||
        upper.includes('LICOR') ||
        upper.includes('TRAGOS')
      ) {
        currentCategory = 'cocteles';
        continue;
      }
      if (
        upper.includes('BEBIDA') ||
        upper.includes('JUGOS') ||
        upper.includes('SODAS') ||
        upper.includes('CERVEZA')
      ) {
        currentCategory = 'bebidas';
        continue;
      }
      if (
        upper.includes('POSTRE') ||
        upper.includes('DULCE') ||
        upper.includes('CAFÉ') ||
        upper.includes('CAFE')
      ) {
        currentCategory = 'postres';
        continue;
      }
      if (
        upper.includes('PLATO FUERTE') ||
        upper.includes('PRINCIPALES') ||
        upper.includes('ESPECIALIDADES')
      ) {
        currentCategory = 'fuertes';
        continue;
      }

      // Check if line contains a price
      const match = line.match(pricePattern);
      if (match) {
        const rawPrice = match[1];
        const pvpFinal = cleanNumericValue(rawPrice);

        if (pvpFinal >= 1000 && pvpFinal <= 500000) {
          // Extract product name by removing the price and special separator chars (..., ---, etc.)
          const cleanName = line
            .replace(pricePattern, '')
            .replace(/[.\-_:]{2,}/g, ' ')
            .replace(/[$COPcop]/g, '')
            .trim();

          if (cleanName.length >= 3 && cleanName.length <= 90) {
            const { baseGravable, impoconsumo8 } = calculateFiscalImpoconsumo(pvpFinal);
            const station = detectStationByCategory(currentCategory);

            menuItems.push({
              tempId: `pdf-menu-${Date.now()}-${itemIndex}`,
              name: cleanName,
              code: `PDF-${100 + itemIndex}`,
              category: currentCategory,
              pvpFinal,
              baseGravable,
              impoconsumo8,
              station,
              description: `Extraído automáticamente de PDF (${currentCategory})`,
              selected: true,
              isValid: true
            });
            itemIndex++;
          }
        }
      }
    }

    if (menuItems.length === 0) {
      throw new Error('No se detectaron platos con precios en el PDF. Verifica que el archivo contenga líneas con nombres y valores numéricos (ej. "$ 35.000").');
    }

    return {
      menuItems,
      detectedType: 'menu',
      rawTextExtracted: fullText.slice(0, 1000),
      totalItemsFound: menuItems.length
    };
  } else {
    // Inventory Extraction from PDF
    const inventoryItems: ParsedInventoryItem[] = [];
    let itemIndex = 1;

    for (const line of lines) {
      const match = line.match(pricePattern);
      if (match) {
        const rawCost = match[1];
        const unitCost = cleanNumericValue(rawCost);

        if (unitCost >= 50 && unitCost <= 1000000) {
          const cleanName = line
            .replace(pricePattern, '')
            .replace(/[.\-_:]{2,}/g, ' ')
            .replace(/[$COPcop]/g, '')
            .trim();

          if (cleanName.length >= 3 && cleanName.length <= 80) {
            // Detect unit in line
            let unit = 'unidad';
            const lLower = line.toLowerCase();
            if (lLower.includes(' kg') || lLower.includes('kilo')) unit = 'kg';
            else if (lLower.includes(' g ') || lLower.includes('gram')) unit = 'g';
            else if (lLower.includes(' ml') || lLower.includes('mili')) unit = 'ml';
            else if (lLower.includes(' l ') || lLower.includes('litro')) unit = 'L';
            else if (lLower.includes('bot')) unit = 'botella';
            else if (lLower.includes('paq')) unit = 'paquete';

            inventoryItems.push({
              tempId: `pdf-inv-${Date.now()}-${itemIndex}`,
              code: `INS-PDF-${100 + itemIndex}`,
              name: cleanName,
              category: 'Materia Prima PDF',
              unit,
              unitCost,
              currentStock: 10,
              minimumStock: 3,
              supplierName: 'Distribuidor PDF',
              selected: true,
              isValid: true
            });
            itemIndex++;
          }
        }
      }
    }

    if (inventoryItems.length === 0) {
      throw new Error('No se detectaron insumos o costos en el PDF.');
    }

    return {
      inventoryItems,
      detectedType: 'inventory',
      rawTextExtracted: fullText.slice(0, 1000),
      totalItemsFound: inventoryItems.length
    };
  }
}

// ==========================================
// EXCEL TEMPLATE GENERATORS (.xlsx)
// ==========================================
export function downloadExcelTemplate(target: 'menu' | 'inventory') {
  if (target === 'menu') {
    const templateData = [
      {
        'Código': 'PL-001',
        'Nombre del Plato': 'Lomo Fino Angus al Carbón 300g',
        'Categoría': 'Asados',
        'Precio Venta Final (PVP)': 48000,
        'Base Gravable (Calculada 8%)': 44444,
        'Impoconsumo 8% (Calculado)': 3556,
        'Estación': 'Parrilla',
        'Descripción': 'Corte madurado al término deseado con chimichurri rústico'
      },
      {
        'Código': 'PL-002',
        'Nombre del Plato': 'Hamburguesa Aurora Trufada Doble Carne',
        'Categoría': 'Platos Fuertes',
        'Precio Venta Final (PVP)': 36000,
        'Base Gravable (Calculada 8%)': 33333,
        'Impoconsumo 8% (Calculado)': 2667,
        'Estación': 'Cocina',
        'Descripción': 'Pan brioche artesanal, queso cheddar madurado y salsa trufada'
      },
      {
        'Código': 'PL-003',
        'Nombre del Plato': 'Ceviche Mixto del Pacífico Colombiano',
        'Categoría': 'Entradas',
        'Precio Venta Final (PVP)': 32000,
        'Base Gravable (Calculada 8%)': 29630,
        'Impoconsumo 8% (Calculado)': 2370,
        'Estación': 'Cocina',
        'Descripción': 'Pesca del día, camarones tigres, leche de tigre y chips de plátano'
      },
      {
        'Código': 'PL-004',
        'Nombre del Plato': 'Coctel Gin Tonic Botánico de Frutos Rojos',
        'Categoría': 'Cocteles',
        'Precio Venta Final (PVP)': 28000,
        'Base Gravable (Calculada 8%)': 25926,
        'Impoconsumo 8% (Calculado)': 2074,
        'Estación': 'Barra',
        'Descripción': 'Ginebra infusionada con enebro fresco, romero y tónica premium'
      },
      {
        'Código': 'PL-005',
        'Nombre del Plato': 'Volcán de Chocolate 70% con Helado Vainilla',
        'Categoría': 'Postres',
        'Precio Venta Final (PVP)': 19000,
        'Base Gravable (Calculada 8%)': 17593,
        'Impoconsumo 8% (Calculado)': 1407,
        'Estación': 'Postres',
        'Descripción': 'Cacao colombiano de origen Tumaco servido tibio'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Carta_Menu_Fiscal');
    XLSX.writeFile(workbook, 'Plantilla_Aurora_Carta_Menu_Impoconsumo8.xlsx');
  } else {
    const templateData = [
      {
        'Código': 'INS-001',
        'Nombre Insumo': 'Lomo de Res Angus Certificado',
        'Categoría': 'Carnes',
        'Unidad de Medida': 'kg',
        'Costo Unitario (COP)': 46000,
        'Stock Inicial': 25.0,
        'Stock Mínimo Alerta': 5.0,
        'Proveedor': 'Frigorífico Central SAS'
      },
      {
        'Código': 'INS-002',
        'Nombre Insumo': 'Queso Parmesano Reggiano',
        'Categoría': 'Lácteos',
        'Unidad de Medida': 'g',
        'Costo Unitario (COP)': 85,
        'Stock Inicial': 2000,
        'Stock Mínimo Alerta': 400,
        'Proveedor': 'Distribuidora Italiana'
      },
      {
        'Código': 'INS-003',
        'Nombre Insumo': 'Aceite de Oliva Extra Virgen',
        'Categoría': 'Abarrotes',
        'Unidad de Medida': 'ml',
        'Costo Unitario (COP)': 42,
        'Stock Inicial': 6000,
        'Stock Mínimo Alerta': 1000,
        'Proveedor': 'Importadora Mediterránea'
      },
      {
        'Código': 'INS-004',
        'Nombre Insumo': 'Pan Brioche Artesanal Hamburguesa',
        'Categoría': 'Panadería',
        'Unidad de Medida': 'unidad',
        'Costo Unitario (COP)': 1600,
        'Stock Inicial': 150,
        'Stock Mínimo Alerta': 40,
        'Proveedor': 'Panadería Artesanal Francesa'
      },
      {
        'Código': 'INS-005',
        'Nombre Insumo': 'Ginebra Hendrick\'s 750ml',
        'Categoría': 'Licores',
        'Unidad de Medida': 'botella',
        'Costo Unitario (COP)': 165000,
        'Stock Inicial': 8,
        'Stock Mínimo Alerta': 2,
        'Proveedor': 'Dislicores Colombia'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Insumos_MateriaPrima');
    XLSX.writeFile(workbook, 'Plantilla_Aurora_Insumos_Kardex.xlsx');
  }
}

// ==========================================
// SAMPLE DATA PREVIEWS (For instant 1-click Demo Testing)
// ==========================================
export const DEMO_MENU_SAMPLES: ParsedMenuItem[] = [
  {
    tempId: 'demo-1',
    name: 'Bife de Chorizo Madurado 350g',
    code: 'PL-301',
    category: 'asados',
    pvpFinal: 52000,
    baseGravable: 48148,
    impoconsumo8: 3852,
    station: 'Parrilla',
    description: 'Corte magro con borde de grasa caramelizado, papas rústicas al romero',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-2',
    name: 'Costillas BBQ en Cocción Lenta 12h',
    code: 'PL-302',
    category: 'fuertes',
    pvpFinal: 44000,
    baseGravable: 40741,
    impoconsumo8: 3259,
    station: 'Cocina',
    description: 'Bañadas en salsa BBQ de maracuyá y panela orgánica',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-3',
    name: 'Ceviche Mixto con Chicharrón de Calamar',
    code: 'PL-303',
    category: 'entradas',
    pvpFinal: 34000,
    baseGravable: 31481,
    impoconsumo8: 2519,
    station: 'Cocina',
    description: 'Camarón, corvina fresca, maíz chulpe y leche de tigre al cilantro',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-4',
    name: 'Cóctel Mojito de Lulo y Hierbabuena',
    code: 'PL-304',
    category: 'cocteles',
    pvpFinal: 26000,
    baseGravable: 24074,
    impoconsumo8: 1926,
    station: 'Barra',
    description: 'Ron blanco añejo, pulpa de lulo silvestre y soda gasificada',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-5',
    name: 'Cheesecake de Arequipe Artesanal y Frutos Rojos',
    code: 'PL-305',
    category: 'postres',
    pvpFinal: 18000,
    baseGravable: 16667,
    impoconsumo8: 1333,
    station: 'Postres',
    description: 'Base crujiente de galleta con dulce de leche campesino',
    selected: true,
    isValid: true
  }
];

export const DEMO_INVENTORY_SAMPLES: ParsedInventoryItem[] = [
  {
    tempId: 'demo-inv-1',
    code: 'INS-501',
    name: 'Corte Bife de Chorizo Angus',
    category: 'Carnes',
    unit: 'kg',
    unitCost: 49000,
    currentStock: 18.5,
    minimumStock: 5.0,
    supplierName: 'Frigorífico Central',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-inv-2',
    code: 'INS-502',
    name: 'Queso Mozzarella de Búfala',
    category: 'Lácteos',
    unit: 'kg',
    unitCost: 32000,
    currentStock: 12.0,
    minimumStock: 3.0,
    supplierName: 'Colanta Profesional',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-inv-3',
    code: 'INS-503',
    name: 'Pulpa de Lulo 100% Natural',
    category: 'Abarrotes',
    unit: 'kg',
    unitCost: 11500,
    currentStock: 25.0,
    minimumStock: 6.0,
    supplierName: 'Frutas del Bosque SAS',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-inv-4',
    code: 'INS-504',
    name: 'Ron Medellín Extra Añejo 750ml',
    category: 'Licores',
    unit: 'botella',
    unitCost: 58000,
    currentStock: 14,
    minimumStock: 4,
    supplierName: 'Fábrica de Licores de Antioquia',
    selected: true,
    isValid: true
  },
  {
    tempId: 'demo-inv-5',
    code: 'INS-505',
    name: 'Cajas Kraft para Delivery Térmicas',
    category: 'Empaques',
    unit: 'unidad',
    unitCost: 650,
    currentStock: 350,
    minimumStock: 80,
    supplierName: 'Empaques Ecológicos',
    selected: true,
    isValid: true
  }
];
