# Especificación: jerarquía tipográfica de la introducción de Experiencia

## Objetivo

Reducir el protagonismo visual del resumen profesional para que introduzca el CV sin competir con los cargos de la trayectoria.

## Alcance

- Ajustar únicamente el tamaño del párrafo introductorio de la página Experiencia.
- Centralizar su valor responsive en los tokens Sass.

## Flujo de usuario

1. La persona abre la página Experiencia.
2. Identifica el título y lee el resumen como texto de apoyo.
3. Recorre la trayectoria, cuyos cargos conservan una jerarquía visual superior al resumen.

## Criterios de aceptación

- El resumen se renderiza entre 16 px y 20 px según el ancho disponible.
- En escritorio, el resumen es menor que los cargos y que el título de empresa.
- El cuerpo del CV permanece en 16 px y no se modifica el resto de la escala tipográfica.
- A 320 CSS px no hay desbordamiento horizontal ni texto menor de 16 px.
- `npm run lint` y `npm run build` finalizan correctamente.

## Requisitos no funcionales

- Mantener el contraste, reflujo y legibilidad definidos para la página.
- No cambiar contenido, estructura semántica ni interacciones.

## Exclusiones

- No se rediseñan las secciones de trayectoria, educación, certificados o habilidades.
- No se modifica la tipografía de otras rutas.
