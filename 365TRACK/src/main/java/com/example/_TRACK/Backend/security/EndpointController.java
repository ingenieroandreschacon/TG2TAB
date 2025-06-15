// EndpointController.java
package com.example._TRACK.Backend.security;

import com.example._TRACK.Backend.security.EndpointDefinition;
import com.example._TRACK.Backend.security.ModuleEndpointMap;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/modulos")
public class EndpointController {

    @GetMapping("/{modulo}/endpoints")
    public ResponseEntity<?> obtenerEndpointsPorModulo(@PathVariable String modulo) {
        List<EndpointDefinition> endpoints = ModuleEndpointMap.MODULE_ENDPOINTS.get(modulo);

        if (endpoints == null) {
            return ResponseEntity
                    .badRequest()
                    .body("❌ Módulo no encontrado o no tiene endpoints registrados");
        }

        return ResponseEntity.ok(endpoints);
    }
}
