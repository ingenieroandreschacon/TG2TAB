package com.example._TRACK.Backend.security;



import com.example._TRACK.Backend.security.EndpointDefinition;
import com.example._TRACK.Backend.security.ModuleEndpointMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class ModuloEndpointController {

    @GetMapping("/api/modulos/endpoints")
    public Map<String, List<EndpointDefinition>> obtenerEndpointsPorModulo() {
        return ModuleEndpointMap.MODULE_ENDPOINTS;
    }
}
