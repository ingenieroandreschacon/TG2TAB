package com.example._TRACK.Backend.domain.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "vehiculo")
public class Vehiculo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String placa;              // Ejemplo: "FNL821"

    private String marca;              // Ejemplo: "Chevrolet"
    private String modelo;             // Ejemplo: "NHR"
    private String tipo;               // Ejemplo: "Camión"
    private String color;              // Ejemplo: "Blanco"
    private String empresaPropietaria; // Ejemplo: "Transportes Alza"
    private String estado;             // Ejemplo: "Activo"
    private Double odometro;           // Kilometraje actual del vehículo
    private String año;                // Ejemplo: "2015"

    // Getters y setters manuales
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPlaca() {
        return placa;
    }

    public void setPlaca(String placa) {
        this.placa = placa;
    }

    public String getMarca() {
        return marca;
    }

    public void setMarca(String marca) {
        this.marca = marca;
    }

    public String getModelo() {
        return modelo;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getEmpresaPropietaria() {
        return empresaPropietaria;
    }

    public void setEmpresaPropietaria(String empresaPropietaria) {
        this.empresaPropietaria = empresaPropietaria;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public Double getOdometro() {
        return odometro;
    }

    public void setOdometro(Double odometro) {
        this.odometro = odometro;
    }

    public String getAño() {
        return año;
    }

    public void setAño(String año) {
        this.año = año;
    }
}
