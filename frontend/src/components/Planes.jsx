import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Star, Gift } from "lucide-react";


export default function Planes({ session, setVista, setPlanSeleccionado, esUniversidad }) {
  // State
  const [planes, setPlanes] = useState([]);
  const [planActual, setPlanActual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [planProgramado, setPlanProgramado] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);
  const [procesandoGratis, setProcesandoGratis] = useState(false);

  // Async
  async function cargarPlanes() {
    const { data, error } = await supabase
      .from("planes")
      .select("*")
      .eq("activo", true)
      .order("precio", { ascending: true });

    if (!error) setPlanes(data);
  }

  const cargarPlanActual = async () => {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData?.user) return;

    const userId = userData.user.id;

    const { data: activa } = await supabase
      .from("suscripciones")
      .select("plan_id, fecha_fin")
      .eq("usuario_id", userId)
      .eq("estado", "activo")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: programada } = await supabase
      .from("suscripciones")
      .select("plan_id, fecha_inicio")
      .eq("usuario_id", userId)
      .eq("estado", "programado")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    setPlanActual(activa?.plan_id || null);
    setPlanProgramado(programada?.plan_id || null);
    setFechaFin(activa?.fecha_fin || null);
  };

  const activarPlanGratis = async (planGratis) => {
    if (!session?.user?.id) return;

    const confirmar = confirm(
      `Tu plan actual seguira activo hasta el final del periodo. Luego se activara el plan ${planGratis.nombre}.\n\nDeseas continuar?`
    );

    if (!confirmar) return;

    setProcesandoGratis(true);

    try {
      const userId = session.user.id;

      const { data: activa, error: errorActiva } = await supabase
        .from("suscripciones")
        .select("plan_id, fecha_fin")
        .eq("usuario_id", userId)
        .eq("estado", "activo")
        .maybeSingle();

      if (errorActiva) throw errorActiva;

      if (activa?.plan_id === planGratis.id) {
        setPlanActual(planGratis.id);
        return;
      }

      const { data: programada, error: errorProgramada } = await supabase
        .from("suscripciones")
        .select("id")
        .eq("usuario_id", userId)
        .eq("estado", "programado")
        .eq("plan_id", planGratis.id)
        .maybeSingle();

      if (errorProgramada) throw errorProgramada;

      if (programada) {
        return;
      }

      if (activa?.fecha_fin) {
        const { error: errorInsertarProgramada } = await supabase
          .from("suscripciones")
          .insert({
            usuario_id: userId,
            plan_id: planGratis.id,
            estado: "programado",
            fecha_inicio: activa.fecha_fin,
            fecha_fin: null,
          });

        if (errorInsertarProgramada) throw errorInsertarProgramada;

        setPlanProgramado(planGratis.id);
        setFechaFin(activa.fecha_fin);
      } else {
        const { error: errorInsertarActiva } = await supabase
          .from("suscripciones")
          .insert({
            usuario_id: userId,
            plan_id: planGratis.id,
            estado: "activo",
            fecha_inicio: new Date().toISOString(),
            fecha_fin: null,
          });

        if (errorInsertarActiva) throw errorInsertarActiva;

        setPlanActual(planGratis.id);
      }
    } catch (error) {
      console.error("Error al activar plan gratis:", error);
    } finally {
      setProcesandoGratis(false);
    }
  };

  // Derivados
  const planesFiltrados = esUniversidad
    ? planes.filter((plan) => {
        const nombre = (plan.nombre || "").toLowerCase();
        return nombre === "universidad basico" || nombre === "universidad pro";
      })
    : planes.filter((plan) => {
        const nombre = (plan.nombre || "").toLowerCase();
        return nombre === "gratis" || nombre === "premium";
      });

  // Effects
  useEffect(() => {
    async function init() {
      await cargarPlanes();
      await cargarPlanActual();
      setLoading(false);
    }

    init();
  }, []);

  useEffect(() => {
    if (session) {
      cargarPlanActual();
    }
  }, [session]);

  if (loading) return <p className="text-center mt-10">Cargando planes...</p>;

  return (
    <div className="max-w-5xl mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center">Planes disponibles</h1>

      {planesFiltrados.length === 0 && (
        <p className="text-center text-gray-600 mb-6">No hay planes disponibles para tu perfil.</p>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {planesFiltrados.map((plan) => {
          const renderButton = (planItem) => {
            const esActual = planActual === planItem.id;
            const esProgramado = planProgramado === planItem.id;
            const esGratis = Number(planItem.precio) === 0;

            if (esActual) {
              return (
                <div className="text-center">
                  <button
                    disabled
                    className="w-full bg-gray-400 text-white py-2 rounded cursor-not-allowed"
                  >
                    Plan actual
                  </button>
                  {fechaFin && Number(planItem.precio) > 0 && (
                    <p className="text-sm text-gray-600 mt-2">
                      Activo hasta el {new Date(fechaFin).toLocaleDateString()}
                    </p>
                  )}
                </div>
              );
            }

            if (esProgramado) {
              return (
                <button
                  disabled
                  className="w-full bg-yellow-500 text-white py-2 rounded cursor-not-allowed"
                >
                  Se activará el {new Date(fechaFin).toLocaleDateString()}
                </button>
              );
            }

            if (esGratis) {
              return (
                <button
                  onClick={() => activarPlanGratis(planItem)}
                  disabled={procesandoGratis}
                  className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-green-400"
                >
                  {procesandoGratis ? "Procesando..." : "Activar sin costo"}
                </button>
              );
            }

            return (
              <button
                onClick={() => {
                  setPlanSeleccionado(planItem);
                  setVista("pago");
                }}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                Obtener plan
              </button>
            );
          };

          return (
            
            <div
              key={plan.id}
              className={`
              border rounded-lg p-6 shadow-sm flex flex-col justify-between transition hover:shadow-lg hover:-translate-y-1 
              ${plan.precio > 0 
              ? "border-blue-400 bg-blue-50 shadow-md ring-1 ring-blue-100" 
              : "border-gray-400 bg-gray-50"}
            `}
            >
              <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">

            {plan.precio === 0 ? (
              <Gift className="w-5 h-5 text-black-500" />
            ) : (
              <Star className="w-5 h-5 text-yellow-500" />
            )}

            {plan.nombre}

          </h2>

              <p className="text-gray-600 mb-4 whitespace-pre-line">{plan.descripcion}</p>

              <div className="mt-auto">
                <p className="text-2xl font-bold mb-4">
                  {plan.precio === 0 ?  "Gratis" : `$${plan.precio}/mes`}
                </p>

                {renderButton(plan)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
