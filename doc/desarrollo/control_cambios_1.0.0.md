# Control de Cambios — v1.0.0

**Versión:** 1.0.0
**Estado:** en curso
**Versión anterior liberada:** no hay

---

## Resumen

| # | Cambio | Tipo | Requiere acción al instalar |
|---|--------|------|------------------------------|
| 1 | Cliente web para consultar el fixture de Universidad de Chile | Nueva funcionalidad | No |
| 2 | Seguir más de un equipo y ver el fixture desde el equipo activo | Nueva funcionalidad | No |
| 3 | Tabla de posiciones del torneo nacional | Nueva funcionalidad | No |
| 4 | Plantel de la temporada | Nueva funcionalidad | No |

---

## 1. Consulta del fixture en el navegador

**Tipo:** Nueva funcionalidad · **Fecha:** 30/12/2026

**Situación anterior:** El fixture se podía seguir en el teléfono o en el cliente de Windows. No había un cliente web.

**Qué cambia:** En el navegador se ven las mismas secciones que en Windows: inicio con el próximo partido, próximos partidos, fixture, resultados anteriores, estado de cada competencia y tablas de posiciones o avance según el torneo. Las tablas y el avance oficial todavía no están publicados en la API; esa sección lo informa y, en las copas, muestra el avance que se puede calcular con los partidos ya publicados.

**Efecto para la operación:** Quien abra el cliente web puede seguir la temporada publicada en `https://fixture.kope.cl`. El cliente solo lee; no modifica partidos ni resultados.

---

## 2. Seguir más de un equipo

**Tipo:** Nueva funcionalidad · **Fecha:** 30/12/2026

**Situación anterior:** El cliente web mostraba solo el fixture de Universidad de Chile.

**Qué cambia:** En la página se pueden seguir varios equipos y elegir cuál está activo. El inicio, el fixture, los resultados y los números se piden desde la perspectiva de ese equipo.

**Efecto para la operación:** Quien use el cliente web puede pasar de Universidad de Chile a otro club publicado, sin cambiar de página.

---

## 3. Tabla de posiciones del torneo nacional

**Tipo:** Nueva funcionalidad · **Fecha:** 30/12/2026

**Situación anterior:** En Tablas y avance, la liga avisaba que la tabla todavía no estaba en la API.

**Qué cambia:** Si la tabla ya está publicada, el cliente web muestra posición, equipo, partidos, goles y puntos.

**Efecto para la operación:** Quien abra Tablas y avance puede ver la tabla de la liga cuando Hark ya la cargó.

---

## 4. Plantel de la temporada

**Tipo:** Nueva funcionalidad · **Fecha:** 30/12/2026

**Situación anterior:** El cliente web mostraba partidos, tablas y números, pero no la nómina de jugadores.

**Qué cambia:** En Plantel se ven los jugadores de la temporada del equipo activo: dorsal, nombre, edad, país y estado, cuando Hark ya publicó esa nómina.

**Efecto para la operación:** Quien abra el cliente web puede consultar el plantel del año en curso.

---

## Referencias

- API del fixture: `https://fixture.kope.cl`
- Contrato de lectura: `fixture_backend/doc/desarrollo/api.md`
- Cliente de Windows: `fixture_desktop`
