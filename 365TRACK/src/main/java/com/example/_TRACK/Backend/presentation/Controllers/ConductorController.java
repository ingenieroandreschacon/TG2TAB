package com.example._TRACK.Backend.presentation.Controllers;

import com.example._TRACK.Backend.domain.entity.Conductor;
import com.example._TRACK.Backend.business.service.ConductorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conductores")
public class ConductorController {

    @Autowired
    private ConductorService conductorService;

    @PostMapping
    public String agregarConductor(@RequestBody Conductor conductor) {
        conductorService.createConductor(conductor);
        return "Conductor agregado exitosamente.";
    }

    @GetMapping
    public List<Conductor> getAllConductores() {
        return conductorService.getAllConductores();
    }

    @GetMapping("/{id}")
    public Conductor getConductorById(@PathVariable Long id) {
        return conductorService.getConductorById(id);
    }

    @PutMapping("/{id}")
    public String updateConductor(@PathVariable Long id, @RequestBody Conductor conductorDetails) {
        conductorService.updateConductor(id, conductorDetails);
        return "Conductor actualizado exitosamente.";
    }

    @DeleteMapping("/{id}")
    public String deleteConductor(@PathVariable Long id) {
        conductorService.deleteConductor(id);
        return "Conductor eliminado exitosamente.";
    }
}
