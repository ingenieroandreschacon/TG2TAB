package com.example._TRACK.validación;

import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;

import static org.junit.jupiter.api.Assertions.*;

public class SeleniumLoginTest {

    private static WebDriver driver;

    @BeforeAll
    public static void setup() {
        // Cambia la ruta a donde tengas chromedriver
        System.setProperty("webdriver.chrome.driver", "C:/drivers/chromedriver.exe");
        driver = new ChromeDriver();
    }

    @AfterAll
    public static void teardown() {
        if (driver != null) {
            driver.quit();
        }
    }

    @Test
    public void testLoginValido() {
        driver.get("http://localhost:8080/login.html");

        WebElement usuario = driver.findElement(By.id("username"));
        WebElement password = driver.findElement(By.id("password"));
        WebElement boton = driver.findElement(By.cssSelector("button[type='submit']"));
        WebElement mensaje = driver.findElement(By.id("message"));

        usuario.sendKeys("admin");
        password.sendKeys("123456");
        boton.click();

        // Esperar un momento para que aparezca mensaje
        try {
            Thread.sleep(1500);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        assertEquals("Login exitoso", mensaje.getText());
    }

    @Test
    public void testLoginInvalido() {
        driver.get("http://localhost:8080/login.html");

        WebElement usuario = driver.findElement(By.id("username"));
        WebElement password = driver.findElement(By.id("password"));
        WebElement boton = driver.findElement(By.cssSelector("button[type='submit']"));
        WebElement mensaje = driver.findElement(By.id("message"));

        usuario.sendKeys("usuarioNoValido");
        password.sendKeys("123456");
        boton.click();

        try {
            Thread.sleep(1500);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        assertEquals("Usuario o contraseña incorrectos", mensaje.getText());
    }
}
