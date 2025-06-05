package com.example._TRACK.Backend.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example._TRACK.Backend.Services.sendEmailService;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/informes")
public class InformeControllerFront {

    @Autowired
    private sendEmailService sendEmailService;

    @PostMapping("/enviar-archivo")
    public ResponseEntity<?> recibirYEnviarArchivo(
            @RequestParam("archivo") MultipartFile archivo,
            @RequestParam("correo") String correo) {

        try {
            byte[] contenido = archivo.getBytes();
            String nombre = archivo.getOriginalFilename();
            String tipo = archivo.getContentType();

            sendEmailService.enviarConAdjunto(
                    correo,
                    "Informe solicitado a 365TrackLog",
                    "Adjunto encontrarás el informe gracias por tu confianza , cualquier duda no dudes en Contactarnos  https://365tracklog.ticach.com",
                    contenido,
                    nombre,
                    tipo
            );

            return ResponseEntity.ok("Enviado con éxito");
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Error al procesar el archivo");
        }
    }

}
