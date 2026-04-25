import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function Seguimiento({ session }) {
  // State
  const [seguimientos, setSeguimientos] = useState([]);
  const [filtro, setFiltro] = useState("Todos");
  

  // Helpers
  const obtenerColorEstado = (estado) => {
    switch (estado) {
      case "Interesado":
        return "bg-blue-100 text-blue-700";
      case "Pendiente de aplicar":
        return "bg-yellow-100 text-yellow-700";
      case "Aplicado":
        return "bg-green-100 text-green-700";
      default:
        return "";
    }
  };

  // Async
  const obtenerSeguimientos = async () => {
    const { data, error } = await supabase
      .from("seguimiento")
      .select(`
        id,
        estado,
        becas (
          titulo,
          institucion,
          pais,
          enlace
        )
      `)
      .eq("user_id", session.user.id);

    if (!error) {
      setSeguimientos(data);
    }
  };

  const actualizarEstado = async (id, nuevoEstado) => {
    const { error } = await supabase.from("seguimiento").update({ estado: nuevoEstado }).eq("id", id);

    if (!error) {
      setSeguimientos((prev) =>
        prev.map((item) => (item.id === id ? { ...item, estado: nuevoEstado } : item))
      );
    }
  };

  const eliminarSeguimiento = async (id) => {
    const confirmar = window.confirm("Eliminar esta beca de tu seguimiento?");
    if (!confirmar) return;

    const { error } = await supabase.from("seguimiento").delete().eq("id", id);

    if (!error) {
      obtenerSeguimientos();
    }
  };

  // Derivados
  const seguimientosFiltrados = seguimientos.filter((item) =>
    filtro === "Todos" ? true : item.estado === filtro
  );

  // Effects
  useEffect(() => {
    if (session?.user?.id) {
      obtenerSeguimientos();
    }
  }, [session]);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Seguimiento</h1>
        <p className="text-gray-600 mb-8">Lleva un control personal de las becas que te interesan.</p>

        <div className="mb-6">
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="Todos">Todos</option>
            <option value="Interesado">Interesado</option>
            <option value="Pendiente de aplicar">Pendiente de aplicar</option>
            <option value="Aplicado">Aplicado</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {seguimientos.length === 0 ? (
            <p className="text-gray-500">Aun no has agregado becas a seguimiento.</p>
          ) : (
            seguimientosFiltrados.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition">
                <h3 className="text-lg font-semibold text-gray-800">{item.becas.titulo}</h3>

                <p className="text-sm text-gray-600 mb-4">{item.becas.institucion}</p>
                <p className="text-sm text-gray-600 mb-4">{item.becas.pais}</p>

                <div className="flex flex-col gap-3">
                  <select
                    value={item.estado}
                    onChange={(e) => actualizarEstado(item.id, e.target.value)}
                    className={`border rounded-lg px-3 py-2 text-md ${obtenerColorEstado(item.estado)}`}
                  >
                    <option value="Interesado">Interesado</option>
                    <option value="Pendiente de aplicar">Pendiente de aplicar</option>
                    <option value="Aplicado">Aplicado</option>
                  </select>

                  


                  <button
                    onClick={() => eliminarSeguimiento(item.id)}
                    className="text-red-600 text-md hover:underline"
                  >
                    Eliminar
                  </button>
                  <a
                    href={item.becas.enlace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Ver beca
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        <p className="text-sm text-gray-400 mt-10">
          * Este seguimiento es informativo y no representa el estado oficial de una postulacion.
        </p>
      </div>
    </div>
  );
}

export default Seguimiento;
