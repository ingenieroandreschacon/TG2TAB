package com.example._TRACK.Backend.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(schema = "dbo", name = "ultimo_manifiesto") // ← usa el nombre EXISTENTE
public class UltimoManifiesto {

    // 🔑 Clave primaria real (sin autogenerar)
    @Id
    @Column(name = "ManNumero")
    private Integer manNumero;

    // 📅 Fechas y datos principales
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

    // 🚛 Conductor
    @Size(max = 50)
    @Column(name = "DNI_CONDUCTOR", length = 50)
    private String dniConductor;

    @Size(max = 100)
    @Column(name = "CONDUCTOR", length = 100)
    private String conductor;

    @Size(max = 50)
    @Column(name = "CELULAR", length = 50)
    private String celular;

    // 🧾 Datos de destino
    @Size(max = 100)
    @Column(name = "DESTINATARIO", length = 100)
    private String destinatario;

    @Size(max = 100)
    @Column(name = "DESCARGA_EN", length = 100)
    private String descargaEn;

    // 🧩 Otros datos
    @Column(name = "MANIFIESTO")
    private Integer manifiesto;

    @Column(name = "HoraActualizacion")
    private Instant horaActualizacion;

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

    // 📏 Distancias / kilómetros
    @Column(name = "KMULTIMO")
    private Integer kmultimo;

    @Column(name = "ULTIMO_CAMBIO")
    private Integer ultimoCambio;

    @Column(name = "FECHA_CAMBIO")
    private LocalDate fechaCambio;

    // ⏱️ Tiempos y estados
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

    // 🚚 Trailer
    @Size(max = 10)
    @Column(name = "TRAILER", length = 10)
    private String trailer;

    // 🔋 Estado del vehículo
    @Column(name = "ESTADO_IGNICION")
    private Integer estadoIgnicion;

    @Size(max = 20)
    @Column(name = "ESTADO_VEHICULO", length = 20)
    private String estadoVehiculo;

    @Column(name = "TIEMPO_LUGAR", precision = 18)
    private BigDecimal tiempoLugar;
}
