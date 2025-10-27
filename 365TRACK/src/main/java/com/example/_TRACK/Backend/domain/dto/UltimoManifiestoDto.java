package com.example._TRACK.Backend.domain.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class UltimoManifiestoDto {

    @JsonProperty("ManNumero")          private Integer manNumero;
    @JsonProperty("ManFechExped")       private LocalDate manFechExped;
    @JsonProperty("VEHICULO")           private String vehiculo;
    @JsonProperty("CIUDAD_ORIGEN")      private String ciudadOrigen;
    @JsonProperty("CIUDAD_DESTINO")     private String ciudadDestino;
    @JsonProperty("DNI_CONDUCTOR")      private String dniConductor;
    @JsonProperty("CONDUCTOR")          private String conductor;
    @JsonProperty("CELULAR")            private String celular;
    @JsonProperty("DESTINATARIO")       private String destinatario;
    @JsonProperty("DESCARGA_EN")        private String descargaEn;
    @JsonProperty("MANIFIESTO")         private Integer manifiesto;
    @JsonProperty("HoraActualizacion")  private LocalDateTime horaActualizacion;
    @JsonProperty("PLACA")              private String placa;
    @JsonProperty("GPS")                private String gps;
    @JsonProperty("CORDENADAS")         private String cordenadas;
    @JsonProperty("PUNTO_CLIENTE")      private String puntoCliente;
    @JsonProperty("DIRECCION")          private String direccion;
    @JsonProperty("KMULTIMO")           private Integer kmultimo;
    @JsonProperty("ULTIMO_CAMBIO")      private Integer ultimoCambio;
    @JsonProperty("FECHA_CAMBIO")       private LocalDate fechaCambio;
    @JsonProperty("FALTA")              private Integer falta;
    @JsonProperty("ESTADO")             private String estado;
    @JsonProperty("FALTAV")             private Integer faltav;
    @JsonProperty("ULTIMA_FECHA_LEG")   private LocalDate ultimaFechaLeg;
    @JsonProperty("ULTIMOKM")           private Integer ultimokm;
    @JsonProperty("TRAILER")            private String trailer;
    @JsonProperty("ESTADO_IGNICION")    private Integer estadoIgnicion;
    @JsonProperty("ESTADO_VEHICULO")    private String estadoVehiculo;
    @JsonProperty("TIEMPO_LUGAR")       private BigDecimal tiempoLugar;

    public UltimoManifiestoDto() {}

    public UltimoManifiestoDto(
            Integer manNumero, LocalDate manFechExped, String vehiculo, String ciudadOrigen, String ciudadDestino,
            String dniConductor, String conductor, String celular, String destinatario, String descargaEn,
            Integer manifiesto, LocalDateTime horaActualizacion, String placa, String gps, String cordenadas,
            String puntoCliente, String direccion, Integer kmultimo, Integer ultimoCambio, LocalDate fechaCambio,
            Integer falta, String estado, Integer faltav, LocalDate ultimaFechaLeg, Integer ultimokm, String trailer,
            Integer estadoIgnicion, String estadoVehiculo, BigDecimal tiempoLugar
    ) {
        this.manNumero = manNumero;
        this.manFechExped = manFechExped;
        this.vehiculo = vehiculo;
        this.ciudadOrigen = ciudadOrigen;
        this.ciudadDestino = ciudadDestino;
        this.dniConductor = dniConductor;
        this.conductor = conductor;
        this.celular = celular;
        this.destinatario = destinatario;
        this.descargaEn = descargaEn;
        this.manifiesto = manifiesto;
        this.horaActualizacion = horaActualizacion;
        this.placa = placa;
        this.gps = gps;
        this.cordenadas = cordenadas;
        this.puntoCliente = puntoCliente;
        this.direccion = direccion;
        this.kmultimo = kmultimo;
        this.ultimoCambio = ultimoCambio;
        this.fechaCambio = fechaCambio;
        this.falta = falta;
        this.estado = estado;
        this.faltav = faltav;
        this.ultimaFechaLeg = ultimaFechaLeg;
        this.ultimokm = ultimokm;
        this.trailer = trailer;
        this.estadoIgnicion = estadoIgnicion;
        this.estadoVehiculo = estadoVehiculo;
        this.tiempoLugar = tiempoLugar;
    }

    // getters (o usa tu IDE para generarlos)
    public Integer getManNumero() { return manNumero; }
    public LocalDate getManFechExped() { return manFechExped; }
    public String getVehiculo() { return vehiculo; }
    public String getCiudadOrigen() { return ciudadOrigen; }
    public String getCiudadDestino() { return ciudadDestino; }
    public String getDniConductor() { return dniConductor; }
    public String getConductor() { return conductor; }
    public String getCelular() { return celular; }
    public String getDestinatario() { return destinatario; }
    public String getDescargaEn() { return descargaEn; }
    public Integer getManifiesto() { return manifiesto; }
    public LocalDateTime getHoraActualizacion() { return horaActualizacion; }
    public String getPlaca() { return placa; }
    public String getGps() { return gps; }
    public String getCordenadas() { return cordenadas; }
    public String getPuntoCliente() { return puntoCliente; }
    public String getDireccion() { return direccion; }
    public Integer getKmultimo() { return kmultimo; }
    public Integer getUltimoCambio() { return ultimoCambio; }
    public LocalDate getFechaCambio() { return fechaCambio; }
    public Integer getFalta() { return falta; }
    public String getEstado() { return estado; }
    public Integer getFaltav() { return faltav; }
    public LocalDate getUltimaFechaLeg() { return ultimaFechaLeg; }
    public Integer getUltimokm() { return ultimokm; }
    public String getTrailer() { return trailer; }
    public Integer getEstadoIgnicion() { return estadoIgnicion; }
    public String getEstadoVehiculo() { return estadoVehiculo; }
    public java.math.BigDecimal getTiempoLugar() { return tiempoLugar; }
}
