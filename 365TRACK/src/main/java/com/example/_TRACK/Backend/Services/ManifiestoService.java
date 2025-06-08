package com.example._TRACK.Backend.Services;

import com.example._TRACK.Backend.Entities.Conductor;
import com.example._TRACK.Backend.Entities.Manifiesto;
import com.example._TRACK.Backend.Entities.Vehiculo;
import com.example._TRACK.Backend.repositories.ManifiestoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ManifiestoService {

    @Autowired
    private ManifiestoRepository manifiestoRepository;

    public List<Manifiesto> getAllManifiestos() {
        return manifiestoRepository.findAll();
    }

    public Manifiesto getManifiestoById(Long id) {
        return manifiestoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Manifiesto no encontrado"));
    }

    public Manifiesto createManifiesto(Manifiesto manifiesto) {
        int nextNumero = manifiestoRepository.findMaxNumeroManifiesto() + 1;
        manifiesto.setNumeroManifiesto(nextNumero);
        return manifiestoRepository.save(manifiesto);
    }

    public Manifiesto updateManifiesto(Long id, Manifiesto manifiestoDetails) {
        Manifiesto manifiesto = getManifiestoById(id);
        manifiesto.setOrigen(manifiestoDetails.getOrigen());
        manifiesto.setDestino(manifiestoDetails.getDestino());
        manifiesto.setProducto(manifiestoDetails.getProducto());
        manifiesto.setVehiculo(manifiestoDetails.getVehiculo());  // Setear el nuevo Vehículo
        manifiesto.setEmpresaGeneradora(manifiestoDetails.getEmpresaGeneradora());
        manifiesto.setDescripcion(manifiestoDetails.getDescripcion());

        return manifiestoRepository.save(manifiesto);
    }

    public void deleteManifiesto(Long id) {
        manifiestoRepository.deleteById(id);
    }



    // Método que obtiene los manifiestos asociados a un vehiculoId
    public List<Manifiesto> getManifiestosByVehiculoId(Long vehiculoId) {
        return manifiestoRepository.findByVehiculoId(vehiculoId);
    }




    // Método para obtener los manifiestos por conductorId
    public List<Manifiesto> getManifiestosByConductorId(Long conductorId) {
        return manifiestoRepository.findByConductorId(conductorId);
    }



    // Método para obtener el conductor por numeroManifiesto
    public Conductor getConductorByNumeroManifiesto(int numeroManifiesto) {
        Optional<Manifiesto> manifiesto = manifiestoRepository.findByNumeroManifiesto(numeroManifiesto);
        return manifiesto.map(Manifiesto::getConductor).orElse(null);  // Devuelve el conductor si lo encuentra, o null si no
    }





}
