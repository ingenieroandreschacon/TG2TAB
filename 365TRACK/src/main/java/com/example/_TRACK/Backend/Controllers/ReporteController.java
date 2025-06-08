package com.example._TRACK.Backend.Controllers;

import com.example._TRACK.Backend.Entities.Reporte;
import com.example._TRACK.Backend.Services.ReporteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    // Obtener todos los reportes
    @GetMapping
    public List<Reporte> getAllReportes() {
        return reporteService.getAllReportes();
    }

    // Obtener un reporte por ID
    @GetMapping("/{id}")
    public Reporte getReporteById(@PathVariable Long id) {
        return reporteService.getReporteById(id);
    }

    // Crear un nuevo reporte
    @PostMapping
    public Reporte createReporte(@RequestBody Reporte reporte) {
        return reporteService.createReporte(reporte);
    }

    // Actualizar un reporte existente
    @PutMapping("/{id}")
    public Reporte updateReporte(@PathVariable Long id, @RequestBody Reporte reporteDetails) {
        return reporteService.updateReporte(id, reporteDetails);
    }

    // Eliminar un reporte
    @DeleteMapping("/{id}")
    public void deleteReporte(@PathVariable Long id) {
        reporteService.deleteReporte(id);
    }
}
