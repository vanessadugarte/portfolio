# Especificación: experiencia agrupada por empresa y CV descargable

## Objetivo

Mostrar la trayectoria por empresa para que los dos cargos de Hipermercados Tottus S.A se entiendan como una sola etapa laboral, y ofrecer un CV descargable coherente con esa estructura.

## Alcance

- Agrupar los seis cargos existentes en cinco bloques de empresa, en orden cronológico inverso.
- Mostrar Tottus una sola vez como empresa padre, con Web Content Manager y Diseñadora Web (Web Designer en inglés) como cargos secundarios y sus periodos y responsabilidades originales.
- Conservar el contenido localizado en español e inglés y generar un PDF por idioma a partir de los textos de la experiencia.
- Añadir en la página de Experiencia un enlace localizado para descargar el PDF del idioma activo.

## Flujo de usuario

1. La persona abre Experiencia y recorre las empresas de más reciente a más antigua.
2. Dentro de Tottus lee los dos cargos y distingue sus periodos y responsabilidades.
3. Descarga el CV en el idioma seleccionado.

## Criterios de aceptación

- La línea de tiempo contiene cinco marcadores de empresa y seis cargos; Tottus tiene un solo marcador y dos cargos.
- Los encabezados mantienen la jerarquía `h2` para la sección, `h3` para la empresa y `h4` para los cargos.
- Cada PDF contiene los cinco bloques de empresa, los seis cargos, educación, cursos y habilidades del idioma correspondiente; Tottus aparece como un bloque con dos cargos.
- El enlace de descarga es accesible por teclado, tiene foco visible y descarga el archivo del idioma activo.
- `npm run test:content`, `npm run lint` y `npm run build` finalizan correctamente.

## Requisitos no funcionales

- Mantener React, React Router y Sass, sin duplicar el contenido de experiencia en los componentes.
- Conservar reflujo y legibilidad en móvil, tablet y escritorio.
- Los PDF deben ser legibles, con texto seleccionable y sin recortes.

## Exclusiones

- No se modifican los datos de contacto, fechas ni responsabilidades existentes.
- No se cambia el resumen de experiencia del Inicio.
- No se publica ni despliega como parte de este cambio.

## Validación

- `npm run test:content`: 23 pruebas correctas, incluida la agrupación de cinco empresas y dos cargos en Tottus.
- `npm run lint` y `npm run build`: correctos.
- Navegador integrado basado en Chromium: se comprobó en español e inglés que Tottus tiene un solo encabezado de empresa y dos encabezados de cargo, con jerarquía `h1`–`h4` coherente. A 320 CSS px no hay desbordamiento horizontal. El enlace del CV recibe foco por teclado y muestra un contorno visible.
- Poppler (`pdftoppm`) y revisión visual: los dos PDF A4 tienen dos páginas, texto legible y sin recortes; Tottus aparece una vez con ambos cargos. La comprobación no sustituye una auditoría completa con lector de pantalla.

Si se modifica el contenido de experiencia, regenerar ambos PDF con `scripts/generate-cv.py` para mantenerlos sincronizados.
