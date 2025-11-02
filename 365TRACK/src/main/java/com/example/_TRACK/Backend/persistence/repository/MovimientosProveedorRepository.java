package com.example._TRACK.Backend.persistence.repository;



import com.example._TRACK.Backend.domain.dto.MovimientosProveedorDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

@Repository
public class MovimientosProveedorRepository {

    private final JdbcTemplate jdbc;

    public MovimientosProveedorRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<MovimientosProveedorDto> ejecutar(
            LocalDate fechaDesde,
            LocalDate fechaHasta,
            String vehiculo,
            String busqueda1,
            String busqueda2,
            String busqueda3
    ) {
        // Importante: SQL Server → usa parámetros posicionales en el EXEC
        final String sql = """
            EXEC dbo.SP_MovimientosProveedor
                 @FechaDesde = ?, 
                 @FechaHasta = ?, 
                 @VEHICULO   = ?, 
                 @Busqueda1  = ?, 
                 @Busqueda2  = ?, 
                 @Busqueda3  = ?
            """;

        return jdbc.query(
                sql,
                ps -> {
                    ps.setObject(1, fechaDesde); // Spring convierte LocalDate → java.sql.Date
                    ps.setObject(2, fechaHasta);
                    ps.setObject(3, vacioANull(vehiculo));
                    ps.setObject(4, vacioANull(busqueda1));
                    ps.setObject(5, vacioANull(busqueda2));
                    ps.setObject(6, vacioANull(busqueda3));
                },
                new MovimientosRowMapper()
        );
    }

    private static String vacioANull(String s) {
        return (s == null || s.trim().isEmpty()) ? null : s.trim();
    }

    private static class MovimientosRowMapper implements RowMapper<MovimientosProveedorDto> {
        @Override
        public MovimientosProveedorDto mapRow(ResultSet rs, int rowNum) throws SQLException {
            MovimientosProveedorDto d = new MovimientosProveedorDto();
            d.setMovTip(rs.getString("MOV_TIP"));
            d.setMovNum(safeLong(rs, "MOV_NUM"));
            d.setMovFec(rs.getDate("MOV_FEC") != null ? rs.getDate("MOV_FEC").toLocalDate() : null);
            d.setMovCue(rs.getString("MOV_CUE"));
            d.setMovDet(rs.getString("MOV_DET"));
            d.setMovDeb(rs.getBigDecimal("MOV_DEB"));
            d.setMovCre(rs.getBigDecimal("MOV_CRE"));
            d.setNitProveedor(rs.getString("NIT_PROVEEDOR"));
            d.setNomProveedor(rs.getString("NOM_PROVEEDOR"));
            d.setCentroCosto(rs.getString("CENTRO_COSTO"));
            d.setVehiculo(rs.getString("VEHICULO"));
            d.setMovUsu(rs.getString("MOV_USU"));
            d.setCausadoPor(rs.getString("CAUSADO_POR"));
            return d;
        }

        private Long safeLong(ResultSet rs, String col) throws SQLException {
            long v = rs.getLong(col);
            return rs.wasNull() ? null : v;
        }
    }
}
