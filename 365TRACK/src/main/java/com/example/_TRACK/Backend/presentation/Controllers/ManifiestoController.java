package com.example._TRACK.Backend.presentation.Controllers;

import com.example._TRACK.Backend.business.service.ManifiestoService;
import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Controlador REST para exponer los endpoints de la entidad Manifiesto.
 * Acepta fechas en formato día/mes/año (dd/MM/yyyy).
 */
@RestController
@RequestMapping("/api/manifiestos")
@CrossOrigin(origins = "*")
public class ManifiestoController {

    private final ManifiestoService service;

    public ManifiestoController(ManifiestoService service) {
        this.service = service;
    }

    /**
     * Obtiene todos los manifiestos o los filtra según los parámetros opcionales.
     *
     * Ejemplo:
     * GET /api/manifiestos?vehiculo=FNL821&fechaDesde=01/10/2025&fechaHasta=31/10/2025
     */
    @GetMapping
    public ResponseEntity<List<ManifiestoDTO>> listar(
            @RequestParam(required = false) String vehiculo,
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "dd/MM/yyyy") LocalDate fechaDesde,
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "dd/MM/yyyy") LocalDate fechaHasta,
            @RequestParam(required = false) String busqueda1,
            @RequestParam(required = false) String busqueda2,
            @RequestParam(required = false) String busqueda3
    ) {
        List<ManifiestoDTO> manifiestos =
                service.obtenerPorFiltros(vehiculo, fechaDesde, fechaHasta, busqueda1, busqueda2, busqueda3);

        return ResponseEntity.ok(manifiestos);
    }
}
