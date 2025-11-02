package com.example._TRACK.Backend.presentation.Controllers;



import com.example._TRACK.Backend.domain.dto.MovimientosProveedorDto;
import com.example._TRACK.Backend.business.service.MovimientosProveedorService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/movimientos-proveedor")
@CrossOrigin(origins = "*")
public class MovimientosProveedorController {

    private final MovimientosProveedorService service;

    public MovimientosProveedorController(MovimientosProveedorService service) {
        this.service = service;
    }

    @GetMapping
    public List<MovimientosProveedorDto> consultar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaDesde,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaHasta,
            @RequestParam(required = false) String vehiculo,
            @RequestParam(required = false) String busqueda1,
            @RequestParam(required = false) String busqueda2,
            @RequestParam(required = false) String busqueda3
    ) {
        return service.consultar(fechaDesde, fechaHasta, vehiculo, busqueda1, busqueda2, busqueda3);
    }
}
