import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

export async function POST(req: NextRequest) {
  try {
    // 1. Obtener datos del formulario
    const body = await req.json();

    // 2. Ruta y validación de la plantilla
    const templatePath = path.resolve(process.cwd(), 'public/templates', 'plantilla.docx');
    
    if (!fs.existsSync(templatePath)) {
      return NextResponse.json(
        { error: 'Archivo plantilla.docx no encontrado en public/templates/' }, 
        { status: 404 }
      );
    }

    // Leer el archivo físico en modo binario
    const content = fs.readFileSync(templatePath, 'binary');

    // 3. Preparar el ZIP y Docxtemplater
    const zip = new PizZip(content);
    
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      // Delimitadores explícitos para evitar errores con expedientes largos
      delimiters: { start: '{{', end: '}}' }
    });

    // 4. Renderizar las variables
    try {
      doc.render({
        var1: body.var1 || '',
        var2: body.var2 || '',
        var3: body.var3 || '',
        var4: body.var4 || '',
        var5: body.var5 || '',
      });
    } catch (error: any) {
      // Log detallado en consola si alguna etiqueta falla en el expediente
      if (error.properties && error.properties.errors instanceof Array) {
        const errorMessages = error.properties.errors
          .map((e: any) => `${e.id}: ${e.explanation} en el tag "${e.xtag}"`)
          .join("\n");
        console.error("⚠️ Error en etiquetas del Word:\n", errorMessages);
      }
      throw error;
    }

    // 5. Generar el buffer final del Word
    const buf = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });

    // 6. Retornar el archivo (Conversión a Uint8Array para compatibilidad total)
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename=expediente_generado.docx',
      },
    });

  } catch (error: any) {
    console.error("❌ Error en el servidor:", error);
    
    const detalleError = error.properties?.errors?.[0]?.explanation || error.message || 'Error desconocido';

    return NextResponse.json(
      { error: 'No se pudo generar el Word', causa: detalleError }, 
      { status: 500 }
    );
  }
}