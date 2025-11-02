package com.example._TRACK.Backend.persistence.projection;

import java.math.BigDecimal;
import java.time.LocalDate;

public interface MovimientosProveedorRow {
    String getMOV_TIP();
    Integer getMOV_NUM();
    LocalDate getMOV_FEC();
    String getMOV_CUE();
    String getMOV_DET();
    BigDecimal getMOV_DEB();
    BigDecimal getMOV_CRE();
    String getNIT_PROVEEDOR();
    String getNOM_PROVEEDOR();
    String getCENTRO_COSTO();
    String getVEHICULO();
    String getMOV_USU();
    String getCAUSADO_POR();
}
