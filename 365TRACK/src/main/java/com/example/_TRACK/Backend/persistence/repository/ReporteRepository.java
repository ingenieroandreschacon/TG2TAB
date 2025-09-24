package com.example._TRACK.Backend.persistence.repository;




import com.example._TRACK.Backend.domain.entity.Reporte;
import org.springframework.data.jpa.repository.JpaRepository;


import java.time.Instant;
import java.util.List;

public interface ReporteRepository extends JpaRepository<Reporte, Long> {

    List<Reporte> findByRegistradoEnBetween(Instant start, Instant end);

    List<Reporte> findByVehiculo_IdAndRegistradoEnBetween(Long vehiculoId, Instant start, Instant end);



}
