package com.example._TRACK.Backend.security;

public class EndpointDefinition {
    public final String path;
    public final String method;
    public final String action; // Ej: "VER_INFORME", "EXPORTAR_EXCEL"

    public EndpointDefinition(String path, String method, String action) {
        this.path = path;
        this.method = method;
        this.action = action;
    }


    public String getPath() {
        return path;
    }

    public String getMethod() {
        return method;
    }

    public String getAction() {
        return action;
    }






}
