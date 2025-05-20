
function validarFormulario() {
  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const mensaje = document.getElementById("mensaje").value.trim();
  const error = document.getElementById("error");

  if (nombre === "" || correo === "" || mensaje === "") {
    error.textContent = "Por favor, completa todos los campos.";
    return false;
  }

  if (!correo.includes("@")) {
    error.textContent = "El correo electrónico no es válido.";
    return false;
  }

  alert("Mensaje enviado correctamente.");
  error.textContent = "";
  return true;
}
