package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.entity.LocationData;
import org.apache.poi.common.usermodel.HyperlinkType;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileOutputStream;
import java.time.ZoneId;
import java.util.List;

@Service
public class GeneradorExcelService {

    public File generar(List<LocationData> datos) throws Exception {
        Workbook workbook = new XSSFWorkbook();
        CreationHelper createHelper = workbook.getCreationHelper();
        Sheet sheet = workbook.createSheet("Recorrido");

        String[] headers = {
                "ID", "Placa", "Latitud", "Longitud", "Dirección", "Ciudad", "Departamento", "Distrito", "Barrio", "Dirección Cardinal",
                "Fecha Generación", "Epoch Generación", "Fecha Registro", "Epoch Registro",
                "Código Evento", "Descripción", "Velocidad", "Odometer", "Temperatura", "Ignición",
                "Tipo Dispositivo", "Estado Vehículo", "Estado Ubicación", "Nivel Batería",
                "Punto Cliente", "Distancia Punto", "Nombre Punto", "Minutos Mismo Lugar", "Registrado En"
        };

        // Estilo para hipervínculo (azul subrayado)
        CellStyle hlinkStyle = workbook.createCellStyle();
        Font hlinkFont = workbook.createFont();
        hlinkFont.setUnderline(Font.U_SINGLE);
        hlinkFont.setColor(IndexedColors.BLUE.getIndex());
        hlinkStyle.setFont(hlinkFont);

        Row headerRow = sheet.createRow(0);
        for (int i = 0; i < headers.length; i++) {
            headerRow.createCell(i).setCellValue(headers[i]);
        }

        int rowIndex = 1;
        for (LocationData r : datos) {
            Row row = sheet.createRow(rowIndex++);
            row.createCell(0).setCellValue(r.getId());
            row.createCell(1).setCellValue(r.getServiceCode());
            row.createCell(2).setCellValue(r.getLatitude());
            row.createCell(3).setCellValue(r.getLongitude());

            // Dirección con hipervínculo a Google Maps
            Cell direccionCell = row.createCell(4);
            String url = String.format("https://www.google.com/maps/search/?api=1&query=%f,%f", r.getLatitude(), r.getLongitude());
            direccionCell.setCellValue(r.getAddress());
            Hyperlink link = createHelper.createHyperlink(HyperlinkType.URL);
            link.setAddress(url);
            direccionCell.setHyperlink(link);
            direccionCell.setCellStyle(hlinkStyle);

            row.createCell(5).setCellValue(r.getTown());
            row.createCell(6).setCellValue(r.getState());
            row.createCell(7).setCellValue(r.getDistrict());
            row.createCell(8).setCellValue(r.getSuburb());
            row.createCell(9).setCellValue(r.getDirection());
            row.createCell(10).setCellValue(r.getGenerationDate());
            row.createCell(11).setCellValue(r.getGenerationDateEpoch());
            row.createCell(12).setCellValue(r.getRecordDate());
            row.createCell(13).setCellValue(r.getRecordDateEpoch());
            row.createCell(14).setCellValue(r.getUnifiedEventCode());
            row.createCell(15).setCellValue(r.getDescription());
            row.createCell(16).setCellValue(r.getSpeed());
            row.createCell(17).setCellValue(r.getOdometer());
            row.createCell(18).setCellValue(r.getTemperature());
            row.createCell(19).setCellValue(r.getIgnition());
            row.createCell(20).setCellValue(r.getDeviceType());
            row.createCell(21).setCellValue(r.getVehicleStatus());
            row.createCell(22).setCellValue(r.getLocationStatus());
            row.createCell(23).setCellValue(r.getBatteryLevel());
            row.createCell(24).setCellValue(r.getCustomerPoint());
            row.createCell(25).setCellValue(r.getCustomerPointDistance());
            row.createCell(26).setCellValue(r.getCustomerPointName());
            row.createCell(27).setCellValue(r.getSamePlaceMinutes());
            row.createCell(28).setCellValue(r.getRegistradoEn().atZone(ZoneId.systemDefault()).toString());
        }

        File tempFile = File.createTempFile("recorrido_", ".xlsx");
        try (FileOutputStream fos = new FileOutputStream(tempFile)) {
            workbook.write(fos);
        }
        workbook.close();
        return tempFile;
    }
}
