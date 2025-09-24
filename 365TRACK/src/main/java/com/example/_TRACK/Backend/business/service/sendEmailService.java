package com.example._TRACK.Backend.business.service;

import jakarta.mail.internet.MimeMessage;
import jakarta.mail.util.ByteArrayDataSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class sendEmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void enviarConAdjunto(String destinatario, String asunto, String cuerpo, byte[] archivo, String nombreArchivo, String mimeType) {
        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true);

            helper.setTo(destinatario);
            helper.setSubject(asunto);
            helper.setText(cuerpo, true);

            ByteArrayDataSource dataSource = new ByteArrayDataSource(archivo, mimeType);
            helper.addAttachment(nombreArchivo, dataSource);

            mailSender.send(mensaje);
        } catch (Exception e) {
            throw new RuntimeException("❌ Error al enviar el correo: " + e.getMessage(), e);
        }
    }
}
