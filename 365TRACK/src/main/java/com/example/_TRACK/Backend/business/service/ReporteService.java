package com.example._TRACK.Backend.business.service;


import com.example._TRACK.Backend.domain.entity.Conductor;
import com.example._TRACK.Backend.domain.entity.Manifiesto;
import com.example._TRACK.Backend.domain.entity.Reporte;
import com.example._TRACK.Backend.domain.entity.Vehiculo;
import com.example._TRACK.Backend.persistence.repository.ConductorRepository;
import com.example._TRACK.Backend.persistence.repository.ManifiestoRepository;
import com.example._TRACK.Backend.persistence.repository.ReporteRepository;
import com.example._TRACK.Backend.persistence.repository.VehiculoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class ReporteService {



    private static final Logger logger = LoggerFactory.getLogger(ReporteService.class);


    @Autowired
    private ReporteRepository reporteRepository;
    @Autowired
    private ManifiestoRepository manifiestoRepository;

    @Autowired
    private VehiculoRepository vehiculoRepository;

    @Autowired
    private ConductorRepository conductorRepository;






    public Reporte createReporte(Reporte reporte) {

        Long manifiestoId = reporte.getManifiesto().getId();
        Long vehiculoId = reporte.getVehiculo().getId();
        Long conductorId = reporte.getConductor().getId();


        // ✅ Validación antes de llamar findById
        if (manifiestoId == null || vehiculoId == null || conductorId == null) {
            logger.error("❌ Uno de los IDs está en null - Manifiesto: {}, Vehiculo: {}, Conductor: {}",
                    manifiestoId, vehiculoId, conductorId);
            throw new IllegalArgumentException("Alguno de los IDs es null");    }


        // Asegurar que las entidades existen y están gestionadas por JPA
        Manifiesto manifiesto = manifiestoRepository.findById(manifiestoId)
                .orElseThrow(() -> new RuntimeException("Manifiesto no encontrado"));

        Vehiculo vehiculo = vehiculoRepository.findById(vehiculoId)
                .orElseThrow(() -> new RuntimeException("Vehículo no encontrado"));

        Conductor conductor = conductorRepository.findById(conductorId)
                .orElseThrow(() -> new RuntimeException("Conductor no encontrado"));



        logger.info("📦 ID del Manifiesto recibido: {}", manifiestoId);
        logger.info("🚗 ID del Vehículo recibido: {}", vehiculoId);
        logger.info("🧑‍✈️ ID del Conductor recibido: {}", conductorId);


        // Asignar entidades existentes
        reporte.setManifiesto(manifiesto);
        reporte.setVehiculo(vehiculo);
        reporte.setConductor(conductor);

        // Fecha de registro automática (si aplica)
        reporte.setRegistradoEn(Instant.now());

        return reporteRepository.save(reporte);
    }


    // Actualizar un reporte existente

    public Reporte updateReporte(Long id, Reporte reporteParcial) {
        Reporte reporteExistente = reporteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reporte no encontrado"));

        // Solo actualiza los campos permitidos
        if (reporteParcial.getEstadoReporte() != null) {
            reporteExistente.setEstadoReporte(reporteParcial.getEstadoReporte());
        }

        if (reporteParcial.getDescripcion() != null) {
            reporteExistente.setDescripcion(reporteParcial.getDescripcion());
        }

        return reporteRepository.save(reporteExistente);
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
