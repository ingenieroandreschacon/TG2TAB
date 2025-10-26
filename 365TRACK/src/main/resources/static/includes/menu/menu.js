// 🕒 Reloj en tiempo real
function updateClock() {
    const clock = document.getElementById("clock");
    if (clock) {
        const now = new Date();
        clock.textContent = now.toLocaleTimeString();
    }
}

setInterval(updateClock, 1000);
updateClock();

// Menú hamburguesa
function setupHamburgerMenu() {
    const hamburger = document.getElementById("hamburger");
    const navbarCenter = document.querySelector(".navbar-center");
    const menuItems = document.querySelectorAll(".menu-item-with-submenu");

    if (hamburger && navbarCenter) {
        hamburger.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            this.classList.toggle("active");
            navbarCenter.classList.toggle("active");
        });

        document.addEventListener("click", function (e) {
            if (!navbarCenter.contains(e.target) && !hamburger.contains(e.target)) {
                hamburger.classList.remove("active");
                navbarCenter.classList.remove("active");
            }
        });

        menuItems.forEach(item => {
            const link = item.querySelector("a");
            if (link) {
                link.addEventListener("click", function (e) {
                    if (window.innerWidth <= 1024) {
                        e.preventDefault();
                        item.classList.toggle("active");
                        menuItems.forEach(otherItem => {
                            if (otherItem !== item) {
                                otherItem.classList.remove("active");
                            }
                        });
                    }
                });
            }
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 1024) {
                hamburger.classList.remove("active");
                navbarCenter.classList.remove("active");
                menuItems.forEach(item => {
                    item.classList.remove("active");
                });
            }
        });
    }
}




(function () {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const modulos = payload.modulos || [];

        const permisos = {
            "MODULO_GPS": [
                'a[href="/index.html"]',
                'a[href="/modulos/gps/odometro.html"]',
                'a[href="/modulos/gps/alarmas.html"]'
            ],
            "MODULO_MANTENIMIENTO": [
                'a[href="/modulos/mantenimiento/ordentrabajo.html"]',
                'a[href="/modulos/mantenimiento/trabajos.html"]',
                'a[href="/modulos/mantenimiento/repuestos.html"]',
                'a[href="/modulos/mantenimiento/rutinas.html"]',
                'a[href="/modulos/mantenimiento/programacion.html"]'
            ],
            "MODULO_SERVICIOS": [
                'a[href="/modulos/servicios/camaras.html"]'
            ],
            "MODULO_CONTROL": [
                'a[href="/modulos/controltrafico/estado vehiculos.html"]',
                'a[href="/modulos/controltrafico/seguimientos.html"]'
            ],
            "MODULO_PESV": [
                'a[href="/modulos/pesv/checklist.html"]',
                'a[href="/modulos/pesv/habitosconduccion.html"]'
            ],
            "MODULO_INFORME": [
                'a[href="/modulos/informes/detallerecorrido.html"]',
                'a[href="/modulos/informes/ultimo manifiesto.html"]',
                'a[href="/modulos/informes/trabajos y repuestos.html"]',
            ]
        };

        // 1. Eliminar enlaces no permitidos
        for (const [modulo, rutas] of Object.entries(permisos)) {
            if (!modulos.includes(modulo)) {
                rutas.forEach(selector => {
                    const enlace = document.querySelector(selector);
                    enlace?.remove();
                });
            }
        }

        // 2. Eliminar contenedores de menú sin enlaces visibles
        document.querySelectorAll(".menu-item-with-submenu").forEach(menu => {
            const enlacesVisibles = menu.querySelectorAll(".submenu a");
            if (enlacesVisibles.length === 0) {
                menu.remove();
            }
        });

    } catch (e) {
        console.error("❌ Error al procesar el token:", e);
        localStorage.removeItem("token");
        window.location.href = "/login.html";
    }
})();









// ⏱️ Inicializar reloj
updateClock();
setInterval(updateClock, 1000);

// 🌍 Exportar funciones
window.setupHamburgerMenu = setupHamburgerMenu;
window.updateClock = updateClock;


function cerrarSesion() {
    // Borrar almacenamiento local y de sesión
    localStorage.clear();
    sessionStorage.clear();

    // Borrar todas las cookies del dominio actual
    document.cookie.split(";").forEach(cookie => {
        const nombre = cookie.split("=")[0].trim();
        document.cookie = `${nombre}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
    });

    // Redirigir con parámetro para forzar "no caché"
    const noCacheUrl = `/login.html?nocache=${Date.now()}`;
    window.location.href = noCacheUrl;
}







/*
function cerrarSesion() {
    localStorage.removeItem("token");
    window.location.href = "/login.html";
}
*/
// 👤 Dropdown de usuario
const btnUsuario = document.getElementById("btnUsuario");
const menuUsuario = document.getElementById("menuUsuario");

btnUsuario.addEventListener("click", function (e) {
    e.stopPropagation();
    menuUsuario.style.display = menuUsuario.style.display === "block" ? "none" : "block";
});

document.addEventListener("click", function (e) {
    if (!btnUsuario.contains(e.target)) {
        menuUsuario.style.display = "none";
    }
});

