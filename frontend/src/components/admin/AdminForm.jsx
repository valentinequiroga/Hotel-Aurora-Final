import { useState } from "react";
import { isValidEmail } from "../../utils/format";

const VACIO = { name: "", email: "", phone: "", password: "" };

// Mismas reglas que el registro de huéspedes (la API las vuelve a validar)
function validar(datos) {
  const errores = {};
  if (datos.name.trim().length < 3) errores.name = "Ingresá nombre y apellido.";
  if (!isValidEmail(datos.email)) errores.email = "Ingresá un email válido.";
  if (datos.phone && !/^[\d\s+-]{6,}$/.test(datos.phone)) errores.phone = "Solo números, espacios o guiones.";
  if (datos.password.length < 6) errores.password = "Mínimo 6 caracteres.";
  return errores;
}

/*
  Formulario para dar de alta a un empleado de recepción (rol admin).
  onGuardar recibe los datos y tiene que devolver { ok, error } (lo que devuelve createAdmin).
*/
export default function AdminForm({ onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");  // errores que vienen de la API (ej: email repetido)
  const [enviando, setEnviando] = useState(false);

  const cambiarCampo = (evento) => {
    const { name, value } = evento.target;
    setDatos({ ...datos, [name]: value });
    setErrores({ ...errores, [name]: undefined });
    setErrorGeneral("");
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    const encontrados = validar(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    const resultado = await onGuardar(datos);
    setEnviando(false);
    if (!resultado.ok) setErrorGeneral(resultado.error);
  };

  const campo = (name, label, props = {}) => (
    <div>
      <label htmlFor={`admin-${name}`} className="label">{label}</label>
      <input
        id={`admin-${name}`}
        name={name}
        value={datos[name]}
        onChange={cambiarCampo}
        className={`input ${errores[name] ? "border-bad-text" : ""}`}
        aria-invalid={Boolean(errores[name])}
        {...props}
      />
      {errores[name] && <p className="mt-1 text-xs text-bad-text">{errores[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      {campo("name", "Nombre y apellido", { autoComplete: "off" })}
      {campo("email", "Email", { type: "email", autoComplete: "off" })}
      {campo("phone", "Teléfono (opcional)", { type: "tel" })}
      {campo("password", "Contraseña inicial", { type: "text", autoComplete: "new-password" })}
      <p className="text-xs text-muted">
        Pasale esta contraseña al empleado para que ingrese con su email.
      </p>

      {errorGeneral && (
        <p role="alert" className="rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad-text">{errorGeneral}</p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn-primary" disabled={enviando}>
          {enviando ? "Creando…" : "Crear administrador"}
        </button>
      </div>
    </form>
  );
}
