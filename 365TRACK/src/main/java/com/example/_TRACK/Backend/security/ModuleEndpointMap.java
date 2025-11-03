package com.example._TRACK.Backend.security;

import java.util.List;
import java.util.Map;

public class ModuleEndpointMap {
    public static final Map<String, List<EndpointDefinition>> MODULE_ENDPOINTS = Map.of(
            "MODULO_GPS", List.of(

                    new EndpointDefinition("/api/location/status", "GET", "VER_PLACAS"),
                    new EndpointDefinition("/api/location/placas", "GET", "VER_PLACAS")

            ),




            "MODULO_INFORME", List.of(
                    new EndpointDefinition("/api/informes/generar-y-enviar", "POST", "EXPORTAR_EXCEL_POR_CORREO"),
                    new EndpointDefinition("/api/location/status", "GET", "VER_PLACAS"),
                    new EndpointDefinition("/api/location/placas", "GET", "VER_PLACAS"),
                    new EndpointDefinition("/api/location/recorrido", "GET", "VER_RECORRIDO"),
                    new EndpointDefinition("/api/informes/enviar-archivo", "POST", "ENVIAR_INFORME_POR_CORREO"),
                    new EndpointDefinition("/api/ultimosmanifiestos", "GET", "VER ULTIMOS MANIFIESTOS")
            ),


            "MODULO_CONTROL", List.of(
                    new EndpointDefinition("/api/informes/generar-y-enviar", "POST", "EXPORTAR_EXCEL_POR_CORREO"),
                    new EndpointDefinition("/api/location/placas", "GET", "VER_PLACAS"),
                    new EndpointDefinition("/api/location/recorrido", "GET", "VER_RECORRIDO"),
                    new EndpointDefinition("/api/vehiculos", "GET", "VER_VEHICULOS"),
                    new EndpointDefinition("/api/reporte/reportefecha", "POST", "VER_REPORTE_POR_FECHA"),
                    new EndpointDefinition("/api/reporte/{id}", "PUT", "EDITAR_REPORTE"),
                    new EndpointDefinition("/api/reporte/{id}", "DELETE", "ELIMINAR_REPORTE"),
                    new EndpointDefinition("/api/informes/enviar-archivo", "POST", "ENVIAR_INFORME_POR_CORREO"),
                    new EndpointDefinition("/api/reporte", "POST", "CREAR_REPORTE"),
                 //   new EndpointDefinition("/api/manifiestos/vehiculo/{vehiculoId}", "GET", "VER_MANIFIESTOS_POR_VEHICULO"),
                    new EndpointDefinition("/api/manifiestos", "GET", "VER MANIFIESTOS")
                   // new EndpointDefinition("/api/manifiestos/conductorMan/{manifiestoId}", "GET", "VER_CONDUCTOR_POR_MANIFIESTO")

            )

    );
}
