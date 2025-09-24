package com.example._TRACK.Backend.persistence.repository;

import com.example._TRACK.Backend.domain.entity.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {

    // Aquí puedes agregar métodos personalizados si es necesario.
    // Ejemplo: verificar si un vehículo ya existe por su placa
    boolean existsByPlaca(String placa);
}
