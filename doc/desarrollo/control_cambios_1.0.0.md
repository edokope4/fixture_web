# Control de Cambios — v1.0.0

**Versión:** 1.0.0
**Estado:** en curso
**Versión anterior liberada:** no hay

---

## Resumen

| # | Cambio | Tipo | Requiere acción al instalar |
|---|--------|------|------------------------------|
| 1 | Cliente web para consultar el fixture de Universidad de Chile | Nueva funcionalidad | No |

---

## 1. Consulta del fixture en el navegador

**Tipo:** Nueva funcionalidad · **Fecha:** 30/12/2026

**Situación anterior:** El fixture se podía seguir en el teléfono o en el cliente de Windows. No había un cliente web.

**Qué cambia:** En el navegador se ven las mismas secciones que en Windows: inicio con el próximo partido, próximos partidos, fixture, resultados anteriores, estado de cada competencia y tablas de posiciones o avance según el torneo. Las tablas y el avance oficial todavía no están publicados en la API; esa sección lo informa y, en las copas, muestra el avance que se puede calcular con los partidos ya publicados.

**Efecto para la operación:** Quien abra el cliente web puede seguir la temporada publicada en `https://fixture.kope.cl`. El cliente solo lee; no modifica partidos ni resultados.

---

## Referencias

- API del fixture: `https://fixture.kope.cl`
- Contrato de lectura: `fixture_backend/doc/desarrollo/api.md`
- Cliente de Windows: `fixture_desktop`
