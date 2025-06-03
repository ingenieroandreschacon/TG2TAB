package com.example._TRACK.Backend.Services;

import com.example._TRACK.Backend.Entities.LocationData;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.Instant;
import java.time.LocalTime;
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

        List<LocationData> datos = locationService.getLocationDataByServiceCodeAndDateRange(serviceCode, startInstant, endInstant);
// 👇 Verifica cuántos registros estás exportando
        System.out.println("Registros recibidos para exportar: " + datos.size());

        System.out.println("Inicio Bogotá: " + startLocalDate.atStartOfDay(zonaColombia));
        System.out.println("Inicio UTC: " + startInstant);
        System.out.println("Fin Bogotá: " + endLocalDate.atTime(LocalTime.MAX).atZone(zonaColombia));
        System.out.println("Fin UTC: " + endInstant);


        File archivo = generadorExcelService.generar(datos);
        String nombre = "Informe_Recorrido.xlsx";

        envioCorreoBackendService.enviarConAdjunto(
                correo,
                "Informe solicitado",
                "Adjunto encontrarás el informe.",
                archivo,
                nombre
        );

        archivo.delete();
    }
}
