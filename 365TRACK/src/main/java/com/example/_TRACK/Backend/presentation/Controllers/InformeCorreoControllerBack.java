package com.example._TRACK.Backend.presentation.Controllers;

import com.example._TRACK.Backend.business.service.InformeCorreoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/informes")
public class InformeCorreoControllerBack {

    @Autowired
    private InformeCorreoService informeCorreoService;

    @PostMapping("/generar-y-enviar")
    public ResponseEntity<?> generarYEnviarInforme(
            @RequestParam String correo,
            @RequestParam String formato,
            @RequestParam String startDate,
            @RequestParam String endDate,
            @RequestParam(required = false) String serviceCode

    ) {

        try {
            informeCorreoService.generarYEnviar(correo, formato, startDate, endDate, serviceCode);
            return ResponseEntity.ok("Informe enviado correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al generar o enviar el informe: " + e.getMessage());
        }
    }
}
