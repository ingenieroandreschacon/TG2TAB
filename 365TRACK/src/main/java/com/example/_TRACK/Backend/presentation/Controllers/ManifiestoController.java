package com.example._TRACK.Backend.presentation.Controllers;

import com.example._TRACK.Backend.domain.entity.Conductor;
import com.example._TRACK.Backend.domain.entity.Manifiesto;
import com.example._TRACK.Backend.business.service.ManifiestoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manifiestos")
@CrossOrigin
public class ManifiestoController {

    @Autowired
    private ManifiestoService manifiestoService;

    @GetMapping
    public List<Manifiesto> getAllManifiestos() {
        return manifiestoService.getAllManifiestos();
    }

    @GetMapping("/{id}")
    public Manifiesto getManifiestoById(@PathVariable Long id) {
        return manifiestoService.getManifiestoById(id);
    }

    @PostMapping
    public Manifiesto createManifiesto(@RequestBody Manifiesto manifiesto) {
        return manifiestoService.createManifiesto(manifiesto);
    }

    @PutMapping("/{id}")
    public Manifiesto updateManifiesto(@PathVariable Long id, @RequestBody Manifiesto manifiesto) {
        return manifiestoService.updateManifiesto(id, manifiesto);
    }

    @DeleteMapping("/{id}")
    public void deleteManifiesto(@PathVariable Long id) {
        manifiestoService.deleteManifiesto(id);
    }






    // Endpoint para obtener todos los manifiestos asociados a un vehículo
    @GetMapping("/vehiculo/{vehiculoId}")
    public ResponseEntity<List<Manifiesto>> getManifiestosByVehiculo(@PathVariable Long vehiculoId) {
        List<Manifiesto> manifiestos = manifiestoService.getManifiestosByVehiculoId(vehiculoId);

        // Si no hay manifiestos, devuelve un 404
        if (manifiestos.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        return ResponseEntity.ok(manifiestos);  // Retorna la lista de manifiestos
    }






    // Endpoint para obtener los manifiestos asociados a un conductor
    @GetMapping("/conductor/{conductorId}")
    public ResponseEntity<List<Manifiesto>> getManifiestosByConductor(@PathVariable Long conductorId) {
        List<Manifiesto> manifiestos = manifiestoService.getManifiestosByConductorId(conductorId);

        // Si no hay manifiestos, devuelve un 404
        if (manifiestos.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        return ResponseEntity.ok(manifiestos);  // Retorna la lista de manifiestos
    }






    // Endpoint para obtener el conductor por numeroManifiesto
    @GetMapping("/conductorMan/{numeroManifiesto}")
    public ResponseEntity<Conductor> getConductorByNumeroManifiesto(@PathVariable int numeroManifiesto) {
        Conductor conductor = manifiestoService.getConductorByNumeroManifiesto(numeroManifiesto);

        // Si no se encuentra el conductor, devuelve un 404
        if (conductor == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        return ResponseEntity.ok(conductor);  // Retorna el conductor encontrado
    }









}
