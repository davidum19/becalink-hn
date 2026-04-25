import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function AdministrarBecas({ rol, session, suscripcionActiva }) {
  // Derivados
  const esUniversidad = rol === "universidad";
  const nombrePlan = (suscripcionActiva?.nombre || "").trim().toLowerCase();
  const esPlanPro = nombrePlan.includes("universidad pro");
  const usuarioId = session?.user?.id;

  // Estado
  const [becas, setBecas] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [institucion, setInstitucion] = useState("");
  const [tipo, setTipo] = useState("");
  const [nivel, setNivel] = useState("");
  const [pais, setPais] = useState("");
  const [enlace, setEnlace] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [becaEditando, setBecaEditando] = useState(null);
  
  

  // Helpers
  const limpiarFormulario = () => {
    setBecaEditando(null);
    setTitulo("");
    setDescripcion("");
    setInstitucion("");
    setTipo("");
    setNivel("");
    setPais("");
    setEnlace("");
    setFechaLimite("");
    setMensaje("");
    setErrorMsg("");
    
    
  };

  const validarFormulario = () => {
    if (
      !titulo.trim() ||
      !descripcion.trim() ||
      !institucion.trim() ||
      !tipo.trim() ||
      !nivel.trim() ||
      !pais.trim() ||
      !enlace.trim() ||
      !fechaLimite.trim() 
      
    ) {
      setErrorMsg("Por favor completa todos los campos obligatorios.");
      return false;
    }

    return true;
  };

  // Async
  const fetchBecas = async () => {
    let query = supabase.from("becas").select("*");

    if (esUniversidad) {
      if (!usuarioId) {
        setBecas([]);
        return;
      }
      query = query.eq("creador_id", usuarioId);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(`Error cargando becas: ${error.message}`);
      return;
    }

    setBecas(data || []);
  };

  const crearBeca = async (e) => {
    e.preventDefault();

    setMensaje("");
    setErrorMsg("");

    if (!validarFormulario()) {
      return;
    }

    if (!usuarioId) {
      setErrorMsg("No se pudo identificar el usuario.");
      return;
    }

    let esPlanProActual = esPlanPro;

    if (esUniversidad) {
      const { data: suscripcionesActivas, error: errorSuscripcion } = await supabase
        .from("suscripciones")
        .select("planes(nombre)")
        .eq("usuario_id", usuarioId)
        .eq("estado", "activo");

      if (errorSuscripcion && errorSuscripcion.code !== "PGRST116") {
        setErrorMsg(`Error obteniendo plan activo: ${errorSuscripcion.message}`);
        return;
      }

      const nombresPlanesActivos = (suscripcionesActivas || [])
        .map((suscripcion) => (suscripcion?.planes?.nombre || "").trim().toLowerCase())
        .filter(Boolean);

      if (nombresPlanesActivos.length > 0) {
        esPlanProActual = nombresPlanesActivos.some((nombre) => nombre.includes("universidad pro"));
      }
    }

    if (esUniversidad && !esPlanProActual) {
      const hoy = new Date().toISOString().split("T")[0];

      const { count, error: errorCount } = await supabase
        .from("becas")
        .select("*", { count: "exact", head: true })
        .eq("creador_id", usuarioId)
        .gte("fecha_limite_postulacion", hoy);

      if (errorCount) {
        setErrorMsg("Error verificando limite de convocatorias.");
        return;
      }

      if (count >= 3) {
        setErrorMsg(
          "Has alcanzado el limite de 3 convocatorias activas en el plan Basico. Actualiza a Universidad Pro para publicar mas."
        );
        return;
      }
    }

    const { data, error } = await supabase
      .from("becas")
      .insert([
        {
          titulo,
          descripcion,
          institucion,
          tipo,
          nivel,
          pais,
          enlace,
          fecha_limite_postulacion: fechaLimite,
          creador_id: usuarioId,
          
          
        },
      ])
      .select()
      .single();

    if (error) {
      setErrorMsg(`No se pudo crear la beca: ${error.message}`);
      return;
    }

    setTitulo("");
    setDescripcion("");
    setInstitucion("");
    setTipo("");
    setNivel("");
    setPais("");
    setEnlace("");
    setFechaLimite("");
    
    

    if (data) {
      setBecas((prev) => [data, ...prev]);
    } else {
      fetchBecas();
    }

    setMensaje("Beca creada correctamente");
  };

  const actualizarBeca = async (e) => {
    e.preventDefault();

    setMensaje("");
    setErrorMsg("");

    if (!validarFormulario()) {
      return;
    }

    let query = supabase
      .from("becas")
      .update({
        titulo,
        descripcion,
        institucion,
        tipo,
        nivel,
        pais,
        enlace,
        fecha_limite_postulacion: fechaLimite,
        
        
      })
      .eq("id", becaEditando.id);

    if (esUniversidad) {
      query = query.eq("creador_id", usuarioId);
    }

    const { error } = await query;

    if (!error) {
      setBecaEditando(null);
      fetchBecas();
      limpiarFormulario();
      setMensaje("Beca actualizada correctamente");
    } else {
      setErrorMsg(`No se pudo actualizar la beca: ${error.message}`);
    }
  };

  const eliminarBeca = async (id) => {
    const confirmar = window.confirm("Estas seguro de eliminar esta beca? Esta accion no se puede deshacer.");

    if (!confirmar) return;

    let query = supabase.from("becas").delete().eq("id", id);

    if (esUniversidad) {
      query = query.eq("creador_id", usuarioId);
    }

    const { error } = await query;

    if (!error) {
      fetchBecas();
      limpiarFormulario();
      setMensaje("Beca eliminada correctamente");
    } else {
      setErrorMsg(`No se pudo eliminar la beca: ${error.message}`);
    }
  };

  // UI handlers
  const editarBeca = (beca) => {
    setBecaEditando(beca);
    setTitulo(beca.titulo);
    setDescripcion(beca.descripcion);
    setInstitucion(beca.institucion);
    setTipo(beca.tipo);
    setNivel(beca.nivel);
    setPais(beca.pais);
    setEnlace(beca.enlace);
    setFechaLimite(beca.fecha_limite_postulacion);
    setMensaje("");
    
    
  };

  // Effects
  useEffect(() => {
    fetchBecas();
  }, [rol, usuarioId]);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-10">
      <h1 className="text-2xl font-bold">{esUniversidad ? "Mis convocatorias" : "Administrar becas"}</h1>

      <form onSubmit={becaEditando ? actualizarBeca : crearBeca} className="bg-white p-6 rounded-xl shadow">
        <h2 className="font-semibold text-lg">{becaEditando ? "Editar beca" : "Crear nueva beca"}</h2>
        <br />

        <input
          className="input mb-4 mr-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
        />
        <input
          className="input mb-4 mr-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Descripcion"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          required
        />

        <input
          className="input mb-4 mr-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Institucion"
          value={institucion}
          onChange={(e) => setInstitucion(e.target.value)}
          required
        />

        <select
          className="input mb-4 mr-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          required
        >
          <option value="">Tipo</option>
          <option value="Beca">Beca</option>
          <option value="Intercambio">Intercambio</option>
          <option value="Programa">Programa</option>
        </select>

        <div className="flex flex-wrap items-end gap-4 mb-4">
          <select
            className="input  px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={nivel}
            onChange={(e) => setNivel(e.target.value)}
          >
            <option value="">Nivel academico</option>
            <option value="Colegio">Colegio</option>
            <option value="Tecnico">Tecnico</option>
            <option value="Universitario">Universitario</option>
          </select>

          <input
            className="input  px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Pais"
            value={pais}
            onChange={(e) => setPais(e.target.value)}
          />

          <input
            className="input px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enlace oficial"
            value={enlace}
            onChange={(e) => setEnlace(e.target.value)}
          />

          <div className="flex flex-col">
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha limite de postulacion</label>
            <input
              className="input  px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Fecha limite"
              type="date"
              value={fechaLimite}
              onChange={(e) => setFechaLimite(e.target.value)}
              required
            />
          </div>

         
        

        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition mt-4"
        >
          {becaEditando ? "Actualizar beca" : "Crear beca"}
        </button>

        {becaEditando && (
          <button
            type="button"
            onClick={limpiarFormulario}
            className="w-full mt-2 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition"
          >
            Cancelar edicion
          </button>
        )}

        {mensaje && <p className="text-green-600 font-semibold">{mensaje}</p>}
        {errorMsg && <p className="text-red-600 font-semibold">{errorMsg}</p>}
      </form>

      <div className="space-y-4">
        <h2 className="font-semibold text-lg">
          {esUniversidad ? "Mis convocatorias registradas" : "Becas registradas"}
        </h2>

        {becas.map((beca) => (
          <div key={beca.id} className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold">{beca.titulo}</h3>
            <p className="text-sm text-gray-600">{beca.institucion}</p>
            <p className="text-xs text-gray-500">
              {beca.tipo} · {beca.pais}  
            </p>
            <div className="flex gap-2 mt-4">
              <button onClick={() => editarBeca(beca)} className="px-4 py-2 text-sm bg-gray-200 rounded">
                Editar
              </button>
              <button
                onClick={() => eliminarBeca(beca.id)}
                className="px-4 py-2 text-sm bg-red-500 text-white rounded"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdministrarBecas;
