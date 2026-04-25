import { useState } from "react";

function Landing({
  email,
  setEmail,
  password,
  setPassword,
  handleLogin,
  handleSignUp,
  message,
  setModoUniversidad,
  

}) {
  const [tipoRegistro, setTipoRegistro] = useState("usuario");
  


  const seleccionarUsuario = () => {
    setModoUniversidad(false);
    setTipoRegistro("usuario");
  };

  const seleccionarUniversidad = () => {
    setModoUniversidad(true);
    setTipoRegistro("universidad");
  };

  return (
    <div className="bg-gray-50">
      {/* HERO */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-500 text-white py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6">
            Encuentra oportunidades académicas en un solo lugar
          </h1>
          <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-8">
            BecaLink HN conecta estudiantes hondureños con becas, intercambios y programas académicos nacionales e internacionales.
          </p>

          <a
            href="#login"
            onClick={seleccionarUsuario}
            className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold shadow-lg hover:scale-105 hover:shadow-2xl transition transform"
          >
            Comenzar ahora
          </a>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-12">¿Cómo funciona?</h2>

          <div className="grid md:grid-cols-3 gap-10">
            <div className="bg-gray-50 rounded-xl p-6 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-4 mx-auto">1</div>
              <h3 className="text-xl font-semibold mb-3">Crea tu perfil</h3>
              <p className="text-gray-600">Registra tu nivel académico y país de interés.</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-4 mx-auto">2</div>
              <h3 className="text-xl font-semibold mb-3">Descubre oportunidades</h3>
              <p className="text-gray-600">Recibe recomendaciones personalizadas según tu perfil.</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-4 mx-auto">3</div>
              <h3 className="text-xl font-semibold mb-3">Organiza tu postulación</h3>
              <p className="text-gray-600">Haz seguimiento a las oportunidades que te interesan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PLANES ESTUDIANTE */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-12">Planes para estudiantes</h2>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow p-8">
              <h3 className="text-2xl font-semibold mb-4">Gratis</h3>
              <ul className="text-gray-600 space-y-2 mb-6">
                <li>• Acceso a oportunidades</li>
                <li>• Seguimiento personal</li>
                <li>• Recomendaciones según nivel académico</li>
              </ul>

              <a
                href="#login"
                onClick={seleccionarUsuario}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Comenzar gratis
              </a>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-blue-600">
              <span className="bg-blue-600 text-white text-xs px-3 py-1 rounded-full">Mas popular</span>
              <h3 className="text-2xl font-semibold mb-4 text-blue-600">Premium</h3>

              <ul className="text-gray-600 space-y-2 mb-6">
                <li>• Orden configurable</li>
                <li>• Filtros avanzados</li>
                <li>• Recomendaciones según nivel académico</li>
                <li>• Dashboard avanzado</li>
                <li>• Alertas de vencimiento</li>
              </ul>

              <a
                href="#login"
                onClick={seleccionarUsuario}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Obtener Premium
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* UNIVERSIDADES */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-blue-100">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">¿Eres una universidad?</h2>

          <p className="text-gray-600 max-w-2xl mx-auto mb-8">
            Publica convocatorias oficiales y conecta directamente con estudiantes hondureños interesados en tu nivel académico.
            Obten visibilidad prioritaria y administra tus convocatorias desde un panel institucional.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow p-8 text-left">
              <h3 className="text-2xl font-semibold mb-4">Universidad Básico</h3>
              <ul className="text-gray-600 space-y-2 mb-6">
                <li>• Publicacion de convocatorias</li>
                <li>• Gestion básica de tus convocatorias</li>
                <li>• Hasta 3 convocatorias activas</li>
              </ul>
              <a
                href="#login"
                onClick={seleccionarUniversidad}
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Comenzar plan basico
              </a>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-blue-600 text-left">
              <span className="bg-blue-600 text-white text-xs px-3 py-1 rounded-full">Recomendado</span>
              <h3 className="text-2xl font-semibold mb-4 mt-4 text-blue-600">Universidad Pro</h3>
              <ul className="text-gray-600 space-y-2 mb-6">
                <li>• Todo lo del plan Básico</li>
                <li>• Convocatorias ilimitadas</li>
                <li>• Dashboard con estadísticas de rendimiento</li>
                <li>• Badge de "Institución Pro"</li>
              </ul>
              <a
                href="#login"
                onClick={seleccionarUniversidad}
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Obtener Universidad Pro
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* LOGIN */}
      <section id="login" className="py-24 bg-gradient-to-b from-gray-100 to-gray-200">
        <div className="flex justify-center px-6">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Accede a tu cuenta</h2>

            <input
              type="email"
              placeholder="Correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mb-4 px-4 py-3 bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <input
              type="password"
              placeholder="Contrasena"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mb-6 px-4 py-3 bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            

            <button
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition mb-3"
              onClick={handleLogin}
            >
              Iniciar sesion
            </button>

            <button
              className="w-full text-blue-600 py-3 rounded-lg font-medium hover:bg-blue-50 transition"
              onClick={() => handleSignUp(tipoRegistro)}
            >
              Registrarse
            </button>

            

            {message && (
              <p
                className={`text-sm text-center mt-4 ${
                  message.includes("correctamente") ? "text-green-600" : "text-red-500"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Landing;
