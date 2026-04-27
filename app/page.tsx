'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveAs } from 'file-saver';

// --- UTILIDAD: Formateador de números (1,000,000.00) ---
const formatNumberWithCommas = (value: string) => {
  if (!value) return '';
  // Elimina todo lo que no sea número o punto decimal
  const validChars = value.replace(/[^0-9.]/g, '');
  const parts = validChars.split('.');
  // Aplica comas solo a la parte entera
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // Une la parte entera y los decimales (máximo 1 punto decimal permitido)
  return parts.slice(0, 2).join('.');
};

export default function GeneradorExpedientes() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // VARIABLES GLOBALES ESTADO
  const [formData, setFormData] = useState<Record<string, string>>({});

  // LISTA DINÁMICA (BUCLE)
  const [listaPartidas, setListaPartidas] = useState([
    { denominacion_tabla: '', suceso: '', base_legal: '', asiento: '', titulo_archivado: '', titular: '', area_m2: '' }
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatNumberWithCommas(e.target.value);
    setFormData({ ...formData, [e.target.name]: formatted });
  };

  const handlePartidaChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const newPartidas = [...listaPartidas];
    const isNumeric = e.target.dataset.type === 'number';
    (newPartidas[index] as any)[e.target.name] = isNumeric 
      ? formatNumberWithCommas(e.target.value) 
      : e.target.value;
    setListaPartidas(newPartidas);
  };

  const agregarPartida = () => {
    setListaPartidas([...listaPartidas, { denominacion_tabla: '', suceso: '', base_legal: '', asiento: '', titulo_archivado: '', titular: '', area_m2: '' }]);
  };

  const eliminarPartida = (index: number) => {
    setListaPartidas(listaPartidas.filter((_, i) => i !== index));
  };

  const procesarFormulario = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, lista_partidas: listaPartidas }),
      });

      if (response.ok) {
        const blob = await response.blob();
        saveAs(blob, `Expediente_${formData.denominacion || 'Data'}.docx`);
      } else {
        const errorData = await response.json();
        // Redirige a la página de error con los datos técnicos
        router.push(`/error?msg=${encodeURIComponent(errorData.error)}&detalle=${encodeURIComponent(errorData.detalle || '')}`);
      }
    } catch (error: any) {
      router.push(`/error?msg=Error de conexión con el servidor&detalle=${encodeURIComponent(error.message)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-[1500px] mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden">
        
        {/* Cabecera */}
        <header className="bg-slate-900 p-8 text-white">
          <h1 className="text-3xl lg:text-4xl font-black">Sistema de Expedientes</h1>
          <p className="text-slate-400 mt-2">Plataforma de Procesamiento Documental</p>
        </header>

        <div className="p-6 md:p-10 space-y-12">
          
          {/* SECCIÓN 1 */}
          <Section title="1. Variables Globales y de Ubicación">
            <Field label="Denominación" name="denominacion" val={formData.denominacion} onChange={handleChange} />
            <Field label="Distrito" name="distrito" val={formData.distrito} onChange={handleChange} />
            <Field label="Provincia" name="provincia" val={formData.provincia} onChange={handleChange} />
            <Field label="Región" name="region" val={formData.region} onChange={handleChange} />
            <Field label="Comité Gestión" name="comite_gestion" val={formData.comite_gestion} onChange={handleChange} />
            <Field label="País" name="pais" val={formData.pais} onChange={handleChange} />
          </Section>

          {/* SECCIÓN 2 */}
          <Section title="2. Datos Generales de la Posesión">
            <Field label="Tipo Posesión" name="tipo_posesion" val={formData.tipo_posesion} onChange={handleChange} />
            <Field label="Marco Legal" name="marco_legal" val={formData.marco_legal} onChange={handleChange} />
            <NumberField label="Área (m2)" name="area_m2" val={formData.area_m2} onChange={handleNumberChange} />
            <NumberField label="Perímetro (m)" name="perimetro_m" val={formData.perimetro_m} onChange={handleNumberChange} />
          </Section>

          {/* SECCIÓN 3 */}
          <Section title="3. Datos del Predio Matriz y SUNARP">
            <Field label="Código Plano" name="plano_codigo" val={formData.plano_codigo} onChange={handleChange} />
            <Field label="Verificador Nombre" name="verificador_nombre" val={formData.verificador_nombre} onChange={handleChange} />
            <Field label="Verificador CIP" name="verificador_cip" val={formData.verificador_cip} onChange={handleChange} />
            <Field label="Número CBC" name="cbc_numero" val={formData.cbc_numero} onChange={handleChange} />
            <Field label="Partida Matriz" name="partida_matriz" val={formData.partida_matriz} onChange={handleChange} />
            <Field label="Asiento Matriz" name="asiento_matriz" val={formData.asiento_matriz} onChange={handleChange} />
            <Field label="Oficina Registral" name="oficina_registral" val={formData.oficina_registral} onChange={handleChange} />
            <Field label="Título Archiv. Matriz" name="titulo_archivado_matriz" val={formData.titulo_archivado_matriz} onChange={handleChange} />
            <Field label="Fecha Título Matriz" name="fecha_titulo_matriz" val={formData.fecha_titulo_matriz} onChange={handleChange} />
            <Field label="Denominación Matriz" name="denominacion_matriz" val={formData.denominacion_matriz} onChange={handleChange} />
            <Field label="Distrito Matriz" name="distrito_matriz" val={formData.distrito_matriz} onChange={handleChange} />
            <Field label="Provincia Matriz" name="provincia_matriz" val={formData.provincia_matriz} onChange={handleChange} />
            <Field label="Dpto. Matriz" name="departamento_matriz" val={formData.departamento_matriz} onChange={handleChange} />
            <Field label="Titular Matriz" name="titular_matriz" val={formData.titular_matriz} onChange={handleChange} />
            <Field label="Partida Mayor Ext." name="partida_mayor_extension" val={formData.partida_mayor_extension} onChange={handleChange} />
            <Field label="Denom. Mayor Ext." name="denominacion_mayor_extension" val={formData.denominacion_mayor_extension} onChange={handleChange} />
            <NumberField label="Área (ha)" name="area_ha" val={formData.area_ha} onChange={handleNumberChange} />
            <NumberField label="% Superposición" name="porcentaje_superposicion" val={formData.porcentaje_superposicion} onChange={handleNumberChange} />
          </Section>

          {/* SECCIÓN 4: BUCLE / ARRAY */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
              <h3 className="text-xl font-bold text-blue-900">4. Tabla de Actos Registrales</h3>
              <button onClick={agregarPartida} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-md">
                + AGREGAR FILA
              </button>
            </div>
            
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left bg-white min-w-[900px]">
                <thead className="bg-slate-800 text-white text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="p-3">Denominación</th>
                    <th className="p-3">Suceso</th>
                    <th className="p-3">Base Legal</th>
                    <th className="p-3">Asiento</th>
                    <th className="p-3">Título Arch.</th>
                    <th className="p-3">Titular</th>
                    <th className="p-3">Área (m2)</th>
                    <th className="p-3">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {listaPartidas.map((item, index) => (
                    <tr key={index} className="border-b border-slate-100 hover:bg-blue-50">
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="denominacion_tabla" value={item.denominacion_tabla} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="suceso" value={item.suceso} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="base_legal" value={item.base_legal} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="asiento" value={item.asiento} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="titulo_archivado" value={item.titulo_archivado} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="titular" value={item.titular} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2"><input className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-blue-500" name="area_m2" data-type="number" value={item.area_m2} onChange={(e) => handlePartidaChange(index, e)} /></td>
                      <td className="p-2 text-center">
                        <button onClick={() => eliminarPartida(index)} className="text-red-500 font-black hover:text-red-700 bg-red-100 h-8 w-8 rounded-lg">X</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECCIÓN 5 */}
          <Section title="5. Anexos y Documentación">
            <Field label="Título Arch. Anexo" name="titulo_archivado_anexo" val={formData.titulo_archivado_anexo} onChange={handleChange} />
            <Field label="Fecha Título Anexo" name="fecha_titulo_anexo" val={formData.fecha_titulo_anexo} onChange={handleChange} />
            <Field label="Plano Derecho Código" name="plano_derecho_codigo" val={formData.plano_derecho_codigo} onChange={handleChange} />
          </Section>

          {/* SECCIÓN 6 */}
          <Section title="6. Históricos y Demográficos">
            <Field label="Ley Creación" name="ley_creacion_distrito" val={formData.ley_creacion_distrito} onChange={handleChange} />
            <Field label="Fecha Ley" name="fecha_ley_distrito" val={formData.fecha_ley_distrito} onChange={handleChange} />
            <Field label="Presidente" name="presidente_ley_distrito" val={formData.presidente_ley_distrito} onChange={handleChange} />
            <Field label="Localización" name="localizacion_distrital" val={formData.localizacion_distrital} onChange={handleChange} />
            <Field label="Límite Norte" name="limite_norte" val={formData.limite_norte} onChange={handleChange} />
            <Field label="Límite Este" name="limite_este" val={formData.limite_este} onChange={handleChange} />
            <Field label="Límite Sur" name="limite_sur" val={formData.limite_sur} onChange={handleChange} />
            <Field label="Límite Oeste" name="limite_oeste" val={formData.limite_oeste} onChange={handleChange} />
            <NumberField label="Extensión km2" name="extensión_km2" val={formData.extensión_km2} onChange={handleNumberChange} />
            <Field label="Año Censo" name="censo" val={formData.censo} onChange={handleChange} />
            <Field label="Año Densidad" name="censo_año" val={formData.censo_año} onChange={handleChange} />
            <NumberField label="Población Total" name="poblacion_total" val={formData.poblacion_total} onChange={handleNumberChange} />
            <NumberField label="Hombres" name="poblacion_hombres" val={formData.poblacion_hombres} onChange={handleNumberChange} />
            <NumberField label="Mujeres" name="poblacion_mujeres" val={formData.poblacion_mujeres} onChange={handleNumberChange} />
            <NumberField label="Estimada" name="poblacion_estimada" val={formData.poblacion_estimada} onChange={handleNumberChange} />
            <NumberField label="Densidad Pobl." name="densidad_poblacional" val={formData.densidad_poblacional} onChange={handleNumberChange} />
          </Section>

          {/* SECCIÓN 7 */}
          <Section title="7. Caracterización y Colindancias">
            <Field label="Ubic. Relativa" name="ubicacion_relativa_distrito" val={formData.ubicacion_relativa_distrito} onChange={handleChange} />
            <Field label="Colindancia Norte" name="colindancia_norte" val={formData.colindancia_norte} onChange={handleChange} />
            <Field label="Colindancia Este" name="colindancia_este" val={formData.colindancia_este} onChange={handleChange} />
            <Field label="Colindancia Sur" name="colindancia_sur" val={formData.colindancia_sur} onChange={handleChange} />
            <Field label="Colindancia Oeste" name="colindancia_oeste" val={formData.colindancia_oeste} onChange={handleChange} />
            <Field label="Año Asentamiento" name="año_asentamiento" val={formData.año_asentamiento} onChange={handleChange} />
            <Field label="Procedencia Pob." name="procedencia_pobladores" val={formData.procedencia_pobladores} onChange={handleChange} />
          </Section>

        </div>

        {/* FOOTER Y BOTÓN PRINCIPAL */}
        <div className="bg-slate-50 p-6 md:p-10 border-t border-slate-200">
          <button
            onClick={procesarFormulario}
            disabled={loading}
            className={`w-full py-6 rounded-2xl font-black text-xl shadow-xl transition-all active:scale-95 ${
              loading ? 'bg-slate-300' : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {loading ? 'SINTETIZANDO DOCUMENTO...' : 'GENERAR EXPEDIENTE'}
          </button>
        </div>

      </div>
    </main>
  );
}

// --- COMPONENTES UI AUXILIARES ---

function Section({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-blue-900 border-b-2 border-slate-100 pb-2 mb-6 uppercase tracking-wide">
        {title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {children}
      </div>
    </section>
  );
}

function Field({ label, name, val, onChange }: any) {
  return (
    <div className="flex flex-col">
      <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">{label}</label>
      <input
        type="text"
        name={name}
        value={val || ''}
        onChange={onChange}
        className="border-2 border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:bg-blue-50 outline-none transition-all"
        placeholder="..."
      />
    </div>
  );
}

function NumberField({ label, name, val, onChange }: any) {
  return (
    <div className="flex flex-col">
      <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">
        {label} <span className="text-blue-400 font-normal lowercase">(1,000.00)</span>
      </label>
      <input
        type="text"
        name={name}
        value={val || ''}
        onChange={onChange}
        className="border-2 border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:bg-blue-50 outline-none transition-all font-mono"
        placeholder="0.00"
      />
    </div>
  );
}