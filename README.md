# Fixture — cliente web

Aplicación web en React para consultar el fixture de uno o más equipos. El equipo activo se elige en la página.

Lee la API pública `https://fixture.kope.cl`. Las escrituras las hace el agente del backend; este cliente solo consulta.

Repositorio: https://github.com/edokope4/fixture_web.git

## Qué muestra

La página se divide en secciones, igual que el cliente de Windows:

- **Inicio**: próximo partido, con fecha, hora, rival, recinto y escudos
- **Próximos partidos**: cada encuentro indica Local y Visita, con el escudo del local a la izquierda, el cruce al centro y el escudo de la visita a la derecha; debajo, en líneas separadas, la descripción del partido, la fecha y hora, y el estadio
- **Fixture**: la temporada, filtrable por campeonato y agrupada por fase; cada partido usa la misma tarjeta de próximos partidos
- **Resultados anteriores**: los partidos ya jugados
- **Estado de competencias**: situación de cada campeonato, partidos publicados y fases
- **Tablas y avance**: tabla de posiciones en las ligas y avance por fases en las copas. La API todavía no publica esos datos; la sección lo indica y, en las copas, muestra el avance que se puede calcular con los partidos publicados.

Si un partido todavía no tiene hora, se muestra **Por confirmar**.

## Requisitos

- Node.js 20 o superior

## Ejecutar

```powershell
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

La URL base se puede cambiar con la variable de entorno `VITE_FIXTURE_BASE_URL`. Si no está definida, se usa `https://fixture.kope.cl`.

Las lecturas no usan token.

## Construir

```powershell
npm run build
```

Los archivos estáticos quedan en `dist`.

## Pruebas

```powershell
npm test
```

## Documentación

- Control de cambios: [doc/desarrollo/control_cambios_1.0.0.md](doc/desarrollo/control_cambios_1.0.0.md)
- Contrato de la API: el backend `fixture_backend`, archivo `doc/desarrollo/api.md`
