package com.example._TRACK.Backend;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.token.TokenService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/token")
public class TokenController {

    @Autowired
    private TokenService tokenService;

    /**
     * Endpoint para obtener el token de acceso.
     *
     * @return ResponseEntity con el mensaje de éxito o error.
     */
    @PostMapping("/fetch")
    public ResponseEntity<String> fetchToken() {
        try {
            String token = tokenService.getAccessToken();
            if (token != null) {
                // Si el token se obtiene correctamente, devuelve un mensaje de éxito
                return ResponseEntity.ok("Token fetched and saved successfully: " + token);
            } else {
                // Si el token es nulo, indica que hubo un problema con la obtención del token
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Error fetching the token. Please check the logs for more details.");
            }
        } catch (Exception e) {
            // Captura cualquier excepción y responde con un error más detallado
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error occurred while fetching the token: " + e.getMessage());
        }
    }
}
