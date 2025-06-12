package com.example._TRACK;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertTrue;

public class LoginTest2 {
    private WebDriver driver;

    @BeforeEach
    public void setUp() {
      //  System.setProperty("webdriver.chrome.driver", "H:\\Downloads\\chromedriver-win64\\chromedriver.exe");
        System.setProperty("webdriver.chrome.driver", "H:\\Downloads\\chromedriver-win64\\chromedriver.exe");
        driver = new ChromeDriver();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
    }

    // ✅ TESTS CORRECTOS
    @Test public void testLoginAdmin()  { loginCorrecto("admin", "admin123"); }
    @Test public void testLoginUser1()  { loginCorrecto("user1", "pass1"); }
    @Test public void testLoginUser2()  { loginCorrecto("user2", "pass2"); }
    @Test public void testLoginUser3()  { loginCorrecto("user3", "pass3"); }

    // ❌ TESTS INCORRECTOS
    @Test public void testLoginAdminIncorrecto()  { loginIncorrecto("admin", "wrongpass"); }
    @Test public void testLoginUser1Incorrecto()  { loginIncorrecto("user1", "wrongpass"); }
    @Test public void testLoginUser2Incorrecto()  { loginIncorrecto("user2", "wrongpass"); }
    @Test public void testLoginUser3Incorrecto()  { loginIncorrecto("user3", "wrongpass"); }

    // MÉTODOS REUTILIZABLES
    private void loginCorrecto(String username, String password) {
        driver.get("http://localhost:8080/login2.html");

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("username")));

        driver.findElement(By.id("username")).clear();
        driver.findElement(By.id("username")).sendKeys(username);
        driver.findElement(By.id("password")).clear();
        driver.findElement(By.id("password")).sendKeys(password);
        driver.findElement(By.tagName("button")).click();

        wait.until(ExpectedConditions.urlContains("dashboard.html"));
        assertTrue(driver.getCurrentUrl().endsWith("dashboard.html"));
    }

    private void loginIncorrecto(String username, String password) {
        driver.get("http://localhost:8080/login2.html");

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("username")));

        driver.findElement(By.id("username")).clear();
        driver.findElement(By.id("username")).sendKeys(username);
        driver.findElement(By.id("password")).clear();
        driver.findElement(By.id("password")).sendKeys(password);
        driver.findElement(By.tagName("button")).click();

        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("error-message")));
        String errorText = driver.findElement(By.id("error-message")).getText();
        assertTrue(errorText.contains("Credenciales incorrectas"));
    }

    @AfterEach
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}
