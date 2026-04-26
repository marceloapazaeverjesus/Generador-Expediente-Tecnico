'use client';
import { useState } from 'react';
import { saveAs } from 'file-saver';

export default function GeneradorExpedientes() {
  // Estado para las 5 variables del formulario
  const [formData, setFormData] = useState({
    var1: '', var2: '', var3: '', var4: '', var5: ''
  });
  const [loading, setLoading] = useState(false);

  // Manejador de cambios en los inputs
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
  };

  // Función principal para generar el Word
  const generarWord = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData), // Enviamos solo los datos necesarios
      });

      if (response.ok) {
        const blob = await response.blob();
        // Guardamos con un nombre descriptivo y timestamp para evitar duplicados
        saveAs(blob, `Expediente_Generado_${Date.now()}.docx`);
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.causa || "No se pudo generar el archivo."}`);
      }
    } catch (error) {
      console.error("Error en la solicitud:", error);
      alert("Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-900">
      <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-10 border border-slate-100">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-black text-blue-800 mb-2">SISTEMA DE EXPEDIENTES</h1>
          <p className="text-slate-400 text-sm">Completa los campos para generar el documento oficial en Word.</p>
        </header>

        {/* Formulario de Variables */}
        <div className="grid grid-cols-1 gap-5 mb-8">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex flex-col">
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 ml-1">
                Información para Variable {n}:
              </label>
              <input
                name={`var${n}`}
                type="text"
                onChange={handleChange}
                required
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 focus:border-blue-500 focus:bg-white outline-none transition-all text-black"
                placeholder={`Escribe aquí el contenido de {{var${n}}}`}
              />
            </div>
          ))}
        </div>

        {/* Botón de Acción Único */}
        <button
          onClick={generarWord}
          disabled={loading}
          className={`w-full py-5 rounded-2xl font-black text-white shadow-lg transition-all active:scale-95 ${
            loading 
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              PROCESANDO...
            </span>
          ) : (
            'GENERAR DOCUMENTO WORD'
          )}
        </button>

        <footer className="mt-8 text-center">
          <p className="text-[10px] text-slate-300 font-medium tracking-widest uppercase">
            Desarrollado para Procesamiento de Datos de Ingeniería
          </p>
        </footer>
      </div>
    </main>
  );
}