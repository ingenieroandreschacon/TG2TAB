package com.example._TRACK.Backend.security;

import java.util.Map;

public class ModuleRouteMap {
    public static final Map<String, String> MODULE_ROUTE_PREFIXES = Map.of(
            "MODULO_GPS", "/modulos/gps/**",
            "MODULO_CONTROL", "/modulos/controltrafico/**",
            "MODULO_MANTENIMIENTO", "/modulos/mantenimiento/**",
            "MODULO_INFORME", "/modulos/informes/**",
            "MODULO_PESV", "/modulos/pesv/**",
            "MODULO_SERVICIOS", "/modulos/servicios/**"
    );
}
