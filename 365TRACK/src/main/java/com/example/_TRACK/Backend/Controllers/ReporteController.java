package com.example._TRACK.Backend.Controllers;

import com.example._TRACK.Backend.Entities.Reporte;
import com.example._TRACK.Backend.Services.ReporteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reportes")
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
}
