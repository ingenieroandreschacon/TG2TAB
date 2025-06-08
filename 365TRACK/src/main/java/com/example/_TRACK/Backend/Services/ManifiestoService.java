package com.example._TRACK.Backend.Services;

import com.example._TRACK.Backend.Entities.Manifiesto;
import com.example._TRACK.Backend.repositories.ManifiestoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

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

        return manifiestoRepository.save(manifiesto);
    }

    public void deleteManifiesto(Long id) {
        manifiestoRepository.deleteById(id);
    }
}
