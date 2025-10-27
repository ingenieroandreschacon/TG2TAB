package com.example._TRACK.Backend.presentation.Controllers;

import com.example._TRACK.Backend.business.service.UltimoManifiestoService;
import org.springframework.web.bind.annotation.*;

/**
 * Controlador REST para exponer los datos del procedimiento [dbo].[SP_ConsultarUltimoManifiesto].
 * Endpoint principal: /api/manifiestos?filtro=TODOS
 */
@RestController
@RequestMapping("/api/ultimosmanifiestos")
@CrossOrigin(origins = "*")
public class UltimoManifiestoController {

    private final UltimoManifiestoService service;

    public UltimoManifiestoController(UltimoManifiestoService service) { this.service = service; }

    @GetMapping
    public java.util.List<com.example._TRACK.Backend.domain.dto.UltimoManifiestoDto> obtenerPorFiltro(
            @RequestParam(defaultValue = "TODOS") String filtro) {
        return service.consultar(filtro);
    }
}
