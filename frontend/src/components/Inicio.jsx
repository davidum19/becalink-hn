import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import UsuarioGratis from "./inicio/UsuarioGratis";
import UsuarioPremium from "./inicio/UsuarioPremium";
import UniversidadBasico from "./inicio/UniversidadBasico";
import UniversidadPro from "./inicio/UniversidadPro";
import { LayoutDashboard } from "lucide-react";

function Inicio({ user, setVista, rol, esUniversidad, becas, suscripcionActiva, session }) {
  // Flags por tipo de dashboard
  const esUsuarioBase = rol === "usuario" && !esUniversidad;
  const esUsuarioPremium = esUsuarioBase && suscripcionActiva?.nombre === "Premium";
  const esUsuarioGratis = esUsuarioBase && !esUsuarioPremium;
  const nombrePlan = (suscripcionActiva?.nombre || "").toLowerCase();
  const esUniversidadBasico = rol === "admin" || esUniversidad;
  const esUniversidadPro = esUniversidad && nombrePlan.includes("universidad pro");
  
  
  // Usuario Premium - estado
  
  const [perfil, setPerfil] = useState(null);
  const [seguimientosIds, setSeguimientosIds] = useState([]);
  const [nuevasCoinciden, setNuevasCoinciden] = useState([]);

  
  
  // Universidad Pro - estado

  const [misConvocatorias, setMisConvocatorias] = useState([]);
  const [totalPublicadas, setTotalPublicadas] = useState(0);
  const [totalActivasUni, setTotalActivasUni] = useState(0);
  const [totalInteresados, setTotalInteresados] = useState(0);
  const [convocatoriaPopular, setConvocatoriaPopular] = useState(null);
  const [totalVistas, setTotalVistas] = useState(0);
  const [topConvocatorias, setTopConvocatorias] = useState([]);
 
  

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  

 
   

  // Usuario Premium 
  
  useEffect(() => {
    if (esUsuarioPremium  ) {
      obtenerPerfil();
      obtenerSeguimientos();
    }
  }, [esUsuarioPremium]);

  

  
 

  useEffect(() => {
    if (!perfil || !becas || !esUsuarioPremium) return;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const hace7Dias = new Date();
    hace7Dias.setDate(hoy.getDate() - 7);
    hace7Dias.setHours(0, 0, 0, 0);

    const activas = becas.filter((b) => {
      const fechaLimite = new Date(b.fecha_limite_postulacion);
      fechaLimite.setHours(0, 0, 0, 0);
      return fechaLimite >= hoy;
    });

    const nuevas = activas.filter((b) => {
      const creada = new Date(b.created_at);
      creada.setHours(0, 0, 0, 0);
      return creada >= hace7Dias;
    });

    const coinciden = nuevas.filter(
      (b) =>
        b.nivel === perfil.nivel_academico &&
        b.pais === perfil.pais_interes &&
        !seguimientosIds.includes(b.id)
    );

    const ordenadas = coinciden.sort(
      (a, b) =>
        new Date(a.fecha_limite_postulacion) - new Date(b.fecha_limite_postulacion)
    );

    setNuevasCoinciden(ordenadas.slice(0, 5));
  }, [perfil, becas, seguimientosIds, esUsuarioPremium]);

  const becasActivas =
    becas?.filter((b) => {
      const fechaLimite = new Date(b.fecha_limite_postulacion);
      fechaLimite.setHours(0, 0, 0, 0);
      return fechaLimite >= hoy;
    }) || [];

   
    

  const becasVencenPronto = becasActivas
    .map((b) => {
      const fechaLimite = new Date(b.fecha_limite_postulacion);
      const diasRestantes = Math.ceil((fechaLimite - hoy) / (1000 * 60 * 60 * 24));

      return { ...b, diasRestantes };
    })
    .filter((b) => b.diasRestantes <= 7)
    .sort((a, b) => a.diasRestantes - b.diasRestantes)
    .slice(0, 3);

  const totalActivas = becasActivas.length;

  const totalPorTipo = becasActivas.reduce((acc, beca) => {
    acc[beca.tipo] = (acc[beca.tipo] || 0) + 1;
    return acc;
  }, {});

  const maxTipo = Math.max(...Object.values(totalPorTipo), 1);

  async function obtenerPerfil() {
    const { data } = await supabase
      .from("perfiles")
      .select("nivel_academico, pais_interes")
      .eq("user_id", user.id)
      .single();

    if (data) setPerfil(data);
  }

  async function obtenerSeguimientos() {
    const { data } = await supabase
      .from("seguimiento")
      .select("beca_id")
      .eq("user_id", user.id);

    if (data) {
      setSeguimientosIds(data.map((s) => s.beca_id));
    }
  }

  

 
  // Universidad Pro - 
  
  useEffect(() => {
    if (esUniversidadPro) {
      obtenerEstadisticasUniversidad();
       
    }
  }, [esUniversidadPro]);

  async function obtenerEstadisticasUniversidad() {
    if (!session?.user?.id) return;

    const userId = session.user.id;

    const { data: convocatorias } = await supabase
      .from("becas")
      .select("*")
      .eq("creador_id", userId);

    if (!convocatorias) return;

    setMisConvocatorias(convocatorias);
    setTotalPublicadas(convocatorias.length);

    const hoy = new Date();

    const activas = convocatorias.filter((b) => {
      const fecha = new Date(b.fecha_limite_postulacion);
      return fecha >= hoy;
    });

    setTotalActivasUni(activas.length);

    const idsConvocatorias = convocatorias.map((b) => b.id);

    if (idsConvocatorias.length === 0) return;

    const { data: seguimientos } = await supabase
      .from("seguimiento")
      .select("user_id, beca_id")
      .in("beca_id", idsConvocatorias);

      
      if (!seguimientos) return;

    const usuariosUnicos = [...new Set(seguimientos.map((s) => s.user_id))];
    setTotalInteresados(usuariosUnicos.length);

    const contador = {};

    seguimientos.forEach((s) => {
      contador[s.beca_id] = (contador[s.beca_id] || 0) + 1;
    });

    let max = 0;
    let popularId = null;

    for (const id in contador) {
      if (contador[id] > max) {
        max = contador[id];
        popularId = id;
      }
    }

    const popular = convocatorias.find((b) => b.id === popularId);

    if (popular) setConvocatoriaPopular(popular);

    const { data: vistas } = await supabase
      .from("vistas_beca")
      .select("beca_id")
      .in("beca_id", idsConvocatorias);

    if (!vistas) return;

    setTotalVistas(vistas.length);

    
    


    const contadorVistas = {};

    vistas.forEach((v) => {
      contadorVistas[v.beca_id] = (contadorVistas[v.beca_id] || 0) + 1;
    });

   

    const ranking = Object.entries(contadorVistas)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const top = ranking.map(([becaId, total]) => {
      const beca = convocatorias.find((b) => String(b.id) === String(becaId));
      


      return {
        titulo: beca?.titulo || "Convocatoria",
        vistas: total,
        
      };
    });

    setTopConvocatorias(top);


  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl shadow p-6 flex items-start gap-4 hover:shadow-lg transition">
        <LayoutDashboard className="w-6 h-6 text-blue-500 mt-1" />
        <div>
        <h2 className="text-2xl font-semibold mb-2">Bienvenido</h2>
        <p className="text-gray-600">
          Usuario logueado: <span className="font-medium">{user.email}</span>
        </p>
        </div>
      </div>

      {esUsuarioPremium && (
        <UsuarioPremium
          becasVencenPronto={becasVencenPronto}
          nuevasCoinciden={nuevasCoinciden}
          setVista={setVista}
          totalActivas={totalActivas}
          totalPorTipo={totalPorTipo}
          maxTipo={maxTipo}
          
        />
      )}

      {esUniversidadPro && (
        <UniversidadPro
          totalPublicadas={totalPublicadas}
          totalActivasUni={totalActivasUni}
          totalInteresados={totalInteresados}
          totalVistas={totalVistas}
          convocatoriaPopular={convocatoriaPopular}
          topConvocatorias={topConvocatorias}
          
          
          
        />
      )}

      {esUsuarioGratis && <UsuarioGratis setVista={setVista} />}

      {esUniversidadBasico && (
        <UniversidadBasico setVista={setVista} esUniversidad={esUniversidad} rol={rol} />
      )}
    </div>
  );
}

export default Inicio;
