package com.example._TRACK.Backend.presentation.Controllers;

import com.example._TRACK.Backend.business.service.ManifiestoService;
import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manifiestos")
@CrossOrigin(origins = "*") // opcional si ya configuras CORS global
public class ManifiestoController {

    private final ManifiestoService service;

    public ManifiestoController(ManifiestoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ManifiestoDTO> listar() {
        return service.obtenerTodos();
    }
}
