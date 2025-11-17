package com.example._TRACK;

import com.example._TRACK.Backend.business.service.MovimientosProveedorService;
import com.example._TRACK.Backend.domain.dto.MovimientosProveedorDto;
import com.example._TRACK.Backend.persistence.repository.MovimientosProveedorRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MovimientosProveedorServiceTest {

    @Mock
    private MovimientosProveedorRepository repo;

    @InjectMocks
    private MovimientosProveedorService service;

    @Test
    @DisplayName("Flujo OK: retorna lista de movimientos del vehículo entre fechas")
    void consultar_ok() {
        // Arrange
        LocalDate desde = LocalDate.of(2025, 1, 1);
        LocalDate hasta = LocalDate.of(2025, 1, 31);
        String vehiculo = "SOQ763";

        MovimientosProveedorDto d1 = new MovimientosProveedorDto();
        d1.setMovTip("FC");
        d1.setMovNum(28128L);
        d1.setMovDeb(new BigDecimal("120000.00"));
        d1.setMovCre(BigDecimal.ZERO);
        d1.setVehiculo(vehiculo);

        MovimientosProveedorDto d2 = new MovimientosProveedorDto();
        d2.setMovTip("NC");
        d2.setMovNum(28129L);
        d2.setMovDeb(BigDecimal.ZERO);
        d2.setMovCre(new BigDecimal("50000.00"));
        d2.setVehiculo(vehiculo);

        List<MovimientosProveedorDto> mockRespuesta = List.of(d1, d2);

        when(repo.ejecutar(eq(desde), eq(hasta), eq(vehiculo), isNull(), isNull(), isNull()))
                .thenReturn(mockRespuesta);

        // Act
        List<MovimientosProveedorDto> resultado = service.consultar(desde, hasta, vehiculo, null, null, null);

        // Assert
        assertNotNull(resultado);
        assertEquals(2, resultado.size());
        assertEquals("FC", resultado.get(0).getMovTip());
        assertEquals(vehiculo, resultado.get(0).getVehiculo());

        verify(repo, times(1)).ejecutar(desde, hasta, vehiculo, null, null, null);
        verifyNoMoreInteractions(repo);
    }

    @Test
    @DisplayName("Error: fechas nulas → IllegalArgumentException")
    void consultar_fechasNulas() {
        String vehiculo = "SOQ763";
        assertThrows(IllegalArgumentException.class,
                () -> service.consultar(null, LocalDate.now(), vehiculo, null, null, null));
        assertThrows(IllegalArgumentException.class,
                () -> service.consultar(LocalDate.now(), null, vehiculo, null, null, null));

        verifyNoInteractions(repo);
    }

    @Test
    @DisplayName("Error: fechaDesde posterior a fechaHasta → IllegalArgumentException")
    void consultar_rangoInvalido() {
        LocalDate desde = LocalDate.of(2025, 2, 1);
        LocalDate hasta = LocalDate.of(2025, 1, 31);
        String vehiculo = "SOQ763";

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> service.consultar(desde, hasta, vehiculo, null, null, null));

        assertTrue(ex.getMessage().contains("FechaDesde"));
        verifyNoInteractions(repo);
    }
}
