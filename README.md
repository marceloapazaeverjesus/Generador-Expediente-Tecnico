# Generador de Expediente Técnico

Aplicación web que rellena un informe de Word a partir de un formulario. Está pensada para informes de diagnóstico de posesiones informales en el Perú.

**Demo:** https://generador-expediente-tecnico.vercel.app

## Qué problema resuelve

En estos informes, datos como la denominación, el distrito o el área aparecen muchas veces. Rellenarlos a mano es repetitivo y es fácil que un dato quede distinto en dos partes del documento. Aquí cada dato se escribe una sola vez y la aplicación lo coloca en todos los lugares donde corresponde.

## Qué hace

- Presenta un formulario dividido en siete secciones: ubicación, posesión, predio matriz y SUNARP, actos registrales, anexos, datos demográficos y colindancias.
- Permite agregar y quitar filas en la tabla de actos registrales, y todas pasan al documento.
- Da formato a los números con separador de miles mientras se escriben.
- Genera un archivo `.docx` editable y lo descarga en el navegador.
- Deja en blanco los campos sin rellenar y muestra una página con el detalle si ocurre un error.

La aplicación no usa base de datos: los datos se envían al servidor para crear el documento y el código no los guarda.

## Tecnologías

- **Next.js 16** (App Router) y **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **Docxtemplater** y **PizZip** para rellenar la plantilla de Word
- **FileSaver** para descargar el archivo
- **Vercel** para el despliegue

## Cómo ejecutarlo

Necesitas Node.js 20.9 o superior. No hacen falta variables de entorno.

```bash
git clone https://github.com/marceloapazaeverjesus/Generador-Expediente-Tecnico.git
cd Generador-Expediente-Tecnico
npm install
npm run dev
```

Abre http://localhost:3000, rellena los campos y pulsa **Generar expediente**.

Para probar la versión de producción:

```bash
npm run build
npm start
```

## Cómo funciona

1. El formulario (`app/page.tsx`) envía los datos a `/api/generate`.
2. El servidor (`app/api/generate/route.ts`) abre `public/templates/plantilla.docx` y sustituye las etiquetas, por ejemplo `{{distrito}}`, por los datos recibidos.
3. El navegador descarga el Word terminado.

Para añadir un campo, escribe su etiqueta en la plantilla y agrega al formulario un campo con el mismo nombre.

## Autor

Jesús Marcelo · [GitHub](https://github.com/marceloapazaeverjesus)
