package com.example._TRACK.Backend.security;



import java.util.List;
import java.util.Map;

public class RolePermissionMap {
    public static final Map<String, List<String>> ROLE_PERMISSIONS = Map.of(
            "ROLE_ADMIN", List.of("MODULO_GPS", "MODULO_CONTROL", "MODULO_MANTENIMIENTO", "MODULO_INFORME", "MODULO_PESV", "MODULO_SERVICIOS"),
            "ROLE_AUDITOR", List.of("MODULO_MANTENIMIENTO", "MODULO_CONTROL", "MODULO_INFORME"),
            "ROLE_MANTENIMIENTO", List.of("MODULO_CONTROL","MODULO_GPS","MODULO_INFORME"),
            "ROLE_CONTROL", List.of("MODULO_CONTROL"),
            "ROLE_INFORME", List.of("MODULO_INFORME"),
            "ROLE_PESV", List.of("MODULO_PESV"),
            "ROLE_SERVICIOS", List.of("MODULO_SERVICIOS"),
            "ROLE_GPS", List.of("MODULO_GPS")
    );
}