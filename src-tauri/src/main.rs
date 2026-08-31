// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::time::Duration;
use std::fs::File;
use std::io::Write;
use rust_xlsxwriter::{Workbook, Format, Color, FormatAlign};

#[derive(Debug, Serialize, Deserialize)]
pub struct SerialPortInfo {
    pub port_name: String,
    pub port_type: String,
    pub is_printer_candidate: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PrintResponse {
    pub success: bool,
    pub message: String,
    pub bytes_written: usize,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ExportFileResponse {
    pub success: bool,
    pub file_path: String,
    pub file_size_bytes: usize,
    pub message: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct XlsxColumnDef {
    pub header: String,
    pub col_type: String, // "string", "currency", "number", "date"
    pub width: Option<f64>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct HardwareDiagnostics {
    pub os_name: String,
    pub architecture: String,
    pub available_ports: Vec<SerialPortInfo>,
    pub usb_printers_detected: u32,
    pub tokio_threads: usize,
}

/// Generates a binary .xlsx file directly in native Rust with explicit UTF-8 string encoding
/// and Microsoft Excel cell styles for Colombian Pesos (COP $ #,##0)
#[tauri::command]
fn export_native_xlsx_report(
    output_path: String,
    sheet_name: String,
    columns: Vec<XlsxColumnDef>,
    rows: Vec<Vec<serde_json::Value>>,
) -> Result<ExportFileResponse, String> {
    let mut workbook = Workbook::new();
    let worksheet = workbook.add_worksheet();
    worksheet.set_name(&sheet_name).map_err(|e| e.to_string())?;

    // Excel Format styles
    let header_format = Format::new()
        .set_bold()
        .set_font_color(Color::RGB(0xFFFFFF))
        .set_background_color(Color::RGB(0x0E4D82)) // AURORA Brand Blue
        .set_align(FormatAlign::Center);

    let currency_format = Format::new()
        .set_num_format("\"$\"\\ #,##0;[Red]\\-\"$\"\\ #,##0;\"$\"\\ 0")
        .set_align(FormatAlign::Right);

    let number_format = Format::new()
        .set_num_format("#,##0")
        .set_align(FormatAlign::Right);

    let text_format = Format::new()
        .set_align(FormatAlign::Left);

    // Write Headers and set column widths
    for (col_idx, col_def) in columns.iter().enumerate() {
        let width = col_def.width.unwrap_or(if col_def.col_type == "currency" { 18.0 } else { 22.0 });
        worksheet.set_column_width(col_idx as u16, width).map_err(|e| e.to_string())?;
        worksheet.write_string_with_format(0, col_idx as u16, &col_def.header, &header_format)
            .map_err(|e| e.to_string())?;
    }

    // Write Rows
    for (row_idx, row_data) in rows.iter().enumerate() {
        let current_row = (row_idx + 1) as u32;
        for (col_idx, val) in row_data.iter().enumerate() {
            let col_type = columns.get(col_idx).map(|c| c.col_type.as_str()).unwrap_or("string");
            let c_idx = col_idx as u16;

            match val {
                serde_json::Value::Number(n) => {
                    if let Some(f) = n.as_f64() {
                        if col_type == "currency" {
                            worksheet.write_number_with_format(current_row, c_idx, f, &currency_format)
                                .map_err(|e| e.to_string())?;
                        } else {
                            worksheet.write_number_with_format(current_row, c_idx, f, &number_format)
                                .map_err(|e| e.to_string())?;
                        }
                    }
                }
                serde_json::Value::String(s) => {
                    if col_type == "currency" {
                        // Attempt parse if string contains formatted numbers
                        let cleaned = s.replace('$', "").replace(',', "").trim().to_string();
                        if let Ok(num) = cleaned.parse::<f64>() {
                            worksheet.write_number_with_format(current_row, c_idx, num, &currency_format)
                                .map_err(|e| e.to_string())?;
                        } else {
                            worksheet.write_string_with_format(current_row, c_idx, s, &text_format)
                                .map_err(|e| e.to_string())?;
                        }
                    } else {
                        worksheet.write_string_with_format(current_row, c_idx, s, &text_format)
                            .map_err(|e| e.to_string())?;
                    }
                }
                serde_json::Value::Bool(b) => {
                    worksheet.write_boolean(current_row, c_idx, *b).map_err(|e| e.to_string())?;
                }
                serde_json::Value::Null => {
                    worksheet.write_string_with_format(current_row, c_idx, "", &text_format)
                        .map_err(|e| e.to_string())?;
                }
                _ => {
                    worksheet.write_string_with_format(current_row, c_idx, &val.to_string(), &text_format)
                        .map_err(|e| e.to_string())?;
                }
            }
        }
    }

    workbook.save(&output_path).map_err(|e| format!("Failed to save XLSX: {}", e))?;
    let metadata = std::fs::metadata(&output_path).map_err(|e| e.to_string())?;

    Ok(ExportFileResponse {
        success: true,
        file_path: output_path,
        file_size_bytes: metadata.len() as usize,
        message: "XLSX export completed successfully with explicit UTF-8 strings and COP formatting.".to_string(),
    })
}

/// Generates a .csv file directly in Rust with UTF-8 BOM (\uFEFF: EF BB BF) and semicolon (;) delimiter
#[tauri::command]
fn export_native_csv_report(
    output_path: String,
    headers: Vec<String>,
    rows: Vec<Vec<String>>,
) -> Result<ExportFileResponse, String> {
    let mut file = File::create(&output_path).map_err(|e| format!("Could not create CSV file: {}", e))?;

    // Write UTF-8 BOM bytes explicitly (0xEF, 0xBB, 0xBF)
    let utf8_bom = [0xEF, 0xBB, 0xBF];
    file.write_all(&utf8_bom).map_err(|e| e.to_string())?;

    // Write headers with semicolon delimiter
    let header_line = headers
        .iter()
        .map(|h| format!("\"{}\"", h.replace('"', "\"\"")))
        .collect::<Vec<String>>()
        .join(";");
    file.write_all(format!("{}\r\n", header_line).as_bytes()).map_err(|e| e.to_string())?;

    // Write rows
    for row in rows {
        let row_line = row
            .iter()
            .map(|cell| format!("\"{}\"", cell.replace('"', "\"\"")))
            .collect::<Vec<String>>()
            .join(";");
        file.write_all(format!("{}\r\n", row_line).as_bytes()).map_err(|e| e.to_string())?;
    }

    file.flush().map_err(|e| e.to_string())?;
    let metadata = std::fs::metadata(&output_path).map_err(|e| e.to_string())?;

    Ok(ExportFileResponse {
        success: true,
        file_path: output_path,
        file_size_bytes: metadata.len() as usize,
        message: "CSV export with UTF-8 BOM and ';' delimiter completed successfully.".to_string(),
    })
}

/// Lists all hardware COM / USB serial ports connected to the POS machine
#[tauri::command]
fn get_system_ports() -> Result<Vec<SerialPortInfo>, String> {
    match serialport::available_ports() {
        Ok(ports) => {
            let info = ports
                .into_iter()
                .map(|p| {
                    let p_type = match &p.port_type {
                        serialport::SerialPortType::UsbPort(usb) => format!(
                            "USB (VID:{:04X} PID:{:04X})",
                            usb.vid, usb.pid
                        ),
                        serialport::SerialPortType::PciPort => "PCI Built-in".to_string(),
                        serialport::SerialPortType::BluetoothPort => "Bluetooth Serial".to_string(),
                        serialport::SerialPortType::Unknown => "COM / RS232 / Unknown".to_string(),
                    };
                    let is_candidate = p.port_name.contains("USB")
                        || p.port_name.contains("COM")
                        || p.port_name.contains("ttyUSB")
                        || p.port_name.contains("lp");
                    SerialPortInfo {
                        port_name: p.port_name,
                        port_type: p_type,
                        is_printer_candidate: is_candidate,
                    }
                })
                .collect();
            Ok(info)
        }
        Err(e) => Err(format!("Error scanning COM/USB ports: {}", e)),
    }
}

/// Sends raw ESC/POS binary stream to a local thermal printer via RS232/USB
#[tauri::command]
fn print_raw_escpos(port_name: String, baud_rate: u32, raw_bytes: Vec<u8>) -> Result<PrintResponse, String> {
    let effective_baud = if baud_rate == 0 { 9600 } else { baud_rate };

    let mut port = serialport::new(&port_name, effective_baud)
        .timeout(Duration::from_millis(3000))
        .open()
        .map_err(|e| format!("Could not open port {}: {}", port_name, e))?;

    use std::io::Write;
    let written = port
        .write(&raw_bytes)
        .map_err(|e| format!("Failed to write ESC/POS bytes: {}", e))?;

    port.flush().map_err(|e| format!("Flush failed: {}", e))?;

    Ok(PrintResponse {
        success: true,
        message: format!("Successfully printed {} bytes to {}", written, port_name),
        bytes_written: written,
    })
}

/// Sends raw hardware pulse to kick open cash drawer (ESC p 0 25 250)
#[tauri::command]
fn open_cash_drawer(port_name: String, baud_rate: u32) -> Result<PrintResponse, String> {
    let kick_bytes = vec![0x1B, 0x70, 0x00, 0x19, 0xFA]; // ESC p 0 25 250
    print_raw_escpos(port_name, baud_rate, kick_bytes)
}

/// Returns native desktop hardware diagnostics
#[tauri::command]
fn check_native_hardware_status() -> HardwareDiagnostics {
    let ports = get_system_ports().unwrap_or_default();
    let count = ports.len() as u32;

    HardwareDiagnostics {
        os_name: std::env::consts::OS.to_string(),
        architecture: std::env::consts::ARCH.to_string(),
        available_ports: ports,
        usb_printers_detected: count,
        tokio_threads: num_cpus::get(),
    }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_system_ports,
            print_raw_escpos,
            open_cash_drawer,
            check_native_hardware_status,
            export_native_xlsx_report,
            export_native_csv_report
        ])
        .run(tauri::generate_context!())
        .expect("error while running AURORA OS tauri desktop application");
}
