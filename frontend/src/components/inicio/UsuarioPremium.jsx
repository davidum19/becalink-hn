import { Clock, Sparkles, BarChart3, PieChart, User, GraduationCap, Bookmark } from "lucide-react";

function UsuarioPremium({
  becasVencenPronto,
  nuevasCoinciden,
  setVista,
  totalActivas,
  totalPorTipo,
  maxTipo,
}) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-6 border border-blue-100 ">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-6 h-6 text-blue-500 mt-1" /> Oportunidades que vencen pronto
        </h3>
        {becasVencenPronto.length === 0 ? (
          <p className="text-blue-100">No tienes oportunidades que venzan en los proximos 7 dias.</p>
        ) : (
          <div className="space-y-3">
            {becasVencenPronto.map((beca) => (
              <div
                key={beca.id}
                className="bg-blue-50 text-gray-800 rounded-lg p-3 flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold">{beca.titulo}</p>
                  <p className="text-sm text-gray-600">Cierra en {beca.diasRestantes} dias</p>
                </div>

                <button
                  onClick={() => setVista("becas")}
                  className="text-medium bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
                >
                  Ver
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-500 mt-1" /> Nuevas oportunidades que coinciden contigo
        </h4>

        {nuevasCoinciden.length === 0 ? (
          <p className="text-gray-500">No hay nuevas oportunidades personalizadas esta semana.</p>
        ) : (
          <div className="space-y-4">
            {nuevasCoinciden.map((beca) => (
              <div key={beca.id} className="border rounded-lg p-4 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{beca.titulo}</p>
                  <p className="text-sm text-gray-500">
                    {beca.institucion} • {beca.pais}
                  </p>
                </div>

                <button
                  onClick={() => setVista("becas")}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  Ver
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h4 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-500 mt-1" /> Resumen de oportunidades activas
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-green-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-black-600">{totalActivas}</p>
            <p className="text-sm text-gray-500 mt-1">Oportunidades activas</p>
          </div>

          <div className="bg-red-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-black-600">{becasVencenPronto.length}</p>
            <p className="text-sm text-gray-500 mt-1">Vencen esta semana</p>
          </div>

          <div className="bg-orange-50 rounded-lg p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-black-600">{totalPorTipo["Beca"] || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Total Becas</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <PieChart className="w-6 h-6 text-blue-500 mt-1" /> Distribucion por tipo
        </h4>

        {Object.entries(totalPorTipo).map(([tipo, cantidad]) => (
          <div key={tipo} className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium">{tipo}</span>
              <span className="text-gray-500">{cantidad}</span>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(cantidad / maxTipo) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => setVista("perfil")}
          className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
        >
          <User className="w-6 h-6 text-blue-500 mt-1" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Mi perfil</h3>
            <p className="text-sm text-gray-600">Completa y actualiza tu informacion academica.</p>
          </div>
        </div>

        <div
          onClick={() => setVista("becas")}
          className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
        >
          <GraduationCap className="w-6 h-6 text-green-500 mt-1" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Oportunidades</h3>
            <p className="text-sm text-gray-600">Explora becas disponibles segun tu perfil.</p>
          </div>
        </div>

        <div
          onClick={() => setVista("seguimiento")}
          className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
        >
          <Bookmark className="w-6 h-6 text-purple-500 mt-1" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Seguimiento</h3>
            <p className="text-sm text-gray-600">
              Revisa y organiza las oportunidades a las que has aplicado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UsuarioPremium;
