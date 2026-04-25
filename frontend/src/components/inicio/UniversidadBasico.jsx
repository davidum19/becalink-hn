import { User, Megaphone, CreditCard } from "lucide-react";

function UniversidadBasico({ setVista, esUniversidad, rol }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {rol !== "admin" && (
        <div
          onClick={() => setVista("perfil")}
          className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
        >
          <User className="w-6 h-6 text-blue-500 mt-1 align-center" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Mi perfil</h3>
            <p className="text-sm text-gray-600">Completa y actualiza tu informacion.</p>
          </div>
        </div>
      )}

      <div
        onClick={() => setVista("admin")}
        className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition cursor-pointer flex items-start gap-4"
      >
        <Megaphone className="w-6 h-6 text-green-500 mt-1" />
        <div>
          <h3 className="font-semibold text-lg mb-2">
            {esUniversidad ? "Mis convocatorias" : "Administrar becas"}
          </h3>
          <p className="text-sm text-gray-600">
            {esUniversidad
              ? "Crea y administra las convocatorias de tu institucion."
              : "Crea y actualiza las oportunidades de becas para los usuarios."}
          </p>
        </div>
      </div>

      {rol !== "admin" && (
        <div
          onClick={() => setVista("planes")}
          className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
        >
          <CreditCard className="w-6 h-6 text-blue-500 mt-1 align-center" />
          <div>
            <h3 className="font-semibold text-lg mb-2">Planes</h3>
            <p className="text-sm text-gray-600">Obten informacion sobre los planes disponibles.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default UniversidadBasico;
