

if (!token) {
    window.location.href = "/login.html";
} else {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const role = payload.role;

        if (role !== "ROLE_ADMIN" && role !== "ROLE_INFORME") {
            document.body.innerHTML = `
                <div style="
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background-color: #f4f4f4;
                    color: #333;
                    text-align: center;
                ">
                    <h1 style="font-size: 6rem; margin: 0;">403</h1>
                    <h2 style="margin: 10px 0;">Acceso Denegado</h2>
                    <p style="font-size: 1.2rem; max-width: 500px;">
                        No tienes permiso para acceder a esta página. Contacta con el administrador si crees que es un error.
                    </p>
                    <a href="/index.html" style="
                        margin-top: 20px;
                        padding: 10px 20px;
                        background-color: #007bff;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        transition: background-color 0.3s ease;
                    " onmouseover="this.style.backgroundColor='#0056b3'"
                       onmouseout="this.style.backgroundColor='#007bff'">
                        Volver al inicio
                    </a>
                </div>
            `;
        }
    } catch (e) {
        window.location.href = "/login.html";
    }
}
