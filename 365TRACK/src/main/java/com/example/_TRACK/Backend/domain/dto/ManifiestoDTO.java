package com.example._TRACK.Backend.domain.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ManifiestoDTO {
    private final Integer manNumero;
    private final LocalDate manFechExped;
    private final String vehiculo;
    private final String ciudadOrigen;
    private final String ciudadDestino;
    private final String destinatario;
    private final String conductor;
    private final String celular;
    private final String gps;
    private final String estadoVehiculo;
    private final BigDecimal tiempoLugar;

    public ManifiestoDTO(Integer manNumero,
                         LocalDate manFechExped,
                         String vehiculo,
                         String ciudadOrigen,
                         String ciudadDestino,
                         String destinatario,
                         String conductor,
                         String celular,
                         String gps,
                         String estadoVehiculo,
                         BigDecimal tiempoLugar) {
        this.manNumero = manNumero;
        this.manFechExped = manFechExped;
        this.vehiculo = vehiculo;
        this.ciudadOrigen = ciudadOrigen;
        this.ciudadDestino = ciudadDestino;
        this.destinatario = destinatario;
        this.conductor = conductor;
        this.celular = celular;
        this.gps = gps;
        this.estadoVehiculo = estadoVehiculo;
        this.tiempoLugar = tiempoLugar;
    }

    public Integer getManNumero() { return manNumero; }
    public LocalDate getManFechExped() { return manFechExped; }
    public String getVehiculo() { return vehiculo; }
    public String getCiudadOrigen() { return ciudadOrigen; }
    public String getCiudadDestino() { return ciudadDestino; }
    public String getdestinatario() { return destinatario; }
    public String getConductor() { return conductor; }
    public String getCelular() { return celular; }
    public String getGps() { return gps; }
    public String getEstadoVehiculo() { return estadoVehiculo; }
    public BigDecimal getTiempoLugar() { return tiempoLugar; }
}
