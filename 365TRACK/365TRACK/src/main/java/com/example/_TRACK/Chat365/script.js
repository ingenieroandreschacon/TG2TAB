
function validarFormulario() {
  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const error = document.getElementById("error");

  if (!nombre || !correo) {
    error.textContent = "Por favor completa todos los campos.";
    return false;
  }

  if (!correo.includes("@")) {
    error.textContent = "El correo no es válido.";
    return false;
  }

  alert("Formulario enviado correctamente.");
  error.textContent = "";
  return true;
}
