package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.entity.Conductor;
import com.example._TRACK.Backend.persistence.repository.ConductorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConductorService {

    @Autowired
    private ConductorRepository conductorRepository;

    // Obtener todos los conductores
    public List<Conductor> getAllConductores() {
        return conductorRepository.findAll();
    }

    // Obtener un conductor por ID
    public Conductor getConductorById(Long id) {
        return conductorRepository.findById(id).orElseThrow(() -> new RuntimeException("Conductor no encontrado"));
    }

    // Crear un nuevo conductor
    public Conductor createConductor(Conductor conductor) {
        if (conductorRepository.existsByDocumentoIdentidad(conductor.getDocumentoIdentidad())) {
            throw new RuntimeException("Ya existe un conductor con esa cédula");
        }

        return conductorRepository.save(conductor);
    }


    // Actualizar un conductor existente
    public Conductor updateConductor(Long id, Conductor conductorDetails) {
        Conductor conductor = conductorRepository.findById(id).orElseThrow(() -> new RuntimeException("Conductor no encontrado"));

        // Accedemos directamente a las propiedades y actualizamos los valores
        conductor.setNombre(conductorDetails.getNombre());
        conductor.setApellido(conductorDetails.getApellido());
        conductor.setDocumentoIdentidad(conductorDetails.getDocumentoIdentidad());
        conductor.setTelefono(conductorDetails.getTelefono());
        conductor.setEmail(conductorDetails.getEmail());
        conductor.setDireccion(conductorDetails.getDireccion());
        conductor.setLicencia(conductorDetails.getLicencia());
        conductor.setEstado(conductorDetails.getEstado());

        return conductorRepository.save(conductor);
    }

    // Eliminar un conductor
    public void deleteConductor(Long id) {
        Conductor conductor = conductorRepository.findById(id).orElseThrow(() -> new RuntimeException("Conductor no encontrado"));
        conductorRepository.delete(conductor);
    }
}
