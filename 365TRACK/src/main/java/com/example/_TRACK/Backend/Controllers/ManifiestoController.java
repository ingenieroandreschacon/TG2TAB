package com.example._TRACK.Backend.Controllers;

import com.example._TRACK.Backend.Entities.Manifiesto;
import com.example._TRACK.Backend.Services.ManifiestoService;
import org.springframework.beans.factory.annotation.Autowired;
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
}
