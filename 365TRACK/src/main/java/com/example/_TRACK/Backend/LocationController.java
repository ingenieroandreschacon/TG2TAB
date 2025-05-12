package com.example._TRACK.Backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/location")
public class LocationController {

    @Autowired
    private LocationService locationService;

    @Autowired
    private TokenService tokenService;

    /**
     * Endpoint para consultar el token más reciente (si aún es válido)
     */
    @GetMapping("/token/latest")
    public ResponseEntity<String> getUltimoToken() {
        String token = locationService.getAccessToken(); // método creado en LocationService
        if (token != null) {
            return ResponseEntity.ok("🔐 Token actual válido: " + token);
        } else {
            return ResponseEntity.status(404).body("⚠️ No hay token válido disponible.");
        }
    }

    /**
     * Endpoint para forzar la obtención de un nuevo token
     */
    @PostMapping("/token/refresh")
    public ResponseEntity<String> renovarToken() {
        String nuevoToken = tokenService.getAccessToken();
        if (nuevoToken != null) {
            return ResponseEntity.ok("🔁 Nuevo token obtenido: " + nuevoToken);
        } else {
            return ResponseEntity.status(500).body("❌ Error al obtener nuevo token.");
        }
    }

    /**
     * Endpoint para ejecutar manualmente la consulta de ubicación
     */
    @PostMapping("/fetch")
    public ResponseEntity<String> ejecutarFetch() {
        try {
            locationService.fetchAndSaveLocationData();
            return ResponseEntity.ok("✅ Consulta de ubicación ejecutada correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("❌ Error al ejecutar consulta: " + e.getMessage());
        }
    }
}
