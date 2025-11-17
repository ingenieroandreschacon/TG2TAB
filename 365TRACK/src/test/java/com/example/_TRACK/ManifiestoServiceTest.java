package com.example._TRACK;

import com.example._TRACK.Backend.business.service.ManifiestoService;
import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import com.example._TRACK.Backend.domain.entity.Manifiesto;
import com.example._TRACK.Backend.persistence.repository.ManifiestoRepository;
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
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ManifiestoServiceTest {

    @Mock
    private ManifiestoRepository repository;

    @InjectMocks
    private ManifiestoService service;

    private Manifiesto mockManifiesto(
            Integer manNumero,
            LocalDate manFechExped,
            String vehiculo,
            String ciudadOrigen,
            String ciudadDestino,
            String destinatario,
            String conductor,
            String celular,
            String gps,
            String estadoVehiculo,
            BigDecimal tiempoLugar
    ) {
        Manifiesto m = mock(Manifiesto.class);
        when(m.getManNumero()).thenReturn(manNumero);
        when(m.getManFechExped()).thenReturn(manFechExped);
        when(m.getVehiculo()).thenReturn(vehiculo);
        when(m.getCiudadOrigen()).thenReturn(ciudadOrigen);
        when(m.getCiudadDestino()).thenReturn(ciudadDestino);
        when(m.getDestinatario()).thenReturn(destinatario);
        when(m.getConductor()).thenReturn(conductor);
        when(m.getCelular()).thenReturn(celular);
        when(m.getGps()).thenReturn(gps);
        when(m.getEstadoVehiculo()).thenReturn(estadoVehiculo);
        when(m.getTiempoLugar()).thenReturn(tiempoLugar);
        return m;
    }

    @Test
    @DisplayName("Sin filtros: usa repository.findAll() y mapea a DTO")
    void obtenerPorFiltros_sinFiltros_retornarTodos() {
        Manifiesto m1 = mockManifiesto(1001, LocalDate.of(2025,1,5), "SOQ763",
                "Bogotá", "Barranquilla", "Destinatario A", "Conductor A", "3001234567",
                "GPS-A", "Activo", new BigDecimal("5.3"));
        Manifiesto m2 = mockManifiesto(1002, LocalDate.of(2025,1,6), "ABC123",
                "Medellín", "Cali", "Destinatario B", "Conductor B", "3009876543",
                "GPS-B", "Cerrado", new BigDecimal("2.8"));
        when(repository.findAll()).thenReturn(List.of(m1, m2));

        List<ManifiestoDTO> dtos = service.obtenerPorFiltros(null,null,null,null,null,null);

        assertNotNull(dtos);
        assertEquals(2, dtos.size());
        assertEquals(1001, dtos.get(0).getManNumero());
        assertEquals("SOQ763", dtos.get(0).getVehiculo());
        assertEquals(new BigDecimal("5.3"), dtos.get(0).getTiempoLugar());

        verify(repository).findAll();
        verify(repository, never()).buscarPorFiltrosBasicos(any(), any(), any());
        verifyNoMoreInteractions(repository);
    }

    @Test
    @DisplayName("Con filtros básicos: usa repository.buscarPorFiltrosBasicos(vehiculo, fechaDesde, fechaHasta)")
    void obtenerPorFiltros_conFiltrosBasicos_delegaEnBuscarBasicos() {
        String vehiculo = "SOQ763";
        LocalDate desde = LocalDate.of(2025, 1, 1);
        LocalDate hasta = LocalDate.of(2025, 1, 31);

        Manifiesto m1 = mockManifiesto(2001, LocalDate.of(2025,1,10), vehiculo,
                "Bogotá", "Cali", "Cliente X", "Pedro", "3011111111",
                "GPS-X", "Activo", new BigDecimal("3.2"));
        when(repository.buscarPorFiltrosBasicos(eq(vehiculo), eq(desde), eq(hasta)))
                .thenReturn(List.of(m1));

        List<ManifiestoDTO> dtos = service.obtenerPorFiltros(vehiculo, desde, hasta, null, null, null);

        assertNotNull(dtos);
        assertEquals(1, dtos.size());
        assertEquals(vehiculo, dtos.get(0).getVehiculo());
        assertEquals(2001, dtos.get(0).getManNumero());
        assertEquals(new BigDecimal("3.2"), dtos.get(0).getTiempoLugar());

        verify(repository).buscarPorFiltrosBasicos(vehiculo, desde, hasta);
        verify(repository, never()).findAll();
        verifyNoMoreInteractions(repository);
    }

    @Test
    @DisplayName("Filtro de texto (busqueda1): aplica filtrado en memoria (coinciden ambos)")
    void obtenerPorFiltros_conBusquedaTexto_filtraSinErrores() {
        // Ambos manifiestos contienen la palabra "Cliente" para asegurar coincidencia
        Manifiesto m1 = mockManifiesto(3001, LocalDate.of(2025,1,5), "SOQ763",
                "Bogota", "Barranquilla", "Cliente A Preferente", "Juan", "300123",
                "GPS-1", "Activo", new BigDecimal("4.1"));
        Manifiesto m2 = mockManifiesto(3002, LocalDate.of(2025,1,6), "SOQ763",
                "Bogota", "Barranquilla", "Otro Cliente Corporativo", "Carlos", "300456",
                "GPS-1", "Activo", new BigDecimal("5.0"));

        when(repository.buscarPorFiltrosBasicos(eq("SOQ763"), any(), any()))
                .thenReturn(List.of(m1, m2));

        // Busqueda por "cliente" (minúsculas, sin tildes)
        List<ManifiestoDTO> dtos = service.obtenerPorFiltros(
                "SOQ763",
                LocalDate.of(2025,1,1),
                LocalDate.of(2025,1,31),
                "cliente",
                null,
                null
        );

        assertNotNull(dtos);
        assertEquals(2, dtos.size()); // <-- ahora esperamos 2 porque ambos coinciden
        assertTrue(dtos.get(0).getDestinatario().toLowerCase().contains("cliente"));
        assertTrue(dtos.get(1).getDestinatario().toLowerCase().contains("cliente"));

        verify(repository).buscarPorFiltrosBasicos(eq("SOQ763"), any(), any());
        verify(repository, never()).findAll();
        verifyNoMoreInteractions(repository);
    }

}
