package com.example._TRACK.Backend.Services;

import com.example._TRACK.Backend.Entities.Reporte;
import com.example._TRACK.Backend.repositories.ReporteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReporteService {

    @Autowired
    private ReporteRepository reporteRepository;

    public List<Reporte> getAllReportes() {
        return reporteRepository.findAll();
    }

    public Reporte getReporteById(Long id) {
        return reporteRepository.findById(id).orElseThrow(() -> new RuntimeException("Reporte no encontrado"));
    }

    public Reporte createReporte(Reporte reporte) {
        return reporteRepository.save(reporte);
    }

    public Reporte updateReporte(Long id, Reporte reporteDetails) {
        Reporte reporte = reporteRepository.findById(id).orElseThrow(() -> new RuntimeException("Reporte no encontrado"));
        reporte.setFechaReporte(reporteDetails.getFechaReporte());
        reporte.setVehiculo(reporteDetails.getVehiculo());
        reporte.setEstadoReporte(reporteDetails.getEstadoReporte());
        reporte.setConductor(reporteDetails.getConductor());
        reporte.setManifiesto(reporteDetails.getManifiesto());
        reporte.setLocationData(reporteDetails.getLocationData());
        reporte.setDescripcion(reporteDetails.getDescripcion());  // Actualización de la descripción
        return reporteRepository.save(reporte);
    }

    public void deleteReporte(Long id) {
        Reporte reporte = reporteRepository.findById(id).orElseThrow(() -> new RuntimeException("Reporte no encontrado"));
        reporteRepository.delete(reporte);
    }
}
