# Especificación: simplificar cierre de Donuts

## Objetivo

Eliminar el metadato académico del cierre de la landing Donuts y concentrar su contenido en una única columna.

## Alcance y flujo

Al llegar al cierre de `#/proyectos/donut-shop`, la persona encuentra únicamente el título y la descripción de contacto, en una columna en móvil, tablet y escritorio.

## Criterios de aceptación

- No se muestra el texto de metadatos académicos ni su equivalente en inglés.
- El cierre conserva el título y la descripción localizados en una única columna en todos los puntos de quiebre.
- En escritorio, el cierre reduce su relleno vertical para evitar espacio vacío innecesario.
- La navegación, la estructura semántica y el foco de la landing no cambian.

## Requisitos no funcionales

- Mantener el comportamiento responsive y los estilos Sass existentes.

## Exclusiones

- Modificar el resto del contenido o las secciones de la landing Donuts.

## Validación

- `npm run lint` y `npm run build` finalizan correctamente.
