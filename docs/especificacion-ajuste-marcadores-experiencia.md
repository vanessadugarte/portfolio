# Especificación: ajuste de marcadores de experiencia

## Objetivo

Reducir el tamaño visual de los marcadores circulares de la trayectoria profesional para que acompañen el contenido sin dominarlo, tanto en el resumen de Inicio como en la landing de Experiencia.

## Alcance

- Usar un tamaño único y centralizado de `1.5rem` para los marcadores circulares en ambas líneas de tiempo.
- Ajustar la sangría y la posición de la línea vertical para que continúe centrada respecto de cada marcador.
- Conservar la misma estructura, contenido, orden cronológico y apariencia de línea conectada.

## Flujo de usuario

La persona recorre la experiencia resumida en Inicio o la trayectoria completa y reconoce cada cargo mediante un marcador circular más discreto, alineado con su línea vertical.

## Criterios de aceptación

- Los marcadores de Inicio y de la landing miden `1.5rem` y comparten el mismo token Sass.
- La línea vertical atraviesa el centro de cada marcador en ambas vistas.
- No hay solapamiento ni desplazamiento horizontal a 320 CSS px, tablet o escritorio.
- Se preservan la lista y los artículos semánticos existentes, sin añadir controles ni contenido.
- `npm run lint` y `npm run build` finalizan correctamente.

## Requisitos no funcionales

- Mantener React y Sass, con valores visuales reutilizables centralizados en tokens.
- El ajuste no cambia foco, navegación por teclado, contraste ni movimiento.

## Exclusiones

- No se modifican los textos, rutas, navegación, figuras decorativas ni el contenido del CV.
