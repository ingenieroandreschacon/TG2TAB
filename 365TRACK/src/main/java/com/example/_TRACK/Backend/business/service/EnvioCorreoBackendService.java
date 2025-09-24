package com.example._TRACK.Backend.business.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.File;

@Service
public class EnvioCorreoBackendService {

    @Autowired
    private JavaMailSender mailSender;

    public void enviarConAdjunto(String correo, String asunto, String mensaje, File archivo, String nombreAdjunto) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

            helper.setTo(correo);
            helper.setSubject(asunto);
            helper.setText(mensaje);
            helper.addAttachment(nombreAdjunto, new FileSystemResource(archivo));

            mailSender.send(mimeMessage);
        } catch (Exception e) {
            throw new RuntimeException("Error al enviar el correo", e);
        }
    }
}
