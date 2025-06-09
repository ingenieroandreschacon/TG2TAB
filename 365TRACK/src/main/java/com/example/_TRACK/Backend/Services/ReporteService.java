package com.example._TRACK.Backend.Services;



import com.example._TRACK.Backend.Entities.Reporte;

import com.example._TRACK.Backend.repositories.ReporteRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;

import java.util.List;
import java.util.Optional;

@Service
public class ReporteService {

    @Autowired
    private ReporteRepository reporteRepository;

    // Crear un nuevo reporte
    public Reporte createReporte(Reporte reporte) {
        return reporteRepository.save(reporte);
    }

    // Actualizar un reporte existente
    public Reporte updateReporte(Long id, Reporte reporte) {
        // Verificar si el reporte existe
        Optional<Reporte> reporteExistente = reporteRepository.findById(id);
        if (!reporteExistente.isPresent()) {
            throw new RuntimeException("Reporte no encontrado");
        }

        // Actualizar el reporte
        reporte.setId(id);  // Asegurarse de que el ID se mantenga igual
        return reporteRepository.save(reporte);
    }

    // Obtener un reporte por ID
    public Reporte getReporteById(Long id) {
        return reporteRepository.findById(id).orElseThrow(() -> new RuntimeException("Reporte no encontrado"));
    }

    // Obtener todos los reportes
    public List<Reporte> getAllReportes() {
        return reporteRepository.findAll();
    }

    // Eliminar un reporte
    public void deleteReporte(Long id) {
        reporteRepository.deleteById(id);
    }



    public List<Reporte> getReporteByDateRange(Instant start, Instant end) {
        return reporteRepository.findByRegistradoEnBetween(start, end);
    }




    public List<Reporte> getReporteByVehiculoAndDateRange(Long vehiculoId, Instant start, Instant end) {
        return reporteRepository.findByVehiculo_IdAndRegistradoEnBetween(vehiculoId, start, end);

    }








}
