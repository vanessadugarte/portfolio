# Especificación: pies de figura y numeración coherentes en fichas de proyecto

## Objetivo

Unificar la tipografía de los textos que identifican imágenes y videos dentro de las fichas de proyecto para que funcionen como pies de figura y no compitan con los encabezados de sección ni con los títulos de proyecto. Alinear además los números que introducen secciones con la referencia existente de Deep Sea y revisar los rótulos que acompañan las infografías navales.

## Alcance

- Aplicar una clase semántica compartida a todos los elementos `figcaption` informativos de las fichas de proyecto.
- Usar la tipografía de cuerpo, tamaño base de 16 px, peso regular y una altura de línea legible.
- Conservar los márgenes, la ubicación y los colores propios de cada proyecto.
- Incluir las fichas de Snapchat Frames, Muchokids Nationalities, Donuts, Muchomix Game, Muchomix Biomas, Angel's Sighs e Instagram.
- Usar el mismo tratamiento tipográfico que los números de sección de Deep Sea para los de Diseño para Instagram, sin cambiar su color ni su disposición.
- Tratar los nombres enlazados bajo las cubiertas de Infografías navales como rótulos de galería: tipografía de cuerpo, tamaño base, peso regular e interlineado legible.

## Flujo de usuario

1. La persona visita una ficha de proyecto y llega a una galería, una pantalla, una aplicación o un video.
2. Lee el texto que identifica el medio sin confundirlo con un título de sección.
3. Percibe la misma jerarquía tipográfica en las demás fichas y en ambos idiomas.
4. Al comparar Deep Sea con Diseño para Instagram, identifica una numeración de sección consistente.
5. Al recorrer las cubiertas de Infografías navales, reconoce sus rótulos como etiquetas de galería y no como encabezados de mayor jerarquía.

## Criterios de aceptación

- Todo `figcaption` informativo de las fichas indicadas usa la clase compartida.
- Los pies de figura usan Inter o su pila de tipografía de cuerpo, `1rem` y peso `400`.
- Ningún pie de figura usa la tipografía de encabezados ni un peso 600, 700 u 800 para priorizar su etiqueta.
- Los encabezados de proyecto y de sección mantienen sus estilos actuales.
- Los números de sección de Diseño para Instagram usan Google Sans, el tamaño, peso, interlineado e interletrado de los números de Deep Sea; conservan su color atenuado propio.
- Los números de sección reutilizables se definen con una clase y tokens Sass compartidos, sin modificar sus valores, semántica ni jerarquía de encabezados.
- Los rótulos de las cubiertas de Infografías navales usan Inter o su pila de cuerpo, `1rem`, peso `400` y un interlineado de `1.5`.
- La compilación, el lint y las pruebas de contenido finalizan correctamente.

## Requisitos no funcionales

- Mantener 16 px como tamaño mínimo de texto base y una altura de línea de al menos 1.5.
- No alterar la semántica existente de las figuras, sus alternativas de texto ni su navegación.
- Centralizar el tamaño de los pies de figura en los tokens Sass reutilizables.
- Centralizar también los valores tipográficos de los números de sección reutilizables.

## Exclusiones

- No se cambian los nombres, alternativas de texto, contenido, colores ni composición de las galerías.
- No se rediseñan los encabezados propios de las réplicas de sitios dentro de los proyectos.
- No se alteran los textos que forman parte de los archivos de imagen de las infografías navales; esos textos no pertenecen al HTML ni se pueden ajustar mediante CSS.

## Validación

- `npm run test:content`: 23 pruebas aprobadas.
- `npm run lint`: aprobado.
- `npm run build`: aprobado; mantiene la advertencia existente del bundle JavaScript superior a 500 kB.
- Navegador integrado de Codex sobre `localhost:5173`: los pies de figura de Muchomix Game, Muchomix Biomas, Angel's Sighs, Donuts e Instagram resolvieron a Inter, 16 px, peso 400 y 24 px de interlineado. Se comprobó el ejemplo de Muchomix Game tanto en el viewport móvil predeterminado como a 1440 × 900 px.
- Navegador integrado de Codex sobre `localhost:5173`: los números de Deep Sea y Diseño para Instagram resolvieron a Google Sans, peso 400, interlineado de 1, interletrado de `-0.04em` y cifras proporcionales; coincidieron a 24 px en el viewport móvil predeterminado y 28 px a 1440 × 900 px. Los rótulos de las cuatro cubiertas navales resolvieron a Inter, 16 px, peso 400 e interlineado de 24 px.
- Limitación: no se realizó una prueba con lector de pantalla porque no cambió la estructura semántica, los nombres accesibles ni la interacción; los elementos siguen siendo `figcaption` dentro de sus figuras.
- Limitación adicional: no se modificaron ni evaluaron tipográficamente los textos incorporados en los archivos de imagen de las infografías navales; la revisión se limita a los rótulos HTML de sus cubiertas.
