import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function PantallaPago({ session, setVista, planSeleccionado, fetchSuscripcion }) {
  const [numeroTarjeta, setNumeroTarjeta] = useState("");
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [cvv, setCvv] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [errores, setErrores] = useState({});

  
  const validarCampos = () => {
  const nuevosErrores = {};

  
  if (!/^\d{16}$/.test(numeroTarjeta)) {
    nuevosErrores.numeroTarjeta =
      "La tarjeta debe tener exactamente 16 dígitos numéricos.";
  }

  
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,}$/.test(nombre)) {
    nuevosErrores.nombre =
      "Ingresa un nombre válido (solo letras).";
  }

  
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fecha)) {
    nuevosErrores.fecha =
      "Formato inválido. Usa MM/YY.";
  } else {
    const [mes, anio] = fecha.split("/");
    const fechaActual = new Date();
    const anioCompleto = 2000 + parseInt(anio);
    const fechaExpiracion = new Date(anioCompleto, mes);

    if (fechaExpiracion < fechaActual) {
      nuevosErrores.fecha =
        "La tarjeta está vencida.";
    }
  }

  
  if (!/^\d{3,4}$/.test(cvv)) {
    nuevosErrores.cvv =
      "El CVV debe tener 3 o 4 dígitos.";
  }

  setErrores(nuevosErrores);

  return Object.keys(nuevosErrores).length === 0;
};
  
  const procesarPago = async () => {

    if (!validarCampos()) {
  return;
}

    if (!session?.user?.id || !planSeleccionado?.id) {
      setMensaje("No se pudo identificar el usuario o el plan");
      return;
    }

    setMensaje("");
    setCargando(true);

    const fechaInicio = new Date();
    const fechaFin = new Date();
    fechaFin.setMonth(fechaFin.getMonth() + 1);

    try {
      const userId = session.user.id;

      const { error: errorActualizar } = await supabase
        .from("suscripciones")
        .update({ estado: "inactivo" })
        .eq("usuario_id", userId)
        .eq("estado", "activo");

      if (errorActualizar) throw errorActualizar;

      const { error: errorInsertar } = await supabase
        .from("suscripciones")
        .insert({
          usuario_id: userId,
          plan_id: planSeleccionado.id,
          estado: "activo",
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
        });

      if (errorInsertar) throw errorInsertar;

      if (typeof fetchSuscripcion === "function") {
        await fetchSuscripcion(userId);
      }

      setMensaje("Pago exitoso");
      setTimeout(() => {
        setVista("planes");
      }, 1500);
    } catch (error) {
      setMensaje("Error al procesar pago");
      console.error("Error en pago:", error);
    } finally {
      setCargando(false);
    }
  };
  
  const activarPlanGratis = async () => {

  const confirmar = confirm(
    "Tu plan Premium seguirá activo hasta el final del periodo. Luego se activará el plan Gratis.\n\n¿Deseas continuar?"
  );

  if (!confirmar) return;

  if (!session?.user?.id || !planSeleccionado?.id) {
    setMensaje("No se pudo identificar el usuario o el plan");
    return;
  }

  setCargando(true);
  setMensaje("");

  try {

    const userId = session.user.id;

    // obtener plan activo actual
    const { data: activa } = await supabase
      .from("suscripciones")
      .select("fecha_fin")
      .eq("usuario_id", userId)
      .eq("estado", "activo")
      .single();

    if (!activa?.fecha_fin) {
      setMensaje("No se encontró suscripción activa");
      setCargando(false);
      return;
    }

    // crear suscripción GRATIS programada
    const { error } = await supabase
      .from("suscripciones")
      .insert({
        usuario_id: userId,
        plan_id: planSeleccionado.id,
        estado: "programado",
        fecha_inicio: activa.fecha_fin,
        fecha_fin: null
      });

    if (error) throw error;

    setMensaje("Cambio a plan gratis programado correctamente");

    setTimeout(() => {
      setVista("planes");
    }, 1500);

  } catch (error) {

    console.error(error);
    setMensaje("Error al programar cambio");

  } finally {

    setCargando(false);

  }

};



  return (
    <div className="max-w-md mx-auto mt-12 space-y-6">

    {/* Resumen del plan */}
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-bold mb-2">
        {planSeleccionado?.nombre}
      </h2>
      <p className="text-gray-600 mb-2">
        {planSeleccionado?.descripcion}
      </p>
      <p className="text-2xl font-bold text-blue-600">
        ${planSeleccionado?.precio}/mes
      </p>
      <p className="text-sm text-gray-500 mt-1">
        Se renovará automáticamente cada mes.
      </p>
    </div>

    {/* Formulario */}
    <div className="bg-white rounded-xl shadow p-6">
      <h3 className="text-lg font-semibold mb-4">
        💳 Información de pago
      </h3>

      {planSeleccionado?.precio > 0 && (
        <>
        <div>
          <input
            type="text"
            placeholder="Número de tarjeta"
            value={numeroTarjeta}
            onChange={(e) => setNumeroTarjeta(e.target.value)}
            className="w-full mb-3 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          />
          {errores.numeroTarjeta && (
        <p className="text-red-500 text-sm mt-1 mb-3">
          {errores.numeroTarjeta}
        </p>
      )}
    </div>
          <div>
          <input
            type="text"
            placeholder="Nombre en la tarjeta"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full mb-3 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          />
        {errores.nombre && (
          <p className="text-red-500 text-sm mt-1 mb-3">
            {errores.nombre}
          </p>

        )}
        </div>

          <div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="MM/YY"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full mb-3 p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />
        {errores.fecha && (
          <p className="text-red-500 text-sm mt-1 mb-3">
            {errores.fecha}
          </p>
        )}
        </div>

        <div>
            <input
              type="text"
              placeholder="CVV"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            />

            {errores.cvv && (
          <p className="text-red-500 text-sm mt-1 mb-3">
            {errores.cvv}
          </p>
        )}
          </div>
          </div>
        </>
      )}

      <button
        onClick={() => {
          if (planSeleccionado.precio === 0) {
            activarPlanGratis();
          } else {
            procesarPago();
          }
        }}
        disabled={cargando}
        className="w-full mt-6 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:bg-green-400"
      >
        {cargando ? "Procesando pago..." : "Confirmar pago"}
      </button>

      {mensaje && (
        <p className="mt-4 text-center text-sm font-medium text-green-600">
          {mensaje}
        </p>
      )}
    </div>

  </div>
  );
}
