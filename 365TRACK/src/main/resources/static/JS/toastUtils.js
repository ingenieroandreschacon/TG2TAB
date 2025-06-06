// archivo: toastUtils.js

export function mostrarToast(mensaje, tipo = "error", duration = 3000, botonesABloquear = []) {
    const botones = botonesABloquear.map(id => document.getElementById(id)).filter(btn => btn);

    botones.forEach(btn => btn.disabled = true);

    Toastify({
        text: mensaje,
        duration: duration,
        close: true,
        gravity: "top",
        position:
            "right",
        stopOnFocus: true,
        style: {
            background: tipo === "error"
                ? "linear-gradient(to right, #e74c3c, #c0392b)"
                : "linear-gradient(to right, #2ecc71, #27ae60)",
            color: "#fff",
            fontSize: "14px",
            borderRadius: "8px",
            padding: "12px 16px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        },
        callback: () => {
            botones.forEach(btn => btn.disabled = false);
        }
    }).showToast();
}
