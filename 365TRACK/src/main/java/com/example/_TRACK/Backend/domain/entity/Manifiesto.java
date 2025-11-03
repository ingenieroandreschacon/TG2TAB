package com.example._TRACK.Backend.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "manifiesto")
public class Manifiesto {

    @Id
    @Column(name = "ManNumero")
    private Integer manNumero;

    @Column(name = "ManFechExped")
    private LocalDate manFechExped;

    @Size(max = 50)
    @Column(name = "VEHICULO", length = 50)
    private String vehiculo;

    @Size(max = 100)
    @Column(name = "CIUDAD_ORIGEN", length = 100)
    private String ciudadOrigen;

    @Size(max = 100)
    @Column(name = "CIUDAD_DESTINO", length = 100)
    private String ciudadDestino;

    @Size(max = 50)
    @Column(name = "DNI_CONDUCTOR", length = 50)
    private String dniConductor;

    @Size(max = 100)
    @Column(name = "CONDUCTOR", length = 100)
    private String conductor;

    @Size(max = 50)
    @Column(name = "CELULAR", length = 50)
    private String celular;

    @Size(max = 100)
    @Column(name = "DESTINATARIO", length = 100)
    private String destinatario;

    @Size(max = 100)
    @Column(name = "DESCARGA_EN", length = 100)
    private String descargaEn;

    @Column(name = "MANIFIESTO")
    private Integer manifiesto;

    @Column(name = "HoraActualizacion")
    private OffsetDateTime horaActualizacion;

    @Size(max = 50)
    @Column(name = "PLACA", length = 50)
    private String placa;

    @Size(max = 255)
    @Column(name = "GPS")
    private String gps;

    @Size(max = 50)
    @Column(name = "CORDENADAS", length = 50)
    private String cordenadas;

    @Size(max = 100)
    @Column(name = "PUNTO_CLIENTE", length = 100)
    private String puntoCliente;

    @Size(max = 255)
    @Column(name = "DIRECCION")
    private String direccion;

    @Column(name = "KMULTIMO")
    private Integer kmultimo;

    @Column(name = "ULTIMO_CAMBIO")
    private Integer ultimoCambio;

    @Column(name = "FECHA_CAMBIO")
    private LocalDate fechaCambio;

    @Column(name = "FALTA")
    private Integer falta;

    @Size(max = 50)
    @Column(name = "ESTADO", length = 50)
    private String estado;

    @Column(name = "FALTAV")
    private Integer faltav;

    @Column(name = "ULTIMA_FECHA_LEG")
    private LocalDate ultimaFechaLeg;

    @Column(name = "ULTIMOKM")
    private Integer ultimokm;

    @Size(max = 10)
    @Column(name = "TRAILER", length = 10)
    private String trailer;

    @Column(name = "ESTADO_IGNICION")
    private Integer estadoIgnicion;

    @Size(max = 20)
    @Column(name = "ESTADO_VEHICULO", length = 20)
    private String estadoVehiculo;

    @Column(name = "TIEMPO_LUGAR", precision = 18)
    private BigDecimal tiempoLugar;


    // ===========================
    // Getters y Setters manuales
    // ===========================

    public Integer getManNumero() {
        return manNumero;
    }

    public void setManNumero(Integer manNumero) {
        this.manNumero = manNumero;
    }

    public LocalDate getManFechExped() {
        return manFechExped;
    }

    public void setManFechExped(LocalDate manFechExped) {
        this.manFechExped = manFechExped;
    }

    public String getVehiculo() {
        return vehiculo;
    }

    public void setVehiculo(String vehiculo) {
        this.vehiculo = vehiculo;
    }

    public String getCiudadOrigen() {
        return ciudadOrigen;
    }

    public void setCiudadOrigen(String ciudadOrigen) {
        this.ciudadOrigen = ciudadOrigen;
    }

    public String getCiudadDestino() {
        return ciudadDestino;
    }

    public void setCiudadDestino(String ciudadDestino) {
        this.ciudadDestino = ciudadDestino;
    }

    public String getDniConductor() {
        return dniConductor;
    }

    public void setDniConductor(String dniConductor) {
        this.dniConductor = dniConductor;
    }

    public String getConductor() {
        return conductor;
    }

    public void setConductor(String conductor) {
        this.conductor = conductor;
    }

    public String getCelular() {
        return celular;
    }

    public void setCelular(String celular) {
        this.celular = celular;
    }

    public String getDestinatario() {
        return destinatario;
    }

    public void setDestinatario(String destinatario) {
        this.destinatario = destinatario;
    }

    public String getDescargaEn() {
        return descargaEn;
    }

    public void setDescargaEn(String descargaEn) {
        this.descargaEn = descargaEn;
    }

    public Integer getManifiesto() {
        return manifiesto;
    }

    public void setManifiesto(Integer manifiesto) {
        this.manifiesto = manifiesto;
    }

    public OffsetDateTime getHoraActualizacion() {
        return horaActualizacion;
    }

    public void setHoraActualizacion(OffsetDateTime horaActualizacion) {
        this.horaActualizacion = horaActualizacion;
    }

    public String getPlaca() {
        return placa;
    }

    public void setPlaca(String placa) {
        this.placa = placa;
    }

    public String getGps() {
        return gps;
    }

    public void setGps(String gps) {
        this.gps = gps;
    }

    public String getCordenadas() {
        return cordenadas;
    }

    public void setCordenadas(String cordenadas) {
        this.cordenadas = cordenadas;
    }

    public String getPuntoCliente() {
        return puntoCliente;
    }

    public void setPuntoCliente(String puntoCliente) {
        this.puntoCliente = puntoCliente;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public Integer getKmultimo() {
        return kmultimo;
    }

    public void setKmultimo(Integer kmultimo) {
        this.kmultimo = kmultimo;
    }

    public Integer getUltimoCambio() {
        return ultimoCambio;
    }

    public void setUltimoCambio(Integer ultimoCambio) {
        this.ultimoCambio = ultimoCambio;
    }

    public LocalDate getFechaCambio() {
        return fechaCambio;
    }

    public void setFechaCambio(LocalDate fechaCambio) {
        this.fechaCambio = fechaCambio;
    }

    public Integer getFalta() {
        return falta;
    }

    public void setFalta(Integer falta) {
        this.falta = falta;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public Integer getFaltav() {
        return faltav;
    }

    public void setFaltav(Integer faltav) {
        this.faltav = faltav;
    }

    public LocalDate getUltimaFechaLeg() {
        return ultimaFechaLeg;
    }

    public void setUltimaFechaLeg(LocalDate ultimaFechaLeg) {
        this.ultimaFechaLeg = ultimaFechaLeg;
    }

    public Integer getUltimokm() {
        return ultimokm;
    }

    public void setUltimokm(Integer ultimokm) {
        this.ultimokm = ultimokm;
    }

    public String getTrailer() {
        return trailer;
    }

    public void setTrailer(String trailer) {
        this.trailer = trailer;
    }

    public Integer getEstadoIgnicion() {
        return estadoIgnicion;
    }

    public void setEstadoIgnicion(Integer estadoIgnicion) {
        this.estadoIgnicion = estadoIgnicion;
    }

    public String getEstadoVehiculo() {
        return estadoVehiculo;
    }

    public void setEstadoVehiculo(String estadoVehiculo) {
        this.estadoVehiculo = estadoVehiculo;
    }

    public BigDecimal getTiempoLugar() {
        return tiempoLugar;
    }

    public void setTiempoLugar(BigDecimal tiempoLugar) {
        this.tiempoLugar = tiempoLugar;
    }
}
