package com.example._TRACK.Backend.business.service;



import com.example._TRACK.Backend.domain.dto.MovimientosProveedorDto;
import com.example._TRACK.Backend.persistence.repository.MovimientosProveedorRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class MovimientosProveedorService {

    private final MovimientosProveedorRepository repo;

    public MovimientosProveedorService(MovimientosProveedorRepository repo) {
        this.repo = repo;
    }

    public List<MovimientosProveedorDto> consultar(
            LocalDate fechaDesde,
            LocalDate fechaHasta,
            String vehiculo,
            String busqueda1,
            String busqueda2,
            String busqueda3
    ) {
        if (fechaDesde == null || fechaHasta == null) {
            throw new IllegalArgumentException("FechaDesde y FechaHasta son obligatorias");
        }
        if (fechaDesde.isAfter(fechaHasta)) {
            throw new IllegalArgumentException("FechaDesde no puede ser posterior a FechaHasta");
        }

        return repo.ejecutar(fechaDesde, fechaHasta, vehiculo, busqueda1, busqueda2, busqueda3);
    }
}
