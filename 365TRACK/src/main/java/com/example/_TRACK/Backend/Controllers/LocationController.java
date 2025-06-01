package com.example._TRACK.Backend.Controllers;

import com.example._TRACK.Backend.Services.LocationService;
import com.example._TRACK.Backend.Services.TokenService;
import com.example._TRACK.Backend.Entities.LocationData;
import com.example._TRACK.Backend.repositories.LocationDataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/location")
public class LocationController {

    @Autowired
    private LocationService locationService;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private LocationDataRepository locationDataRepository;



    @GetMapping("/status")
    public ResponseEntity<List<Map<String, Object>>> getVehicleStatus() {
        List<LocationData> ultimas = locationDataRepository.findLatestOnePerServiceCode();
        List<Map<String, Object>> resultado = new ArrayList<>();

        for (LocationData d : ultimas) {
            Map<String, Object> vehiculo = new HashMap<>();
            vehiculo.put("serviceCode", d.getServiceCode());
            vehiculo.put("lat", d.getLatitude());
            vehiculo.put("lng", d.getLongitude());
            vehiculo.put("address", d.getAddress());
            vehiculo.put("state", d.getState());
            vehiculo.put("odometer", d.getOdometer());
            vehiculo.put("vehicleStatus", d.getVehicleStatus());
            vehiculo.put("customerPoint", d.getCustomerPoint());
            vehiculo.put("registradoEn", d.getRegistradoEn());
            vehiculo.put("ignition", d.getIgnition());
            vehiculo.put("speed", d.getSpeed());
            vehiculo.put("direction", d.getDirection());
            vehiculo.put("samePlaceMinutes", d.getSamePlaceMinutes());
            vehiculo.put("locationStatus", d.getLocationStatus());
            resultado.add(vehiculo);
        }

        return ResponseEntity.ok(resultado);
    }


    @GetMapping("/placas")
    public List<String> getPlacasUnicas() {
        return locationService.obtenerPlacasUnicas();
    }






    // Nuevo endpoint
    @GetMapping("/recorrido")
    public List<LocationData> getRecorridoByServiceCodeAndDateRange(
            @RequestParam(required = false) String serviceCode,
            @RequestParam String startDate,
            @RequestParam String endDate) {

        /*DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

LocalDate startLocalDate = LocalDate.parse(startDate, formatter);
LocalDate endLocalDate = LocalDate.parse(endDate, formatter);

Instant startInstant = startLocalDate.atStartOfDay(ZoneOffset.UTC).toInstant();
Instant endInstant = endLocalDate.atTime(LocalTime.MAX).atZone(ZoneOffset.UTC).toInstant();

      */

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        ZoneId zonaColombia = ZoneId.of("America/Bogota"); // ⚠️ zona horaria real

        LocalDate startLocalDate = LocalDate.parse(startDate, formatter);
        LocalDate endLocalDate = LocalDate.parse(endDate, formatter);

        Instant startInstant = startLocalDate.atStartOfDay(zonaColombia).toInstant();
        Instant endInstant = endLocalDate.atTime(LocalTime.MAX).atZone(zonaColombia).toInstant();




/*
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        ZoneId zonaColombia = ZoneId.of("America/Bogota");

        LocalDate startLocalDate = LocalDate.parse(startDate, formatter);
        LocalDate endLocalDate = LocalDate.parse(endDate, formatter);

// INICIO DEL DÍA (28/05/2025T00:00:00 COL -> 2025-05-28T05:00:00Z)
        Instant startInstant = startLocalDate.atStartOfDay(zonaColombia).toInstant();

// FIN DEL DÍA (30/05/2025T23:59:59.999 COL -> 2025-05-31T04:59:59.999Z)
        Instant endInstant = endLocalDate
                .plusDays(1)
                .atStartOfDay(zonaColombia)
                .toInstant()
                .minusMillis(1);

*/

        if (startInstant.isAfter(endInstant)) {
            throw new IllegalArgumentException("La fecha de inicio no puede ser posterior a la fecha de fin.");
        }





        if (serviceCode == null || serviceCode.equalsIgnoreCase("todos")) {
            return locationService.getLocationDataByDateRange(startInstant, endInstant);
        } else {
            return locationService.getLocationDataByServiceCodeAndDateRange(serviceCode, startInstant, endInstant);
        }
    }





















    /**
     * Endpoint para consultar el token más reciente (si aún es válido)
     */
    @GetMapping("/token/latest")
    public ResponseEntity<String> getUltimoToken() {
        String token = locationService.getAccessToken(); // método creado en LocationService
        if (token != null) {
            return ResponseEntity.ok("🔐 Token actual válido: " + token);
        } else {
            return ResponseEntity.status(404).body("⚠️ No hay token válido disponible.");
        }
    }

    /**
     * Endpoint para forzar la obtención de un nuevo token
     */
    @PostMapping("/token/refresh")
    public ResponseEntity<String> renovarToken() {
        String nuevoToken = tokenService.getAccessToken();
        if (nuevoToken != null) {
            return ResponseEntity.ok("🔁 Nuevo token obtenido: " + nuevoToken);
        } else {
            return ResponseEntity.status(500).body("❌ Error al obtener nuevo token.");
        }
    }

    /**
     * Endpoint para ejecutar manualmente la consulta de ubicación
     */
    @PostMapping("/fetch")
    public ResponseEntity<String> ejecutarFetch() {
        try {
            locationService.fetchAndSaveLocationData();
            return ResponseEntity.ok("✅ Consulta de ubicación ejecutada correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("❌ Error al ejecutar consulta: " + e.getMessage());
        }
    }
}
