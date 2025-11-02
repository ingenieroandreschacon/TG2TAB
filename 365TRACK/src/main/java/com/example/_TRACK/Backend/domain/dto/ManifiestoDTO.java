package com.example._TRACK.Backend.domain.dto;


import java.math.BigDecimal;
import java.time.LocalDate;

public class ManifiestoDTO {
    private Integer manNumero;
    private LocalDate manFechExped;
    private String vehiculo;
    private String ciudadOrigen;
    private String ciudadDestino;
    private String conductor;
    private String celular;
    private String gps;
    private String estadoVehiculo;
    private BigDecimal tiempoLugar;

    public ManifiestoDTO(Integer manNumero, LocalDate manFechExped, String vehiculo,
                         String ciudadOrigen, String ciudadDestino, String conductor,
                         String celular,String gps, String estadoVehiculo,
                         BigDecimal tiempoLugar) {
        this.manNumero = manNumero;
        this.manFechExped = manFechExped;
        this.vehiculo = vehiculo;
        this.ciudadOrigen = ciudadOrigen;
        this.ciudadDestino = ciudadDestino;
        this.conductor = conductor;
        this.celular = celular;
        this.gps = gps;
        this.estadoVehiculo = estadoVehiculo;
        this.tiempoLugar = tiempoLugar;
    }

    // getters (si los necesitas para serializar)
    public Integer getManNumero() { return manNumero; }
    public LocalDate getManFechExped() { return manFechExped; }
    public String getVehiculo() { return vehiculo; }
    public String getCiudadOrigen() { return ciudadOrigen; }
    public String getCiudadDestino() { return ciudadDestino; }
    public String getConductor() { return conductor; }
    public String getCelular() { return celular; }
    public String getGps() { return gps; }
    public String getEstadoVehiculo() { return estadoVehiculo; }
 BigDecimal getTiempoLugar() { return tiempoLugar; }
}
