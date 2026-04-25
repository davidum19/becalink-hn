import { BarChart3, PieChart } from "lucide-react";
function UniversidadPro({
  totalPublicadas,
  totalActivasUni,
  totalInteresados,
  totalVistas,
  convocatoriaPopular,
  topConvocatorias,
  
}) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-500 mt-1" /> Rendimiento de tus convocatorias</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          
          <div className="bg-blue-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold">{totalPublicadas}</p>
            <p className="text-sm text-gray-500 mt-1">Convocatorias publicadas</p>
          </div>

          <div className="bg-green-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold">{totalActivasUni}</p>
            <p className="text-sm text-gray-500 mt-1">Convocatorias activas</p>
          </div>

          <div className="bg-purple-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold">{totalInteresados}</p>
            <p className="text-sm text-gray-500 mt-1">Estudiantes interesados</p>
          </div>

          <div className="bg-orange-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold">{totalVistas}</p>
            <p className="text-sm text-gray-500 mt-1">Visualizaciones</p>
          </div>

          <div className="bg-yellow-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-lg font-semibold">{convocatoriaPopular ? convocatoriaPopular.titulo : "-"}</p>
            <p className="text-sm text-gray-500 mt-1">Convocatoria mas popular</p>
          </div>
          
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <PieChart className="w-6 h-6 text-blue-500 mt-1" /> Convocatorias con más vistas</h3>

        {topConvocatorias.length === 0 ? (
          <p className="text-gray-500 text-sm">Aún no hay suficientes datos.</p>
        ) : (
          <div className="space-y-4">

        {topConvocatorias.map((c, index) => {

        const maxVistas = Math.max(...topConvocatorias.map(b => b.vistas));
        const porcentaje = (c.vistas / maxVistas) * 100;

        return (
          <div key={index}>

            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium">{c.titulo}</span>
              <span className="text-gray-500">{c.vistas} vistas</span>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-500 h-3 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${porcentaje}%` }}
              ></div>
            </div>

          </div>
        );


        })}

        </div>

        )}
      </div>

      
       

      
    </div>
  );
}

export default UniversidadPro;
