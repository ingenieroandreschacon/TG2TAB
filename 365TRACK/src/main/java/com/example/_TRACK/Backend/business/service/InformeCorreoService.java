package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.entity.LocationData;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class InformeCorreoService {

    @Autowired
    private LocationService locationService;

    @Autowired
    private GeneradorExcelService generadorExcelService;

    @Autowired
    private EnvioCorreoBackendService envioCorreoBackendService;

    public void generarYEnviar(String correo, String formato, String startDate, String endDate, String serviceCode) throws Exception {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        ZoneId zonaColombia = ZoneId.of("America/Bogota");

        LocalDate startLocalDate = LocalDate.parse(startDate, formatter);
        LocalDate endLocalDate = LocalDate.parse(endDate, formatter);

        Instant startInstant = startLocalDate.atStartOfDay(zonaColombia).toInstant();
        Instant endInstant = endLocalDate.atTime(LocalTime.MAX).atZone(zonaColombia).toInstant();

        // ✅ Obtener datos dependiendo de si es "todos"
        List<LocationData> datos;
        if (serviceCode == null || serviceCode.equalsIgnoreCase("todos")) {
            datos = locationService.getLocationDataByDateRange(startInstant, endInstant);
        } else {
            datos = locationService.getLocationDataByServiceCodeAndDateRange(serviceCode, startInstant, endInstant);
        }

        // 👇 Logs útiles para depuración
        System.out.println("Registros recibidos para exportar: " + datos.size());
        System.out.println("Placa: " + serviceCode);
        System.out.println("Inicio Bogotá: " + startLocalDate.atStartOfDay(zonaColombia));
        System.out.println("Inicio UTC: " + startInstant);
        System.out.println("Fin Bogotá: " + endLocalDate.atTime(LocalTime.MAX).atZone(zonaColombia));
        System.out.println("Fin UTC: " + endInstant);

        if (datos.isEmpty()) {
            throw new RuntimeException("No se encontraron datos para el rango seleccionado.");
        }

        // ✅ Generar Excel
        File archivo = generadorExcelService.generar(datos);
        DateTimeFormatter nombreFormatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");
        String placa = (serviceCode == null || serviceCode.equalsIgnoreCase("todos")) ? "todos" : serviceCode;

        String nombre = String.format("BACK_Recorrido_%s_%s_a_%s.xlsx",
                placa,
                startLocalDate.format(nombreFormatter),
                endLocalDate.format(nombreFormatter));


        // ✅ Enviar por correo
        envioCorreoBackendService.enviarConAdjunto(
                correo,
                "Informe solicitado Detallado a 365TrackLog ",
                "Adjunto encontrarás el informe ,gracias por tu confianza , cualquier duda no dudes en Contactarnos 365tracklog.ticach.com" ,
                archivo,
                nombre
        );

        // ❌ (opcional) Elimina el archivo temporal si no necesitas conservarlo
        archivo.delete();
    }
}
