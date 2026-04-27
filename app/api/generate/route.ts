import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

// --- UTILIDAD: Evita que el documento se rompa si faltan variables ---
// Si en el frontend dejan un campo vacío, docxtemplater intentará poner "undefined"
// y podría dar error. Esta función le dice: "Si no hay dato, pon un espacio vacío".
function nullGetter(part: any) {
  if (!part.module) {
    return ""; 
  }
  if (part.module === "rawxml") {
    return "";
  }
  return "";
}

export async function POST(req: NextRequest) {
  try {
    // 1. Recibir todos los datos del formulario (Variables simples + lista_partidas)
    const body = await req.json();

    // 2. Ruta exacta de tu plantilla Word
    const templatePath = path.resolve(process.cwd(), 'public/templates', 'plantilla.docx');
    
    // Validar si el archivo existe
    if (!fs.existsSync(templatePath)) {
      return NextResponse.json(
        { 
          error: 'Archivo plantilla.docx no encontrado', 
          detalle: 'Asegúrate de que el archivo exista en la ruta: public/templates/plantilla.docx' 
        }, 
        { status: 404 }
      );
    }

    // 3. Leer el archivo en memoria
    const content = fs.readFileSync(templatePath, 'binary');
    const zip = new PizZip(content);
    
    // 4. Configurar Docxtemplater
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: '{{', end: '}}' },
      nullGetter: nullGetter // Aplicamos nuestra función protectora
    });

    // 5. Renderizar el documento con los datos
    try {
      doc.render(body);
    } catch (error: any) {
      // Capturar errores específicos de etiquetas mal escritas en el Word
      const errorMessages = error.properties?.errors
        ?.map((e: any) => `${e.id}: ${e.explanation} en la etiqueta "${e.xtag}"`)
        .join("\n") || error.message;
        
      return NextResponse.json({ 
        error: 'Error de sintaxis en las etiquetas de la plantilla Word', 
        detalle: errorMessages 
      }, { status: 500 });
    }

    // 6. Generar el archivo final
    const buf = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });

    // 7. Enviar el Word generado de vuelta al cliente
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename=Expediente_Generado.docx',
      },
    });

  } catch (error: any) {
    console.error("Error crítico en la API:", error);
    
    return NextResponse.json(
      { 
        error: 'Fallo crítico en el servidor al procesar el archivo', 
        detalle: error.message || 'Error desconocido' 
      }, 
      { status: 500 }
    );
  }
}