package com.example._TRACK.Backend.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

@Entity
@Table(name = "manifiesto")
public class Manifiesto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private int numeroManifiesto;  // Autoincremental


    private Instant fechaManifiesto;  // Fecha del reporte

    @NotNull
    private String origen;

    @NotNull
    private String destino;

    @ManyToOne
    @JoinColumn(name = "conductor_id")
    private Conductor conductor;

    private String producto;

    @ManyToOne
    @JoinColumn(name = "vehiculo_id")
    private Vehiculo vehiculo;  // Relación con un único Vehiculo

    private String empresaGeneradora;


    private String descripcion;  // Relato o descripción del estado del reporte

    @PrePersist
    public void prePersist() {
        if (fechaManifiesto == null) {
            fechaManifiesto = Instant.now();  // Asigna la fecha y hora actual
        }
    }

    // Getters y setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public int getNumeroManifiesto() {
        return numeroManifiesto;
    }

    public void setNumeroManifiesto(int numeroManifiesto) {
        this.numeroManifiesto = numeroManifiesto;
    }

    public Instant getFechaManifiesto() {
        return fechaManifiesto;
    }

    public void setFechaManifiesto(Instant fechaReporte) {
        this.fechaManifiesto = fechaReporte;
    }





    public String getOrigen() {
        return origen;
    }

    public void setOrigen(String origen) {
        this.origen = origen;
    }

    public String getDestino() {
        return destino;
    }

    public void setDestino(String destino) {
        this.destino = destino;
    }

    public Conductor getConductor() {
        return conductor;
    }

    public void setConductor(Conductor conductor) {
        this.conductor = conductor;
    }

    public String getProducto() {
        return producto;
    }

    public void setProducto(String producto) {
        this.producto = producto;
    }

    public Vehiculo getVehiculo() {
        return vehiculo;
    }

    public void setVehiculo(Vehiculo vehiculo) {
        this.vehiculo = vehiculo;
    }

    public String getEmpresaGeneradora() {
        return empresaGeneradora;
    }

    public void setEmpresaGeneradora(String empresaGeneradora) {
        this.empresaGeneradora = empresaGeneradora;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }




}
