package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.domain.dto.ManifiestoDTO;
import com.example._TRACK.Backend.domain.entity.Manifiesto;
import com.example._TRACK.Backend.persistence.repository.ManifiestoRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

/**
 * Servicio de negocio para gestionar los manifiestos.
 * Retorna los campos definidos en ManifiestoDTO, con filtros opcionales.
 */
@Service
public class ManifiestoService {

    private final ManifiestoRepository repository;

    public ManifiestoService(ManifiestoRepository repository) {
        this.repository = repository;
    }

    /**
     * Obtiene todos los registros de manifiestos, proyectados al DTO.
     * @return Lista de ManifiestoDTO con todos los campos definidos.
     */
    public List<ManifiestoDTO> obtenerTodos() {
        return repository.findAllAsDTO();
    }

    /**
     * Obtiene manifiestos filtrados por los parámetros opcionales.
     * Si no se envía ningún filtro, devuelve todos los registros.
     *
     * @param vehiculo   Placa o código del vehículo (opcional)
     * @param fechaDesde Fecha mínima de expedición (opcional)
     * @param fechaHasta Fecha máxima de expedición (opcional)
     * @param busqueda1  Texto libre 1 (opcional)
     * @param busqueda2  Texto libre 2 (opcional)
     * @param busqueda3  Texto libre 3 (opcional)
     * @return Lista de ManifiestoDTO filtrada
     */
    public List<ManifiestoDTO> obtenerPorFiltros(
            String vehiculo,
            LocalDate fechaDesde,
            LocalDate fechaHasta,
            String busqueda1,
            String busqueda2,
            String busqueda3
    ) {
        String v  = vacioANull(vehiculo);
        String b1 = vacioANull(busqueda1);
        String b2 = vacioANull(busqueda2);
        String b3 = vacioANull(busqueda3);

        boolean sinFiltros =
                v == null && fechaDesde == null && fechaHasta == null &&
                        b1 == null && b2 == null && b3 == null;

        List<Manifiesto> lista;

        if (sinFiltros) {
            // ✅ Sin filtros: retornar toda la tabla
            lista = repository.findAll();
        } else {
            // ✅ Con filtros básicos por vehículo y fecha
            lista = repository.buscarPorFiltrosBasicos(v, fechaDesde, fechaHasta);
        }

        // ✅ Aplicar filtros de texto y mapear a DTO
        return lista.stream()
                .filter(m -> aplicaBusquedas(m, b1, b2, b3))
                //.filter(Objects::nonNull) // ✅ ignora nulos
                .map(this::mapToDto)
                .toList();
    }

    // ============================================================
    // 🔧 Métodos auxiliares
    // ============================================================

    private String vacioANull(String value) {
        if (value == null) return null;
        String t = value.trim();
        return t.isEmpty() ? null : t;
    }

    private boolean aplicaBusquedas(Manifiesto m, String b1, String b2, String b3) {
        return matchBusqueda(m, b1) && matchBusqueda(m, b2) && matchBusqueda(m, b3);
    }

    private boolean matchBusqueda(Manifiesto m, String term) {
        if (term == null || term.trim().isEmpty()) return true;
        String t = term.toLowerCase();

        return Stream.of(
                        safeToString(m.getManifiesto()),   // Integer → String
                        safeToString(m.getVehiculo()),
                        safeToString(m.getCiudadOrigen()),
                        safeToString(m.getCiudadDestino()),
                        safeToString(m.getDestinatario()),
                        safeToString(m.getConductor()),
                        safeToString(m.getGps()),
                        safeToString(m.getEstadoVehiculo())
                )
                .filter(Objects::nonNull)
                .map(s -> s.toLowerCase())   // aquí ya es seguro: todo es String
                .anyMatch(v -> v.contains(t));
    }

    private String safeToString(Object o) {
        return o == null ? null : o.toString();
    }


    private ManifiestoDTO mapToDto(Manifiesto m) {
        return new ManifiestoDTO(
                m.getManNumero(),
                m.getManFechExped(),
                m.getVehiculo(),
                m.getCiudadOrigen(),
                m.getCiudadDestino(),
                m.getDestinatario(),
                m.getConductor(),
                m.getCelular(),
                m.getGps(),
                m.getEstadoVehiculo(),
                m.getTiempoLugar()
        );
    }
}
