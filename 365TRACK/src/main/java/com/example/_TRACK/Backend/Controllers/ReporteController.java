package com.example._TRACK.Backend.Controllers;


import com.example._TRACK.Backend.Entities.Reporte;
import com.example._TRACK.Backend.Services.ReporteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reporte")
public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    // Endpoint para crear un nuevo reporte
    @PostMapping
    public ResponseEntity<Reporte> createReporte(@RequestBody Reporte reporte) {
        Reporte nuevoReporte = reporteService.createReporte(reporte);
        return ResponseEntity.status(201).body(nuevoReporte);
    }

    // Endpoint para actualizar un reporte existente
    @PutMapping("/{id}")
    public ResponseEntity<Reporte> updateReporte(@PathVariable Long id, @RequestBody Reporte reporte) {
        Reporte reporteActualizado = reporteService.updateReporte(id, reporte);
        return ResponseEntity.ok(reporteActualizado);
    }

    // Endpoint para obtener un reporte por ID
    @GetMapping("/{id}")
    public ResponseEntity<Reporte> getReporteById(@PathVariable Long id) {
        Reporte reporte = reporteService.getReporteById(id);
        return ResponseEntity.ok(reporte);
    }




    // ✅ SOLO para ADMIN o INFORME
    @PreAuthorize("hasAnyRole('ADMIN', 'INFORME')")

    // Endpoint para obtener todos los reportes
    @GetMapping
    public ResponseEntity<List<Reporte>> getAllReportes() {
        List<Reporte> reportes = reporteService.getAllReportes();
        return ResponseEntity.ok(reportes);
    }

    // Endpoint para eliminar un reporte
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReporte(@PathVariable Long id) {
        reporteService.deleteReporte(id);
        return ResponseEntity.noContent().build();
    }



    @GetMapping("/reportefecha")
    public ResponseEntity<?> getReporteByVehiculoAndDateRange(
            @RequestParam(required = false) String vehiculo,  // Aquí recibes el ID del vehículo o "todos" (0)
            @RequestParam String startDate,
            @RequestParam String endDate) {

        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            ZoneId zonaColombia = ZoneId.of("America/Bogota");

            LocalDate startLocalDate = LocalDate.parse(startDate, formatter);
            LocalDate endLocalDate = LocalDate.parse(endDate, formatter);

            Instant startInstant = startLocalDate.atStartOfDay(zonaColombia).toInstant();
            Instant endInstant = endLocalDate.atTime(LocalTime.MAX).atZone(zonaColombia).toInstant();

            Instant ahora = Instant.now();

            // ✅ Validaciones
            if (startInstant.isAfter(endInstant)) {
                throw new IllegalArgumentException("La fecha de inicio no puede ser posterior a la fecha de fin.");
            }
            LocalDate hoy = LocalDate.now(zonaColombia);
            if (startLocalDate.isAfter(hoy) || endLocalDate.isAfter(hoy)) {
                throw new IllegalArgumentException("No se permiten fechas futuras.");
            }

            /*


            // ⚠️ Validación adicional: TODOS + más de 45 días
            long dias = Duration.between(startInstant, endInstant).toDays();
            if ((vehiculo == null || vehiculo.equals("0")) && dias > 45) {
                return ResponseEntity
                        .status(413) // Payload Too Large
                        .body(Map.of("error", "Informe demasiado grande. El rango supera los 45 días y podría exceder 1.000.000 de registros."));
            }
*/



            // Si vehiculo es "0" o null (para "todos"), se consultan todos los vehículos
            List<Reporte> data;
            if (vehiculo == null || vehiculo.equals("0")) {
                data = reporteService.getReporteByDateRange(startInstant, endInstant);
            } else {
                Long vehiculoId = Long.parseLong(vehiculo);  // Convierte el valor de 'vehiculo' a Long
                data = reporteService.getReporteByVehiculoAndDateRange(vehiculoId, startInstant, endInstant);
            }

            return ResponseEntity.ok(data);

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        } catch (Exception ex) {
            return ResponseEntity.status(500).body(Map.of("error", "Error inesperado en el servidor."));
        }
    }
































}
