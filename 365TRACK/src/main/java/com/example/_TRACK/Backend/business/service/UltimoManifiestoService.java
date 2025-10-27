package com.example._TRACK.Backend.business.service;

import com.example._TRACK.Backend.persistence.repository.UltimoManifiestoRepository;
import org.springframework.stereotype.Service;

/**
 * Servicio encargado de la lógica de negocio relacionada con la consulta de manifiestos.
 * Llama al procedimiento almacenado [dbo].[SP_ConsultarUltimoManifiesto] a través del repositorio.
 */
@Service
public class UltimoManifiestoService {
    private static final java.util.List<String> ALLOWED = java.util.List.of("TODOS","VIENENCOSTA","VANCOSTA");
    private final UltimoManifiestoRepository repo;

    public UltimoManifiestoService(UltimoManifiestoRepository repo) { this.repo = repo; }

    public java.util.List<com.example._TRACK.Backend.domain.dto.UltimoManifiestoDto> consultar(String filtro) {
        if (filtro == null || filtro.isBlank()) filtro = "TODOS";
        filtro = filtro.toUpperCase();
        if (!ALLOWED.contains(filtro)) throw new IllegalArgumentException("Filtro inválido: " + filtro);

        return repo.ejecutar(filtro).stream().map(this::toDto).toList();
    }

    private com.example._TRACK.Backend.domain.dto.UltimoManifiestoDto toDto(
            com.example._TRACK.Backend.persistence.projection.UltimoManifiestoSpRow r) {

        return new com.example._TRACK.Backend.domain.dto.UltimoManifiestoDto(
                r.getManNumero(),
                r.getManFechExped(),
                r.getVehiculo(),
                r.getCiudadOrigen(),
                r.getCiudadDestino(),
                r.getDniConductor(),
                r.getConductor(),
                r.getCelular(),
                r.getDestinatario(),
                r.getDescargaEn(),
                r.getManifiesto(),
                r.getHoraActualizacion(),
                r.getPlaca(),
                r.getGps(),
                r.getCordenadas(),
                r.getPuntoCliente(),
                r.getDireccion(),
                r.getKmultimo(),
                r.getUltimoCambio(),
                r.getFechaCambio(),
                r.getFalta(),
                r.getEstado(),
                r.getFaltav(),
                r.getUltimaFechaLeg(),
                r.getUltimokm(),
                r.getTrailer(),
                r.getEstadoIgnicion(),
                r.getEstadoVehiculo(),
                r.getTiempoLugar()
        );
    }
}