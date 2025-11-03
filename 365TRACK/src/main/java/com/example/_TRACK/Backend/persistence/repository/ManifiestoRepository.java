package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import com.example._TRACK.Backend.domain.entity.Manifiesto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;  // 👈 IMPORTANTE

import java.time.LocalDate; // 👈 IMPORTANTE
import java.util.List;

public interface ManifiestoRepository extends JpaRepository<Manifiesto, Integer> {

    // 👉 Si aún quieres este método para traer todo directo como DTO, lo puedes dejar
    @Query("""
        select new com.example._TRACK.Backend.domain.dto.ManifiestoDTO(
            u.manNumero,
            u.manFechExped,
            u.vehiculo,
            u.ciudadOrigen,
            u.ciudadDestino,
            u.destinatario,
            u.conductor,
            u.celular,
            u.gps,
            u.estadoVehiculo,
            u.tiempoLugar
        )
        from Manifiesto u
    """)
    List<ManifiestoDTO> findAllAsDTO();

    // 👉 ESTE es el que te falta: lo usa el Service para filtrar por vehículo y fechas
    @Query("""
        select m
        from Manifiesto m
        where (:vehiculo   is null or :vehiculo = '' or m.vehiculo = :vehiculo)
          and (:fechaDesde is null or m.manFechExped >= :fechaDesde)
          and (:fechaHasta is null or m.manFechExped <= :fechaHasta)
    """)
    List<Manifiesto> buscarPorFiltrosBasicos(
            @Param("vehiculo") String vehiculo,
            @Param("fechaDesde") LocalDate fechaDesde,
            @Param("fechaHasta") LocalDate fechaHasta
    );
}
