package com.example._TRACK.Backend.domain.dto;



import java.math.BigDecimal;
import java.time.LocalDate;

public class MovimientosProveedorDto {
    private String movTip;
    private Long   movNum;
    private LocalDate movFec;
    private String movCue;
    private String movDet;
    private BigDecimal movDeb;
    private BigDecimal movCre;
    private String nitProveedor;
    private String nomProveedor;
    private String centroCosto;
    private String vehiculo;
    private String movUsu;
    private String causadoPor;

    // Getters/Setters
    public String getMovTip() { return movTip; }
    public void setMovTip(String movTip) { this.movTip = movTip; }

    public Long getMovNum() { return movNum; }
    public void setMovNum(Long movNum) { this.movNum = movNum; }

    public LocalDate getMovFec() { return movFec; }
    public void setMovFec(LocalDate movFec) { this.movFec = movFec; }

    public String getMovCue() { return movCue; }
    public void setMovCue(String movCue) { this.movCue = movCue; }

    public String getMovDet() { return movDet; }
    public void setMovDet(String movDet) { this.movDet = movDet; }

    public BigDecimal getMovDeb() { return movDeb; }
    public void setMovDeb(BigDecimal movDeb) { this.movDeb = movDeb; }

    public BigDecimal getMovCre() { return movCre; }
    public void setMovCre(BigDecimal movCre) { this.movCre = movCre; }

    public String getNitProveedor() { return nitProveedor; }
    public void setNitProveedor(String nitProveedor) { this.nitProveedor = nitProveedor; }

    public String getNomProveedor() { return nomProveedor; }
    public void setNomProveedor(String nomProveedor) { this.nomProveedor = nomProveedor; }

    public String getCentroCosto() { return centroCosto; }
    public void setCentroCosto(String centroCosto) { this.centroCosto = centroCosto; }

    public String getVehiculo() { return vehiculo; }
    public void setVehiculo(String vehiculo) { this.vehiculo = vehiculo; }

    public String getMovUsu() { return movUsu; }
    public void setMovUsu(String movUsu) { this.movUsu = movUsu; }

    public String getCausadoPor() { return causadoPor; }
    public void setCausadoPor(String causadoPor) { this.causadoPor = causadoPor; }
}