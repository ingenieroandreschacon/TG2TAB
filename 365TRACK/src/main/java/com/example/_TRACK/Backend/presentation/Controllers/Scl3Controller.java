package com.example._TRACK.Backend.presentation.Controllers;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.xpath.*;
import org.w3c.dom.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api")
public class Scl3Controller {

    private static final String URL = "http://integraciones.destinoseguro.co/ws/Dryload";
    private static final String SOAP_ACTION = "http://integraciones.destinoseguro.co/index.php/get_tracking_dispatch_manual";
    private static final String USER = "WSTRANSALZA";
    private static final String PWD  = "ckSmAHANTeST";
    private static final String NIT  = "900264961";

    @GetMapping("/seguimientos-manual")
    public ResponseEntity<?> consultar(@RequestParam String manifest, @RequestParam String plate) {
        try {
            String xml = """
            <soapenv:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                              xmlns:xsd="http://www.w3.org/2001/XMLSchema"
                              xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                              xmlns:dry="http://integraciones.destinoseguro.co/ws/Dryload">
              <soapenv:Header/>
              <soapenv:Body>
                <dry:get_tracking_dispatch_manual soapenv:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/">
                  <usr xsi:type="xsd:string">%s</usr>
                  <pwd xsi:type="xsd:string">%s</pwd>
                  <nittra xsi:type="xsd:string">%s</nittra>
                  <manifest xsi:type="xsd:string">%s</manifest>
                  <plate xsi:type="xsd:string">%s</plate>
                </dry:get_tracking_dispatch_manual>
              </soapenv:Body>
            </soapenv:Envelope>
            """.formatted(USER, PWD, NIT, manifest, plate);

            var rt = new RestTemplate();
            var headers = new org.springframework.http.HttpHeaders();
            headers.add("Content-Type", "text/xml; charset=utf-8");
            headers.add("SOAPAction", SOAP_ACTION);
            var req = new org.springframework.http.HttpEntity<>(xml, headers);
            var resp = rt.postForEntity(URL, req, String.class);
            String body = resp.getBody();

            var dbf = DocumentBuilderFactory.newInstance();
            dbf.setNamespaceAware(true);
            Document doc = dbf.newDocumentBuilder()
                    .parse(new java.io.ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
            XPath xp = XPathFactory.newInstance().newXPath();

            NodeList items = (NodeList) xp.evaluate(
                    "//*[local-name()='reporttrackingmanual']/*[local-name()='item']",
                    doc, XPathConstants.NODESET
            );

            List<Map<String, Object>> list = new ArrayList<>();
            for (int i = 0; i < items.getLength(); i++) {
                Node it = items.item(i);
                list.add(Map.of(
                        "placa", xp.evaluate("./*[local-name()='placa']/text()", it),
                        "manifiesto", xp.evaluate("./*[local-name()='manifiesto']/text()", it),
                        "tiposeguimiento", xp.evaluate("./*[local-name()='tiposeguimiento']/text()", it),
                        "observacion", xp.evaluate("./*[local-name()='observacion']/text()", it),
                        "usuario", xp.evaluate("./*[local-name()='usuario']/text()", it),
                        "fechaseguimiento", xp.evaluate("./*[local-name()='fechaseguimiento']/text()", it)
                ));
            }

            return ResponseEntity.ok(list);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }


}
