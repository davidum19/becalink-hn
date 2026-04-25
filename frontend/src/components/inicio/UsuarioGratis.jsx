import { User, GraduationCap, Bookmark } from "lucide-react";

function UsuarioGratis({ setVista }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div
        onClick={() => setVista("perfil")}
        className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
      >
        <User className="w-6 h-6 text-blue-500 mt-1" />
        <div>
          <h3 className="font-semibold text-lg mb-2">Mi perfil</h3>
          <p className="text-sm text-gray-600">
            Completa y actualiza tu información académica.
          </p>
          
        </div>
      </div>

      <div
        onClick={() => setVista("becas")}
        className="bg-white rounded-xl shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer flex items-start gap-4"
      >
        <GraduationCap className="w-6 h-6 text-green-500 mt-1" />
        <div>
          <h3 className="font-semibold text-lg mb-2">Oportunidades</h3>
          <p className="text-sm text-gray-600">
            Explora becas disponibles según tu perfil.
          </p>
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

    
  );
}
      
   

export default UsuarioGratis;
