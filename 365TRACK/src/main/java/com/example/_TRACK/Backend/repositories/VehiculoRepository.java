package com.example._TRACK.Backend.repositories;

import com.example._TRACK.Backend.Entities.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {

    // Aquí puedes agregar métodos personalizados si es necesario.
    // Ejemplo: verificar si un vehículo ya existe por su placa
    boolean existsByPlaca(String placa);
}
