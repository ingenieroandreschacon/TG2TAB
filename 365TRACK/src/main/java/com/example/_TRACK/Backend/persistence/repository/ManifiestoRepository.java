package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.entity.Manifiesto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ManifiestoRepository extends JpaRepository<Manifiesto, Long> {

    // Método para obtener los manifiestos asociados a un vehiculoId
    List<Manifiesto> findByVehiculoId(Long vehiculoId);




    // Buscar manifiestos asociados a un conductor
    List<Manifiesto> findByConductorId(Long conductorId);



    // Método para obtener el conductor por el número de manifiesto
    Optional<Manifiesto> findByNumeroManifiesto(int numeroManifiesto);


    // Método para obtener el máximo número de manifiesto
    @Query("SELECT COALESCE(MAX(m.numeroManifiesto), 0) FROM Manifiesto m")
    int findMaxNumeroManifiesto();
}
