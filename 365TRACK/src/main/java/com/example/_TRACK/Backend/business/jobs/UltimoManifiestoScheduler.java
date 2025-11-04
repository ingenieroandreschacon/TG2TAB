package com.example._TRACK.Backend.business.jobs;

import com.example._TRACK.Backend.business.service.UltimoManifiestoService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Ejecuta automáticamente la consulta de manifiestos cada 5 minutos.
 */
@Component
public class UltimoManifiestoScheduler {

    private final UltimoManifiestoService service;

    public UltimoManifiestoScheduler(UltimoManifiestoService service) {
        this.service = service;
        System.out.println(">>> Bean UltimoManifiestoScheduler creado");
    }

    /**
     * Ejecuta el procedimiento SP_ConsultarUltimoManifiesto cada 5 minutos.
     */
    @Scheduled(fixedRate = 5 * 60 * 1000) // cada 5 minutos = 300000 ms
    public void ejecutarCada5Minutos() {
        try {
            System.out.println("🕒 Ejecutando SP_ConsultarUltimoManifiesto (cada 5 min)...");
            service.consultar("TODOS");
            System.out.println("✅ Consulta ejecutada correctamente a las " + java.time.LocalTime.now());
        } catch (Exception e) {
            System.err.println("❌ Error en ejecución automática: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
