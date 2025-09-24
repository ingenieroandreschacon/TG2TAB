package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.entity.Vehiculo;
import com.example._TRACK.Backend.persistence.repository.VehiculoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VehiculoService {

    @Autowired
    private VehiculoRepository vehiculoRepository;

    // Obtener todos los vehículos
    public List<Vehiculo> getAllVehiculos() {
        return vehiculoRepository.findAll();
    }

    // Obtener un vehículo por ID
    public Vehiculo getVehiculoById(Long id) {
        return vehiculoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehículo no encontrado"));
    }

    // Crear un nuevo vehículo
    public Vehiculo createVehiculo(Vehiculo vehiculo) {
        if (vehiculoRepository.existsByPlaca(vehiculo.getPlaca())) {
            throw new RuntimeException("Ya existe un vehículo con esa placa");
        }
        return vehiculoRepository.save(vehiculo);
    }

    // Actualizar un vehículo
    public Vehiculo updateVehiculo(Long id, Vehiculo vehiculoDetails) {
        Vehiculo vehiculo = getVehiculoById(id);
        vehiculo.setPlaca(vehiculoDetails.getPlaca());
        vehiculo.setMarca(vehiculoDetails.getMarca());
        vehiculo.setModelo(vehiculoDetails.getModelo());
        vehiculo.setTipo(vehiculoDetails.getTipo());
        vehiculo.setColor(vehiculoDetails.getColor());
        vehiculo.setEmpresaPropietaria(vehiculoDetails.getEmpresaPropietaria());
        vehiculo.setEstado(vehiculoDetails.getEstado());
        vehiculo.setOdometro(vehiculoDetails.getOdometro());
        vehiculo.setAño(vehiculoDetails.getAño());
        return vehiculoRepository.save(vehiculo);
    }

    // Eliminar un vehículo
    public void deleteVehiculo(Long id) {
        vehiculoRepository.deleteById(id);
    }
}
