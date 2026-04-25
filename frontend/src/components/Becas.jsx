import { supabase } from "../lib/supabase";
import { useEffect, useState } from "react";

function Becas({ becas, session, suscripcionActiva }) {
  // Flags y estado
  const esPremium = suscripcionActiva?.nombre === "Premium";

  const [seguimientosIds, setSeguimientosIds] = useState([]);
  const [perfil, setPerfil] = useState(null);
  const [becasOrdenadas, setBecasOrdenadas] = useState([]);
  const [creadoresProMap, setCreadoresProMap] = useState({});
  const [filtroPais, setFiltroPais] = useState("");
  const [filtroNivel, setFiltroNivel] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [ordenSeleccionado, setOrdenSeleccionado] = useState("urgentes");

  // Datos derivados
  const paisesDisponibles = [...new Set(becas.map((b) => b.pais))];
  const nivelesDisponibles = [...new Set(becas.map((b) => b.nivel))];
  const tiposDisponibles = [...new Set(becas.map((b) => b.tipo))];

  // Helpers
  const esRecomendada = (beca) =>
    perfil && beca.nivel === perfil.nivel_academico && beca.pais === perfil.pais_interes;

  const obtenerBadgeUrgencia = (dias) => {
    if (dias <= 7) return { texto: "Ultimos dias", clase: "bg-red-100 text-red-700" };
    if (dias <= 14) return { texto: "Por vencer", clase: "bg-orange-100 text-orange-700" };
    if (dias <= 30) return { texto: "Cierra pronto", clase: "bg-yellow-100 text-yellow-700" };
    return null;
  };

  const esNueva = (beca) => {
    const hoy = new Date();
    const creada = new Date(beca.created_at);

    const diferencia = hoy - creada;
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));

    return dias <= 7;
  };

  // Funciones async
  const obtenerSeguimientos = async () => {
    const { data } = await supabase
      .from("seguimiento")
      .select("beca_id")
      .eq("user_id", session.user.id);

    if (data) {
      setSeguimientosIds(data.map((item) => item.beca_id));
    }
  };

  const obtenerPerfilUsuario = async () => {
    const { data } = await supabase
      .from("perfiles")
      .select("nivel_academico, pais_interes")
      .eq("user_id", session.user.id)
      .single();

    if (data) {
      setPerfil(data);
    }
  };

  const verConvocatoria = async (beca) => {
    try {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);

      const { data: vistaHoy } = await supabase
        .from("vistas_beca")
        .select("id")
        .eq("beca_id", beca.id)
        .eq("user_id", session?.user?.id)
        .gte("created_at", hoy.toISOString())
        .limit(1);

      if (!vistaHoy || vistaHoy.length === 0) {
        await supabase.from("vistas_beca").insert({
          beca_id: beca.id,
          user_id: session?.user?.id,
        });
      }
    } catch (error) {
      console.error("Error registrando vista:", error);
    }

    window.open(beca.enlace, "_blank");
  };

  const agregarASeguimiento = async (becaId) => {
    if (!session?.user?.id) {
      alert("Debes iniciar sesion para agregar seguimientos.");
      return;
    }

    if (seguimientosIds.includes(becaId)) return;

    const { error } = await supabase.from("seguimiento").insert([
      {
        user_id: session.user.id,
        beca_id: becaId,
      },
    ]);

    if (error) {
      alert("Esta beca ya esta en tu seguimiento.");
    } else {
      setSeguimientosIds((prev) => [...prev, becaId]);
      alert("Beca agregada a seguimiento.");
    }
  };

  // Effects
  useEffect(() => {
    if (session?.user?.id) {
      obtenerSeguimientos();
    } else {
      setSeguimientosIds([]);
    }
  }, [session]);

  useEffect(() => {
    if (session?.user?.id) {
      obtenerPerfilUsuario();
    }
  }, [session]);

  useEffect(() => {
    const cargarInstitucionesPro = async () => {
      const creadoresIds = [...new Set(becas.map((beca) => beca.creador_id).filter(Boolean))];

      if (creadoresIds.length === 0) {
        setCreadoresProMap({});
        return;
      }

      const { data, error } = await supabase
        .from("suscripciones")
        .select("usuario_id, planes(nombre)")
        .in("usuario_id", creadoresIds)
        .eq("estado", "activo");

      if (error) {
        console.error("Error obteniendo instituciones Pro:", error);
        setCreadoresProMap({});
        return;
      }

      const mapaPro = {};
      for (const suscripcion of data || []) {
        const nombrePlan = (suscripcion?.planes?.nombre || "").trim().toLowerCase();
        if (nombrePlan.includes("universidad pro")) {
          mapaPro[suscripcion.usuario_id] = true;
        }
      }

      setCreadoresProMap(mapaPro);
    };

    cargarInstitucionesPro();
  }, [becas]);

  useEffect(() => {
    if (!perfil || becas.length === 0) {
      setBecasOrdenadas(becas);
      return;
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const becasActivas = becas.filter((b) => {
      const fechaLimite = new Date(b.fecha_limite_postulacion);
      fechaLimite.setHours(0, 0, 0, 0);
      return fechaLimite >= hoy;
    });

    const becasCoinciden = becasActivas.filter((beca) => beca.nivel === perfil.nivel_academico);

    const becasNoCoinciden = becasActivas.filter((beca) => beca.nivel !== perfil.nivel_academico);

    

    const ordenadas = [...becasCoinciden, ...becasNoCoinciden];

    let resultado = ordenadas;

    if (esPremium) {
      if (filtroPais) {
        resultado = resultado.filter((b) => b.pais === filtroPais);
      }
      if (filtroNivel) {
        resultado = resultado.filter((b) => b.nivel === filtroNivel);
      }
      if (filtroTipo) {
        resultado = resultado.filter((b) => b.tipo === filtroTipo);
      }

      resultado = resultado.sort((a, b) => {
        const hoy = new Date();

        const diasA = Math.ceil((new Date(a.fecha_limite_postulacion) - hoy) / (1000 * 60 * 60 * 24));

        const diasB = Math.ceil((new Date(b.fecha_limite_postulacion) - hoy) / (1000 * 60 * 60 * 24));

        if (ordenSeleccionado === "urgentes") {
          return diasA - diasB;
        }

        if (ordenSeleccionado === "recientes") {
          return new Date(b.created_at) - new Date(a.created_at);
        }

        if (ordenSeleccionado === "recomendadas") {
          const aRec = esRecomendada(a);
          const bRec = esRecomendada(b);

          if (aRec && !bRec) return -1;
          if (!aRec && bRec) return 1;

          return diasA - diasB;
        }

        return 0;
      });
    }

    setBecasOrdenadas(resultado);
  }, [perfil, becas, filtroPais, filtroNivel, filtroTipo, esPremium, ordenSeleccionado]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-bold mb-2">Oportunidades academicas</h2>
      <p className="text-gray-600 mb-8">
        Explora becas y programas academicos disponibles para estudiantes hondurenos.
      </p>

      {esPremium ? (
        <div className="bg-white p-6 rounded-2xl shadow-md mb-8 border border-gray-100">
          <h3 className="text-base font-semibold text-gray-700 mb-3">Filtros avanzados</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <select
              value={filtroPais}
              onChange={(e) => setFiltroPais(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
            >
              <option value="">Todos los paises</option>
              {paisesDisponibles.map((pais) => (
                <option key={pais} value={pais}>
                  {pais}
                </option>
              ))}
            </select>

            <select
              value={filtroNivel}
              onChange={(e) => setFiltroNivel(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
            >
              <option value="">Todos los niveles</option>
              {nivelesDisponibles.map((nivel) => (
                <option key={nivel} value={nivel}>
                  {nivel}
                </option>
              ))}
            </select>

            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
            >
              <option value="">Todos los tipos</option>
              {tiposDisponibles.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>

            <div className="flex flex-col">
              <span className="text-xs text-gray-500 mb-1">Ordenar por</span>
              <select
                value={ordenSeleccionado}
                onChange={(e) => setOrdenSeleccionado(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
              >
                <option value="urgentes">Mas urgentes</option>
                <option value="recientes">Mas recientes</option>
                <option value="recomendadas">Recomendadas</option>
              </select>
            </div>

            <button
              onClick={() => {
                setFiltroPais("");
                setFiltroNivel("");
                setFiltroTipo("");
                setOrdenSeleccionado("urgentes");
              }}
              className="w-full bg-gray-100 text-gray-700 py-2 rounded-xl hover:bg-gray-200 transition font-medium"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 p-4 rounded-lg mb-6">
          El filtro avanzado esta disponible solo para usuarios Premium.
        </div>
      )}

      {becas.length === 0 ? (
        <p className="text-gray-600 mb-8">No hay becas disponibles.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {becasOrdenadas.map((beca) => {
            const hoy = new Date();
            const fechaLimite = new Date(beca.fecha_limite_postulacion);
            const diferencia = fechaLimite - hoy;
            const diasRestantes = Math.ceil(diferencia / (1000 * 60 * 60 * 24));

            const badge = obtenerBadgeUrgencia(diasRestantes);

            return (
              <div
                key={beca.id}
                className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition"
              >
                {esNueva(beca) && (
                  <span className="inline-block text-xs px-3 py-1 rounded-full mb-3 bg-green-100 text-green-700">
                    Nueva
                  </span>
                )}

                {badge && (
                  <span className={`inline-block text-xs px-3 py-1 rounded-full mb-3 ${badge.clase}`}>
                    {badge.texto}
                  </span>
                )}

                {esRecomendada(beca) && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full mb-3 border border-amber-300 bg-gradient-to-r from-amber-100 to-yellow-50 text-amber-800">
                    Recomendado para ti
                  </span>
                )}

                <h3 className="text-lg font-semibold mb-1">{beca.titulo}</h3>

                <p className="text-sm text-gray-600 mb-1">
                  {beca.institucion}
                  {creadoresProMap[beca.creador_id] && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 ml-2 rounded-full border border-emerald-300 bg-gradient-to-r from-emerald-100 to-teal-50 text-emerald-800">
                      Institucion Pro
                    </span>
                  )}
                </p>

                <p className="text-sm text-gray-600 mb-1">{beca.pais}</p>

                

                <p className="text-sm text-gray-700 mb-3">Cierra el {fechaLimite.toLocaleDateString()}</p>
                

                <span className="inline-block text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full mb-4">
                  {beca.tipo}
                </span>

                

                <div className="mt-4">
                  <button
                    onClick={() => verConvocatoria(beca)}
                    className="inline-block w-full text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Ver convocatoria
                  </button>

                  <button
                    disabled={seguimientosIds.includes(beca.id)}
                    onClick={() => agregarASeguimiento(beca.id)}
                    className={`mt-3 w-full py-2 rounded-lg transition ${
                      seguimientosIds.includes(beca.id)
                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                        : "border border-blue-600 text-blue-600 hover:bg-blue-50"
                    }`}
                  >
                    {seguimientosIds.includes(beca.id)
                      ? "Ya esta en seguimiento"
                      : "Agregar a seguimiento"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Becas;
