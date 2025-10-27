package com.example._TRACK.Backend.persistence.projection;

public interface UltimoManifiestoSpRow {
    Integer getManNumero();
    java.time.LocalDate getManFechExped();
    String getVehiculo();
    String getCiudadOrigen();
    String getCiudadDestino();
    String getDniConductor();
    String getConductor();
    String getCelular();
    String getDestinatario();
    String getDescargaEn();
    Integer getManifiesto();
    java.time.LocalDateTime getHoraActualizacion();
    String getPlaca();
    String getGps();
    String getCordenadas();
    String getPuntoCliente();
    String getDireccion();
    Integer getKmultimo();
    Integer getUltimoCambio();
    java.time.LocalDate getFechaCambio();
    Integer getFalta();
    String getEstado();
    Integer getFaltav();
    java.time.LocalDate getUltimaFechaLeg();
    Integer getUltimokm();
    String getTrailer();
    Integer getEstadoIgnicion();
    String getEstadoVehiculo();
    java.math.BigDecimal getTiempoLugar();
}
