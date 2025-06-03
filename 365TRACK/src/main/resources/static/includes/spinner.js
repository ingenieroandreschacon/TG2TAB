// includes/spinner.js

function mostrarSpinner(mensaje = "Procesando solo tardara unos minutos...") {
    const overlay = document.getElementById("spinner-overlay");
    const msg = document.getElementById("spinner-message");

    if (msg) msg.textContent = mensaje;
    if (overlay) {
        overlay.style.display = "flex";
        document.body.classList.add("no-scroll");
    }
}

function ocultarSpinner() {
    const overlay = document.getElementById("spinner-overlay");

    if (overlay) {
        overlay.style.display = "none";
        document.body.classList.remove("no-scroll");
    }
}
