
/*

const style = document.createElement('style');
style.innerHTML = `
.toastify .toast-close,
.toastify-close {
  opacity: 1 !important;
  display: block !important;
  font-weight: bold;
  font-size: 16px;
  color: #dc3545 !important;
position: absolute;
top: 8px;
right: 10px;
cursor: pointer;
}`;
document.head.appendChild(style);
*/


const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = new URL('./ToastUtils.css', import.meta.url).href;
document.head.appendChild(link);


// archivo: toast.js
export function mostrarToast(mensaje, tipo = "info", duration = 4000, botonesABloquear = []) {
    const botones = botonesABloquear
        .map(id => document.getElementById(id))
        .filter(btn => btn);

    botones.forEach(btn => {
        btn.disabled = true;
        btn.style.pointerEvents = "none";
        btn.style.opacity = "0.9";
    });

    const estilos = {
        success:  { icono: "✅", background: "linear-gradient(to right, #d4edda, #c3e6cb)", color: "#155724" },
        warning:  { icono: "⚠️", background: "linear-gradient(to right, #fff3cd, #ffeeba)", color: "#856404" },
        error:    { icono: "❌", background: "linear-gradient(to right, #f8d7da, #f5c6cb)", color: "#721c24" },
        info:     { icono: "ℹ️", background: "linear-gradient(to right, #d1ecf1, #bee5eb)", color: "#0c5460" },
        security: { icono: "🔒", background: "linear-gradient(to right, #e2e3e5, #d6d8db)", color: "#343a40" }
    };

    const config = estilos[tipo] || estilos["info"];

    const toast = Toastify({
        text: `${config.icono} ${mensaje}`,
        duration: duration,
        close: true,
        gravity: "top",
        position: "right",
        stopOnFocus: true,
        style: {
            background: config.background,
            color: config.color,
            fontSize: "14px",
            borderRadius: "8px",
            padding: "12px 40px 12px 16px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        },
        onClick: () => {
            toast.hideToast();
        },
        callback: () => {
            botones.forEach(btn => {
                btn.disabled = false;
                btn.style.pointerEvents = "auto";
                btn.style.opacity = "1";
            });
        }
    });

    toast.showToast();
}
