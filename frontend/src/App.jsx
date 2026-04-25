import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";
import Perfil from "./components/Perfil";
import Inicio from "./components/Inicio";
import Becas from "./components/Becas";
import Seguimiento from "./components/Seguimiento";
import AdministrarBecas from "./components/AdministrarBecas";
import Planes from "./components/Planes";
import PantallaPago from "./components/PantallaPago";
import Landing from "./components/Landing";
import { Home, User, GraduationCap, Bookmark, CreditCard, LogOut, Megaphone } from "lucide-react";


const initUsuarioEnCurso = new Set();

function App() {
  // State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [becas, setBecas] = useState([]);
  const [rol, setRol] = useState("usuario");
  const [planSeleccionado, setPlanSeleccionado] = useState(null);
  const [suscripcionActiva, setSuscripcionActiva] = useState(null);
  const [vista, setVista] = useState("inicio");
  const [modoUniversidad, setModoUniversidad] = useState(false);
  


  // Valores derivados
  const esUniversidad = rol === "universidad" || modoUniversidad;
  const esUsuario = rol === "usuario" && !esUniversidad;

  // Funciones async de datos
  const fetchBecas = async () => {
    const { data, error } = await supabase.from("becas").select("*");

    if (error) {
      console.error(error);
    } else {
      setBecas(data);
    }
  };

  const fetchRol = async (userId) => {
    const { data, error } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("user_id", userId)
      .maybeSingle();

    let rolDetectado = "usuario";

    if (data) {
      rolDetectado = data.rol;
    } else if (session?.user?.user_metadata?.tipo_registro === "universidad") {
      rolDetectado = "universidad";
    }

    setRol(rolDetectado);

    if (error) {
      console.error("Error obteniendo rol:", error);
    }

    return rolDetectado;
  };

  const fetchSuscripcion = async (userId) => {
    const { data, error } = await supabase
      .from("suscripciones")
      .select("plan_id, estado, planes(nombre, precio)")
      .eq("usuario_id", userId)
      .eq("estado", "activo")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setSuscripcionActiva({
        id: data.plan_id,
        nombre: data.planes.nombre,
        precio: data.planes.precio,
      });
      return;
    }

    setSuscripcionActiva(null);

    if (error && error.code !== "PGRST116") {
      console.error("Error obteniendo suscripcion:", error);
    }
  };

  const asegurarSuscripcionInicial = async (userId, rolUsuario) => {
    try {
      const { data: suscripcionExistente, error: errorExistente } = await supabase
        .from("suscripciones")
        .select("id")
        .eq("usuario_id", userId)
        .in("estado", ["activo", "programado"])
        .limit(1);

      if (errorExistente) {
        console.error("Error verificando suscripcion existente:", errorExistente);
        return;
      }

      if (suscripcionExistente && suscripcionExistente.length > 0) {
        return;
      }

      const nombrePlanInicial = rolUsuario === "universidad" ? "Universidad Basico" : "Gratis";

      const { data: planInicial, error: errorPlanInicial } = await supabase
        .from("planes")
        .select("id")
        .eq("activo", true)
        .eq("nombre", nombrePlanInicial)
        .maybeSingle();

      if (errorPlanInicial) {
        console.error("Error obteniendo plan inicial:", errorPlanInicial);
        return;
      }

      if (!planInicial?.id) {
        console.error(`No existe plan inicial activo para rol ${rolUsuario}`);
        return;
      }

      const { error: errorInsert } = await supabase.from("suscripciones").insert({
        usuario_id: userId,
        plan_id: planInicial.id,
        estado: "activo",
        fecha_inicio: new Date().toISOString(),
        fecha_fin: null,
      });

      if (errorInsert) {
        console.error("Error asignando plan inicial:", errorInsert);
      }
    } catch (error) {
      console.error("Error asegurando plan inicial:", error);
    }
  };

  const actualizarSuscripciones = async (userId) => {
    const ahora = new Date().toISOString();

    const { data: programada } = await supabase
      .from("suscripciones")
      .select("*")
      .eq("usuario_id", userId)
      .eq("estado", "programado")
      .lte("fecha_inicio", ahora)
      .maybeSingle();

    if (!programada) return;

    await supabase
      .from("suscripciones")
      .update({ estado: "inactivo" })
      .eq("usuario_id", userId)
      .eq("estado", "activo");

    await supabase.from("suscripciones").update({ estado: "activo" }).eq("id", programada.id);
  };

  // Auth handlers
  const handleSignUp = async (tipoRegistroForzado, verConsejos) => {
    setMessage("");

    if (!email || !password) {
      setMessage("Por favor completa todos los campos.");
      return;
    }

    if (password.length < 6) {
      setMessage("La contrasena debe tener al menos 6 caracteres.");
      return;
    }

    const tipoRegistro =
      tipoRegistroForzado === "universidad" || tipoRegistroForzado === "usuario"
        ? tipoRegistroForzado
        : modoUniversidad
          ? "universidad"
          : "usuario";

    setModoUniversidad(tipoRegistro === "universidad");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          tipo_registro: tipoRegistro,
          ver_consejos: verConsejos || false,
          
        },
      },
    });

    if (error) {
      console.error("Error en signUp:", error);
      if (error.message.includes("User already registered")) {
        setMessage("Este correo ya esta registrado.");
      } else {
        setMessage(`Error al crear la cuenta: ${error.message}`);
      }
      return;
    }

    if (data?.user?.identities?.length === 0) {
      setMessage("Este correo ya esta registrado. Inicia sesion.");
      return;
    }

    setMessage("Cuenta creada correctamente. Por favor verifica tu correo.");
  };

  const handleLogin = async () => {
    setMessage("");

    if (!email || !password) {
      setMessage("Por favor completa todos los campos.");
      return;
    }

    if (!email.includes("@")) {
      setMessage("Ingresa un correo valido.");
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("Correo o contrasena incorrectos.");
    } else {
      const tipoRegistro = data.user?.user_metadata?.tipo_registro;
      setModoUniversidad(tipoRegistro === "universidad");
      setMessage("");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setModoUniversidad(false);
    setVista("inicio");
    setMessage("Sesion cerrada");
  };

  // Effects
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      const tipoRegistro = data.session?.user?.user_metadata?.tipo_registro;
      setModoUniversidad(tipoRegistro === "universidad");
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const tipoRegistro = newSession?.user?.user_metadata?.tipo_registro;
      setModoUniversidad(tipoRegistro === "universidad");
      setSession((prevSession) => {
        const prevUserId = prevSession?.user?.id ?? null;
        const newUserId = newSession?.user?.id ?? null;

        if (prevSession && newSession && prevUserId === newUserId) {
          return prevSession;
        }

        return newSession;
      });
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;

    if (!userId) {
      setSuscripcionActiva(null);
      return;
    }

    const initUsuario = async () => {
      if (initUsuarioEnCurso.has(userId)) return;
      initUsuarioEnCurso.add(userId);

      try {
        const rolDetectado = await fetchRol(userId);
        await asegurarSuscripcionInicial(userId, rolDetectado);
        await actualizarSuscripciones(userId);

        await Promise.all([fetchBecas(), fetchSuscripcion(userId)]);
      } finally {
        initUsuarioEnCurso.delete(userId);
      }
    };

    initUsuario();

    
  }, [session?.user?.id, modoUniversidad]);

  // Render
  if (loading) {
    return <p>Cargando aplicacion...</p>;
  }

  

  return (
    <div className="app-container">
      {session && (
        <header className="w-full bg-gradient-to-r from-blue-600 to-blue-500 py-10 mb-6 shadow-sm">
          <div className="max-w-5xl mx-auto text-center px-4">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-wide">BecaLink HN</h1>

            <p className="mt-3 text-blue-100 text-lg">Plataforma de oportunidades academicas</p>
          </div>
        </header>
      )}

      {!session ? (
        <Landing
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          handleLogin={handleLogin}
          handleSignUp={handleSignUp}
          message={message}
          setModoUniversidad={setModoUniversidad}
         
        />
      ) : (
        <div className="min-h-screen bg-gray-100">
          <div className="app-header">
            <nav className="bg-white shadow-sm">
              <div className="max-w-6xl mx-auto px-6">
                <div className="flex items-center justify-between h-14">
                  <div className="flex gap-6">
                    <button
                      onClick={() => setVista("inicio")}
                      className={`flex items-center gap-2 font-medium ${
                        vista === "inicio"
                          ? "text-blue-600 border-b-2 border-blue-600"
                          : "text-gray-600 hover:text-blue-600 hover:-translate-y-[1px]"
                      }`}
                    >
                      <Home className="w-5 h-5" />
                      Inicio
                    </button>

                       {(esUsuario || esUniversidad) && (
                    <button
                      onClick={() => setVista("perfil")}
                      className={`flex items-center gap-2 font-medium ${
                        vista === "perfil"
                          ? "text-blue-600 border-b-2 border-blue-600"
                          : "text-gray-600 hover:text-blue-600 hover:-translate-y-[1px]"
                      }`}
                    >
                      <User className="w-5 h-5" />
                      Mi Perfil
                    </button>
            )}
                    {esUsuario && (
                      <button
                        onClick={() => setVista("becas")}
                        className={`flex items-center gap-2 font-medium ${
                          vista === "becas"
                            ? "text-blue-600 border-b-2 border-blue-600"
                            : "text-gray-600 hover:text-blue-600 hover:-translate-y-[1px]"
                        }`}
                      >
                        <GraduationCap className="w-5 h-5" />
                        Oportunidades
                      </button>
                    )}

                    {esUsuario && (
                      <button
                        onClick={() => setVista("seguimiento")}
                        className={`flex items-center gap-2 font-medium ${
                          vista === "seguimiento"
                            ? "text-blue-600 border-b-2 border-blue-600"
                            : "text-gray-600 hover:text-blue-600 hover:-translate-y-[1px]"
                        }`}
                      >
                        <Bookmark className="w-5 h-5" />
                        Seguimiento
                      </button>
                    )}

                    {(rol === "admin" || esUniversidad) && (
                      <button
                        onClick={() => setVista("admin")}
                        className={`flex items-center gap-2 font-medium ${
                          vista === "admin"
                            ? "text-blue-600 border-b-2 border-blue-600"
                            : "text-gray-600 hover:text-blue-600"
                        }`}
                      >
                        <Megaphone className="w-5 h-5" />
                        {esUniversidad ? "Mis convocatorias" : "Administrar becas"}
                      </button>
                    )}

                    {(esUsuario || esUniversidad) && (
                      <button
                        onClick={() => setVista("planes")}
                        className={`flex items-center gap-2 font-medium ${
                          vista === "planes"
                            ? "text-blue-600 border-b-2 border-blue-600"
                            : "text-gray-600 hover:text-blue-600 hover:-translate-y-[1px]"
                        }`}
                      >
                        <CreditCard className="w-5 h-5" />
                        Planes
                      </button>
                    )}
                  </div>

                  <button onClick={handleLogout} className="text-red-500 font-medium hover:text-red-600 flex items-center gap-2">
                    <LogOut className="w-5 h-5" />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            </nav>
          </div>
          <hr />

          <div className="app-content">
            <main className="max-w-6xl mx-auto px-6 py-10">
              {vista === "inicio" && (
                <Inicio
                  user={session.user}
                  setVista={setVista}
                  rol={rol}
                  esUniversidad={esUniversidad}
                  becas={becas}
                  suscripcionActiva={suscripcionActiva}
                  session={session}
                  
                />
              )}

              {vista === "perfil" && <Perfil user={session.user} onRolActualizado={setRol} />}

              {vista === "becas" && (
                <Becas becas={becas} session={session} suscripcionActiva={suscripcionActiva} />
              )}
              {vista === "seguimiento" && <Seguimiento session={session} />}

              {vista === "admin" && (rol === "admin" || esUniversidad) && (
                <AdministrarBecas rol={rol} session={session} suscripcionActiva={suscripcionActiva} />
              )}

              {vista === "planes" && (
                <Planes
                  session={session}
                  setVista={setVista}
                  setPlanSeleccionado={setPlanSeleccionado}
                  planSeleccionado={planSeleccionado}
                  suscripcionActiva={suscripcionActiva}
                  esUniversidad={esUniversidad}
                />
              )}
              {vista === "pago" && (
                <PantallaPago
                  session={session}
                  setVista={setVista}
                  planSeleccionado={planSeleccionado}
                  fetchSuscripcion={fetchSuscripcion}
                  setModoUniversidad={setModoUniversidad}
                />
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
