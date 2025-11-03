package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import com.example._TRACK.Backend.domain.entity.Manifiesto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ManifiestoRepository extends JpaRepository<Manifiesto, Integer> {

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
}
