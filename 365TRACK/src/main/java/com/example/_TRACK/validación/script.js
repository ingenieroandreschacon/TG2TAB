
function validarFormulario() {
  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const mensaje = document.getElementById("mensaje").value.trim();
  const error = document.getElementById("error");

  if (nombre === "" || correo === "" || mensaje === "") {
    error.textContent = "Todos los campos son obligatorios.";
    return false;
  }

  if (!correo.includes("@")) {
    error.textContent = "El correo debe ser válido.";
    return false;
  }

  error.textContent = "";
  alert("Formulario enviado correctamente");
  return true;
}
