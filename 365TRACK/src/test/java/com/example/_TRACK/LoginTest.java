package com.example._TRACK;

import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.*;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertTrue;

public class LoginTest {
    private WebDriver driver;

    @BeforeEach
    public void setUp() {
        // Asegúrate que esta ruta al chromedriver.exe sea válida
        System.setProperty("webdriver.chrome.driver", "H:\\Downloads\\chromedriver-win64\\chromedriver.exe");
        driver = new ChromeDriver();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
    }

    // ✅ TESTS EXITOSOS
    @Test public void testLoginAdmin()    { loginCorrecto("admin"); }
    @Test public void testLoginInforme()  { loginCorrecto("informe"); }
    @Test public void testLoginReporte()  { loginCorrecto("reporte"); }

    // ❌ TEST FALLIDO
    @Test public void testLoginFallido() {
        loginIncorrecto("admin", "clave_incorrecta");
    }

    private void loginCorrecto(String username) {
        driver.get("http://localhost:8080/login.html");

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // Espera a que aparezca el captcha
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("captcha-text")));
        String captchaInvertido = driver.findElement(By.id("captcha-text")).getText().replace("Escribe esta palabra al derecho: ", "");
        String captchaResuelto = new StringBuilder(captchaInvertido).reverse().toString();

        driver.findElement(By.id("username")).sendKeys(username);
        driver.findElement(By.id("password")).sendKeys("password");
        driver.findElement(By.id("captcha")).sendKeys(captchaResuelto);

        driver.findElement(By.cssSelector("button.login")).click();

        // Esperar redirección a index.html
        wait.until(ExpectedConditions.urlContains("index.html"));
        assertTrue(driver.getCurrentUrl().endsWith("index.html"));
    }


    private void loginIncorrecto(String username, String password) {
        driver.get("http://localhost:8080/login.html");

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("captcha-text")));
        String captchaInvertido = driver.findElement(By.id("captcha-text")).getText().replace("Escribe esta palabra al derecho: ", "");
        String captchaResuelto = new StringBuilder(captchaInvertido).reverse().toString();

        driver.findElement(By.id("username")).sendKeys(username);
        driver.findElement(By.id("password")).sendKeys(password);
        driver.findElement(By.id("captcha")).sendKeys(captchaResuelto);

        driver.findElement(By.cssSelector("button.login")).click();
        try {
            Thread.sleep(2000); // espera para permitir que se procese el error
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        assertTrue(driver.getCurrentUrl().contains("login.html"));
    }
}
