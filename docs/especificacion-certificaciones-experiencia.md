# Especificación: certificaciones en experiencia

## Objetivo

Incorporar enlaces de texto a los certificados de formación técnica, idiomas y chino mandarín en la landing de experiencia, para que sirvan de respaldo verificable sin desplazar el protagonismo de la trayectoria y los proyectos.

## Alcance

- Añadir una sección de Cursos y certificaciones entre Educación y Habilidades técnicas.
- Mostrar Desarrollo Web, JavaScript y React de Coderhouse, Chino mandarín (40 horas, Preply) e Italiano nivel B2 (Corporación Educacional Pedro Aguirre Cerda).
- Hacer que cada nombre abra el archivo de certificado correspondiente en una pestaña nueva.
- Presentar los enlaces en azul, sin subrayado permanente ni guiones como separador de su información.
- Mantener el contenido y los nombres accesibles localizados en español e inglés.

## Flujo de usuario

1. La persona visita la ruta de experiencia.
2. Tras Educación, encuentra la lista de cursos y certificaciones.
3. Selecciona un curso para abrir su certificado en una pestaña nueva.

## Criterios de aceptación

- La sección contiene exactamente cinco enlaces de texto, uno por certificado disponible.
- Cada enlace apunta al archivo de certificado correcto y se abre en una pestaña nueva de forma segura.
- Los enlaces tienen nombres accesibles localizados que indican qué certificado abren y que se abre una nueva pestaña.
- Los enlaces usan el azul de experiencia, no muestran subrayado en reposo y mantienen un indicador de foco visible.
- La estructura conserva la jerarquía `h1`/`h2` existente y refluye sin desplazamiento horizontal a 320 CSS px.
- `npm run test:content`, `npm run lint` y `npm run build` finalizan correctamente.

## Requisitos no funcionales

- Mantener React, Sass y el contenido centralizado en traducciones.
- Conservar el contraste y un foco visible para los enlaces.

## Exclusiones

- No se modifica la experiencia laboral, navegación ni la sección resumida de Inicio.

## Validación realizada

- Automatización: `npm run test:content`, `npm run lint` y `npm run build` finalizaron correctamente.
- Navegador: Chromium del navegador integrado de Codex, ruta `/experiencia` en español.
- Semántica: se verificó un único `h1`, los títulos `h2` en orden y una lista con cinco enlaces de certificados; cada enlace expone un nombre accesible localizado e informa que abre una pestaña nueva.
- Visual y reflujo: revisión a 320 px de ancho; la sección se mostró entre Educación y Habilidades técnicas, con enlaces azules sin subrayado permanente ni elementos que sobrepasaran el viewport.
- Limitación: no se ejecutó un lector de pantalla real ni un escáner axe; el alcance se validó con el árbol de accesibilidad expuesto por el navegador.
