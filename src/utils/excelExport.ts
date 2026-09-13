import * as XLSX from 'xlsx';

/**
 * AURORA OS - Universal CSV & Excel (.xlsx/.xml) Export Engine
 * Full Compliance with Colombian Localization, Microsoft Excel Windows Compatibility,
 * UTF-8 BOM (\uFEFF / 0xEF, 0xBB, 0xBF), Semicolon (;) Delimiters and COP Currency Formatting.
 */

export interface CsvExportOptions {
  filename: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
}

export interface ExcelColumn {
  header: string;
  type?: 'string' | 'number' | 'currency' | 'date';
  width?: number;
}

export interface ExcelExportOptions {
  filename: string;
  sheetName?: string;
  columns: ExcelColumn[];
  rows: (string | number | boolean | null | undefined)[][];
}

/**
 * Exports data to .CSV strictly following the Windows Excel Spanish/Colombian standard:
 * 1. Includes UTF-8 BOM (\uFEFF / 0xEF, 0xBB, 0xBF) so Excel recognizes accents, ñ, and special characters automatically.
 * 2. Uses semicolon (;) as standard column separator.
 * 3. Safely escapes double quotes (" -> "") and multiline strings.
 */
export function exportToCsvWithBom({ filename, headers, rows }: CsvExportOptions): void {
  const delimiter = ';';

  const escapeCell = (val: string | number | boolean | null | undefined): string => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(';') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map(escapeCell).join(delimiter);
  const dataLines = rows.map(row => row.map(escapeCell).join(delimiter)).join('\r\n');

  // \uFEFF is the UTF-8 Byte Order Mark (BOM: EF BB BF)
  const csvContent = '\uFEFF' + headerLine + '\r\n' + dataLines;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const cleanName = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  link.setAttribute('download', cleanName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an Excel Spreadsheet XML 2003 (.xls/.xlsx compatible) file with explicit UTF-8
 * XML headers, cell style formats for Colombian Pesos (COP $ #,##0), bold headers and column widths.
 */
export function exportToExcelXmlCop({
  filename,
  sheetName = 'Reporte AURORA OS',
  columns,
  rows
}: ExcelExportOptions): void {
  const cleanSheetName = sheetName.replace(/[/\\?*:[\]]/g, '_').substring(0, 31);

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\r\n`;
  xml += `<?mso-application progid="Excel.Sheet"?>\r\n`;
  xml += `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\r\n`;
  xml += ` xmlns:o="urn:schemas-microsoft-com:office:office"\r\n`;
  xml += ` xmlns:x="urn:schemas-microsoft-com:office:excel"\r\n`;
  xml += ` xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\r\n`;
  xml += ` xmlns:html="http://www.w3.org/TR/REC-html40">\r\n`;

  // Styles definition
  xml += ` <Styles>\r\n`;
  xml += `  <Style ss:ID="Default" ss:Name="Normal">\r\n`;
  xml += `   <Alignment ss:Vertical="Center"/>\r\n`;
  xml += `   <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="11" ss:Color="#000000"/>\r\n`;
  xml += `  </Style>\r\n`;
  xml += `  <Style ss:ID="HeaderStyle">\r\n`;
  xml += `   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>\r\n`;
  xml += `   <Borders>\r\n`;
  xml += `    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#5D8AA8"/>\r\n`;
  xml += `    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#5D8AA8"/>\r\n`;
  xml += `   </Borders>\r\n`;
  xml += `   <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="11" ss:Color="#FFFFFF" ss:Bold="1"/>\r\n`;
  xml += `   <Interior ss:Color="#0E4D82" ss:Pattern="Solid"/>\r\n`;
  xml += `  </Style>\r\n`;
  xml += `  <Style ss:ID="CurrencyCOP">\r\n`;
  xml += `   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>\r\n`;
  xml += `   <NumberFormat ss:Format="&quot;$&quot;\\ #,##0;[Red]\\-&quot;$&quot;\\ #,##0;&quot;$&quot;\\ 0"/>\r\n`;
  xml += `  </Style>\r\n`;
  xml += `  <Style ss:ID="NumberInt">\r\n`;
  xml += `   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>\r\n`;
  xml += `   <NumberFormat ss:Format="#,##0"/>\r\n`;
  xml += `  </Style>\r\n`;
  xml += `  <Style ss:ID="NumberDec">\r\n`;
  xml += `   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>\r\n`;
  xml += `   <NumberFormat ss:Format="#,##0.00"/>\r\n`;
  xml += `  </Style>\r\n`;
  xml += `  <Style ss:ID="DateStyle">\r\n`;
  xml += `   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n`;
  xml += `   <NumberFormat ss:Format="YYYY-MM-DD\\ HH:MM"/>\r\n`;
  xml += `  </Style>\r\n`;
  xml += ` </Styles>\r\n`;

  // Worksheet
  xml += ` <Worksheet ss:Name="${cleanSheetName}">\r\n`;
  xml += `  <Table ss:DefaultRowHeight="20">\r\n`;

  // Column definitions
  columns.forEach(col => {
    const w = col.width || (col.type === 'currency' ? 120 : 140);
    xml += `   <Column ss:Width="${w}"/>\r\n`;
  });

  // Header Row
  xml += `   <Row ss:Height="24">\r\n`;
  columns.forEach(col => {
    xml += `    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">${escapeXml(col.header)}</Data></Cell>\r\n`;
  });
  xml += `   </Row>\r\n`;

  // Data Rows
  rows.forEach(row => {
    xml += `   <Row>\r\n`;
    row.forEach((val, idx) => {
      const colDef = columns[idx] || { type: 'string' };
      const cellXml = formatXmlCell(val, colDef.type || 'string');
      xml += `    ${cellXml}\r\n`;
    });
    xml += `   </Row>\r\n`;
  });

  xml += `  </Table>\r\n`;
  xml += ` </Worksheet>\r\n`;
  xml += `</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const cleanName = filename.endsWith('.xls') || filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  link.setAttribute('download', cleanName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeXml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatXmlCell(val: any, type: 'string' | 'number' | 'currency' | 'date'): string {
  if (val === null || val === undefined || val === '') {
    return `<Cell><Data ss:Type="String"></Data></Cell>`;
  }

  if (type === 'currency') {
    const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/[^0-9.-]+/g, '')) || 0;
    return `<Cell ss:StyleID="CurrencyCOP"><Data ss:Type="Number">${num}</Data></Cell>`;
  }

  if (type === 'number') {
    const num = typeof val === 'number' ? val : parseFloat(String(val)) || 0;
    const styleId = Number.isInteger(num) ? 'NumberInt' : 'NumberDec';
    return `<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${num}</Data></Cell>`;
  }

  return `<Cell><Data ss:Type="String">${escapeXml(String(val))}</Data></Cell>`;
}

export interface NativeXlsxExportOptions {
  filename: string;
  sheetName?: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
  totalRow?: (string | number | null | undefined)[];
}

/**
 * Generates and downloads a real, native Microsoft Excel (.xlsx) file using SheetJS (xlsx),
 * complete with autofit columns and calculated total summaries.
 */
export function exportToNativeXlsx({
  filename,
  sheetName = 'Reporte AURORA',
  headers,
  rows,
  totalRow
}: NativeXlsxExportOptions): void {
  const data: (string | number | boolean | null | undefined)[][] = [headers, ...rows];
  if (totalRow) {
    data.push(totalRow);
  }
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Auto-fit column widths
  const colWidths = headers.map((header, colIndex) => {
    let maxLen = header.length;
    rows.forEach(r => {
      const cell = r[colIndex];
      if (cell !== undefined && cell !== null) {
        const len = String(cell).length;
        if (len > maxLen) maxLen = len;
      }
    });
    if (totalRow && totalRow[colIndex] !== undefined && totalRow[colIndex] !== null) {
      const len = String(totalRow[colIndex]).length;
      if (len > maxLen) maxLen = len;
    }
    return { wch: Math.min(Math.max(maxLen + 3, 12), 40) };
  });
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));
  const cleanName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  XLSX.writeFile(wb, cleanName);
}

