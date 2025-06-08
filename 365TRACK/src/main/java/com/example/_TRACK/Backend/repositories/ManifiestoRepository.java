package com.example._TRACK.Backend.repositories;

import com.example._TRACK.Backend.Entities.Manifiesto;
import com.example._TRACK.Backend.Entities.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ManifiestoRepository extends JpaRepository<Manifiesto, Long> {


    // Método para obtener todos los manifiestos asociados a un vehículo
    List<Manifiesto> findByVehiculo(Vehiculo vehiculo);

    @Query("SELECT COALESCE(MAX(m.numeroManifiesto), 0) FROM Manifiesto m")
    int findMaxNumeroManifiesto();

}


