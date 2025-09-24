package com.example._TRACK.Backend.domain.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Reporte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;  // ID del reporte


    @Column(
            name = "registrado_en"

    )

    private Instant registradoEn;  // Fecha del reporte

    @ManyToOne
    @JoinColumn(name = "vehiculo_id")
    private Vehiculo vehiculo;  // Vehículo que realiza el reporte

    private String estadoReporte;  // Estado del reporte (Ej. "En ruta", "Detenido")

    @ManyToOne
    @JoinColumn(name = "conductor_id")
    private Conductor conductor;  // Conductor relacionado con el reporte

    @ManyToOne
    @JoinColumn(name = "manifiesto_id")
    private Manifiesto manifiesto;  // Manifiesto asociado al reporte

    @ManyToOne(optional = true)
    @JoinColumn(name = "location_data_id")
    private LocationData locationData;  // Ubicación en el momento del reporte

    private String descripcion;  // Relato o descripción del estado del reporte

    @PrePersist
    public void prePersist() {
        if (registradoEn == null) {
            registradoEn = Instant.now();  // Asigna la fecha y hora actual
        }
    }

    // Getters y Setters manuales
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Instant getRegistradoEn() {
        return registradoEn;
    }

    public void setRegistradoEn(Instant fechaReporte) {
        this.registradoEn = fechaReporte;
    }

    public Vehiculo getVehiculo() {
        return vehiculo;
    }

    public void setVehiculo(Vehiculo vehiculo) {
        this.vehiculo = vehiculo;
    }

    public String getEstadoReporte() {
        return estadoReporte;
    }

    public void setEstadoReporte(String estadoReporte) {
        this.estadoReporte = estadoReporte;
    }

    public Conductor getConductor() {
        return conductor;
    }

    public void setConductor(Conductor conductor) {
        this.conductor = conductor;
    }

    public Manifiesto getManifiesto() {
        return manifiesto;
    }

    public void setManifiesto(Manifiesto manifiesto) {
        this.manifiesto = manifiesto;
    }

    public LocationData getLocationData() {
        return locationData;
    }

    public void setLocationData(LocationData locationData) {
        this.locationData = locationData;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }
}
