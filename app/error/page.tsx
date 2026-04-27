'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';

function ErrorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const mensaje = searchParams.get('msg') || 'Ha ocurrido un error desconocido al procesar el documento.';
  const detalle = searchParams.get('detalle') || '';

  return (
    <div className="max-w-lg w-full bg-white shadow-2xl rounded-3xl p-10 text-center border-t-8 border-red-500">
      <div className="text-red-500 mb-6">
        <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h1 className="text-3xl font-black text-slate-800 mb-4">Error de Generación</h1>
      <p className="text-slate-600 mb-4 bg-red-50 p-4 rounded-xl border border-red-100">{mensaje}</p>
      
      {detalle && (
        <div className="mb-6 text-left">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Detalle Técnico:</p>
          <pre className="bg-slate-800 text-green-400 p-4 rounded-xl text-xs overflow-x-auto">
            {detalle}
          </pre>
        </div>
      )}

      <button
        onClick={() => router.push('/')}
        className="w-full bg-slate-800 hover:bg-slate-900 text-white py-4 rounded-2xl font-bold transition-all"
      >
        VOLVER AL FORMULARIO
      </button>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Suspense fallback={<div>Cargando...</div>}>
        <ErrorContent />
      </Suspense>
    </main>
  );
}