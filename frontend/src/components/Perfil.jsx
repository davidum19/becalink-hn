import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function Perfil({ user, onRolActualizado }) {
  // State
  const [nombre, setNombre] = useState("");
  const [nivel, setNivel] = useState("");
  const [paisInteres, setPaisInteres] = useState("");
  const [nombreInstitucion, setNombreInstitucion] = useState("");
  const [paisInstitucion, setPaisInstitucion] = useState("");
  const [sitioWeb, setSitioWeb] = useState("");
  const [correoContacto, setCorreoContacto] = useState("");
  const [paisesDisponibles, setPaisesDisponibles] = useState([]);
  const [perfilExiste, setPerfilExiste] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [rol, setRol] = useState("usuario");
  
  
  

  // Derivados
  const rolRegistro =
    user?.user_metadata?.tipo_registro === "universidad" ? "universidad" : "usuario";
  const rolVista = perfilExiste ? rol || rolRegistro : rolRegistro;
  const esUniversidad = rolVista === "universidad";

  // Async
  const obtenerPerfil = async () => {
    const { data, error } = await supabase
      .from("perfiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error) return;

    if (data) {
      setNombre(data.nombre_completo || "");
      setNivel(data.nivel_academico || "");
      setPaisInteres(data.pais_interes || "");
      setNombreInstitucion(data.nombre_institucion || "");
      setPaisInstitucion(data.pais_institucion || "");
      setSitioWeb(data.sitio_web || "");
      setCorreoContacto(data.correo_contacto || "");
      setPerfilExiste(true);
      
      

      if (data.rol) {
        setRol(data.rol);
        if (typeof onRolActualizado === "function") {
          onRolActualizado(data.rol);
        }
      }
    }
  };

  const obtenerPaises = async () => {
    const { data } = await supabase.from("becas").select("pais");

    if (data) {
      const paisesUnicos = [...new Set(data.map((b) => b.pais))];
      setPaisesDisponibles(paisesUnicos);
    }
  };

  const guardarPerfil = async () => {
    setMensaje("");

    const rolRegistroActual =
      user?.user_metadata?.tipo_registro === "universidad" ? "universidad" : "usuario";
    const rolFinal = perfilExiste ? rol || rolRegistroActual : rolRegistroActual;
    const esUniversidadFinal = rolFinal === "universidad";

    if (!nombre.trim()) {
      setMensaje("El nombre completo es obligatorio.");
      return;
    }

    if (esUniversidadFinal && !nombreInstitucion.trim()) {
      setMensaje("El nombre de la institucion es obligatorio.");
      return;
    }

    if (!esUniversidadFinal && (!nivel || !paisInteres)) {
      setMensaje("Completa nivel academico y pais de interes.");
      return;
    }

    const payload = {
      nombre_completo: nombre,
      rol: rolFinal,
      nivel_academico: esUniversidadFinal ? null : nivel,
      pais_interes: esUniversidadFinal ? null : paisInteres,
      nombre_institucion: esUniversidadFinal ? nombreInstitucion : null,
      pais_institucion: esUniversidadFinal ? paisInstitucion : null,
      sitio_web: esUniversidadFinal ? sitioWeb : null,
      correo_contacto: esUniversidadFinal ? correoContacto : null,
      
      
    };

    if (perfilExiste) {
      const { error } = await supabase.from("perfiles").update(payload).eq("user_id", user.id);

      if (!error) {
        setMensaje("Perfil actualizado correctamente");
        if (typeof onRolActualizado === "function") {
          onRolActualizado(rolFinal);
        }
      } else {
        setMensaje("Error actualizando perfil.");
      }

      return;
    }

    const { error } = await supabase.from("perfiles").insert([
      {
        user_id: user.id,
        ...payload,
      },
    ]);

    if (!error) {
      setPerfilExiste(true);
      setRol(rolFinal);
      if (typeof onRolActualizado === "function") {
        onRolActualizado(rolFinal);
      }
      setMensaje("Perfil guardado correctamente");
    } else {
      setMensaje("Error guardando perfil.");
    }
  };

  // Effects
  useEffect(() => {
    obtenerPerfil();
    obtenerPaises();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow p-6 mb-8">
      <h2 className="text-2xl font-bold text-gray-800">Mi Perfil</h2>
      <p className="text-sm text-gray-500 mt-1 mb-6">
        {esUniversidad
          ? "Administra tu informacion institucional"
          : "Administra tu información académica"}
      </p>

      <div className="space-y-4">
        <label className="block text-m font-medium text-gray-700 mb-1">Nombre completo</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {esUniversidad ? (
          <>
            <label className="block text-m font-medium text-gray-700 mb-1 mt-4">Nombre de la institucion</label>
            <input
              type="text"
              value={nombreInstitucion}
              onChange={(e) => setNombreInstitucion(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <label className="block text-m font-medium text-gray-700 mb-1 mt-4">Pais de la institucion</label>
            <select
              value={paisInstitucion}
              onChange={(e) => setPaisInstitucion(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione</option>
              {paisesDisponibles.map((pais, index) => (
                <option key={index} value={pais}>
                  {pais}
                </option>
              ))}
            </select>

            <label className="block text-m font-medium text-gray-700 mb-1 mt-4">Sitio web</label>
            <input
              type="text"
              value={sitioWeb}
              onChange={(e) => setSitioWeb(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://..."
            />

            <label className="block text-m font-medium text-gray-700 mb-1 mt-4">Correo de contacto</label>
            <input
              type="email"
              value={correoContacto}
              onChange={(e) => setCorreoContacto(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </>
        ) : (
          <>
            <label className="block text-m font-medium text-gray-700 mb-1 mt-4">Nivel academico</label>
            <select
              value={nivel}
              onChange={(e) => setNivel(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione</option>
              <option value="Colegio">Colegio</option>
              <option value="Tecnico">Tecnico</option>
              <option value="Universitario">Universitario</option>
            </select>

            

            <label className="block text-m font-medium text-gray-700 mb-1 mt-4">Pais de interes</label>
            <select
              value={paisInteres}
              onChange={(e) => setPaisInteres(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione</option>
              {paisesDisponibles.map((pais, index) => (
                <option key={index} value={pais}>
                  {pais}
                </option>
              ))}
            </select>

            



            

              
          </>
        )}
      </div>

      <br />

      <button
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition mt-4"
        onClick={guardarPerfil}
      >
        Guardar perfil
      </button>

      {mensaje && <p className="bg-green-50 font-semibold text-green-600 mt-4">{mensaje}</p>}
    </div>
  );
}

export default Perfil;
