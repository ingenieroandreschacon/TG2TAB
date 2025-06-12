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
        // Toggle del menú principal
        hamburger.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            this.classList.toggle("active");
            navbarCenter.classList.toggle("active");
        });

        // Cerrar menú al hacer clic fuera
        document.addEventListener("click", function (e) {
            if (!navbarCenter.contains(e.target) && !hamburger.contains(e.target)) {
                hamburger.classList.remove("active");
                navbarCenter.classList.remove("active");
            }
        });

        // Manejar submenús en móvil
        menuItems.forEach(item => {
            const link = item.querySelector("a");
            if (link) {
                link.addEventListener("click", function (e) {
                    if (window.innerWidth <= 1024) {
                        e.preventDefault();
                        item.classList.toggle("active");

                        // Cerrar otros submenús abiertos
                        menuItems.forEach(otherItem => {
                            if (otherItem !== item) {
                                otherItem.classList.remove("active");
                            }
                        });
                    }
                });
            }
        });

        // Cerrar todos los menús al redimensionar a desktop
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

// Inicializar el reloj inmediatamente
updateClock();
setInterval(updateClock, 1000);

// Exportar funciones para acceso global
window.setupHamburgerMenu = setupHamburgerMenu;
window.updateClock = updateClock;


function cerrarSesion() {
    localStorage.removeItem("token");
    window.location.href = "/login.html";
}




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