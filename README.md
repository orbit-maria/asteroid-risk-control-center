# 🌍 Asteroid Risk Control Center

> **Sistema de monitorización de asteroides en tiempo real conectado a la API oficial de la NASA.**  
> Proyecto de portfolio QA Full-Stack que demuestra automatización de extremo a extremo: desde el testing de API hasta la interfaz de usuario.

---

## ¿Qué es esto?

Una **Central de Control de Riesgos de Asteroides** que escanea los objetos cercanos a la Tierra detectados hoy por la NASA, los evalúa según criterios de riesgo aeroespaciales reales y los presenta visualmente con un sistema de alerta por colores.

El proyecto tiene dos capas de testing completamente automatizadas:

- **Fase 1 — API Testing:** 69 tests contra la NASA NeoWs API (Postman + Newman)
- **Fase 2 — UI Testing:** 64 tests E2E sobre el dashboard React (Playwright)

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite |
| API | NASA NeoWs (Near Earth Object Web Service) |
| API Testing | Postman · Newman · newman-reporter-htmlextra |
| UI Testing | Playwright (Chromium) |
| Mock de API | Fixtures JSON inyectados con `page.route()` |
| CI/CD | GitHub Actions |

---

## Resultados de testing

```
FASE 1 — API Testing (Postman/Newman)
──────────────────────────────────────
✅ 69 assertions ejecutadas
✅ 0 fallos
⏱️  Tiempo de respuesta promedio: ~1.100ms
📦 Tamaño de respuesta: ~5.2 KB

FASE 2 — UI Testing (Playwright)
──────────────────────────────────────
✅ 64 tests ejecutados
✅ 0 fallos
⏱️  Duración total: ~38s
🖥️  Navegadores: Chromium
```

---

## Arquitectura de tests

### Fase 1 — 8 bloques de cobertura API

| Bloque | Categoría | Tests | Qué valida |
|---|---|---|---|
| 1 | HTTP & Protocolo | 8 | Status codes, cabeceras, rate limiting, seguridad |
| 2 | Esquema raíz | 7 | Estructura JSON, tipos, consistencia de contadores |
| 3 | Esquema asteroide | 17 | Cada campo, cada unidad, cada sub-objeto |
| 4 | Lógica de negocio | 14 | **Invariantes físicas reales** del dominio aeroespacial |
| 5 | Tipos de datos | 8 | Strings vs números, fechas ISO, XSS básico |
| 6 | Rendimiento | 5 | Tiempos de respuesta, tamaños de payload |
| 7 | Seguridad | 5 | Stack traces, IPs internas, rutas de servidor |
| 8 | Integridad | 5 | Consistencia cruzada entre campos, duplicados |

### Fase 2 — 9 bloques de cobertura UI

| Bloque | Categoría | Tests | Qué valida |
|---|---|---|---|
| 1 | Estado inicial | 5 | Carga correcta, estado idle |
| 2 | Flujo de escaneo | 7 | idle → loading → success → reset |
| 3 | Tarjetas | 4 | Datos mostrados, orden de prioridad |
| 4 | **Riesgo crítico** | 6 | **Mock de asteroide peligroso controlado** |
| 5 | Manejo de errores | 7 | 403, 429, 500, 503, timeout, reintento |
| 6 | Accesibilidad | 9 | Semántica HTML, responsive, scroll horizontal |
| 7 | Lógica de riesgo | 8 | Umbrales exactos por nivel (CRITICAL/HIGH/MEDIUM/LOW) |
| 8 | Edge cases | 8 | 0 asteroides, nombres largos, viewports extremos |
| 9 | Consola & datos | 10 | Errores JS, warnings React, datos malformados |

---

## Hallazgos detectados en la API de la NASA

Durante la ejecución de los 69 tests automatizados se detectaron dos comportamientos anómalos en la API oficial:

| ID | Test | Descripción | Severidad | Estado |
|---|---|---|---|---|
| FIND-01 | HTTP-08 | La cabecera `X-Powered-By` devuelve `undefined` en lugar de `null`. Semánticamente equivalente — el stack del servidor no está expuesto. | Info | Ajustado |
| FIND-02 | SEC-05 | El campo `links.self` devuelve `http://` en lugar de `https://`. La conexión real viaja por HTTPS, pero la URL interna del servidor no está cifrada. Bug conocido de la API oficial. | Low | Documentado |

> Estos hallazgos están documentados en `docs/cuaderno-de-pruebas-completo.docx` y los tests han sido ajustados para reflejar el comportamiento real sin bloquear el pipeline.

---

## Cómo ejecutar el proyecto

### Setup rápido

```bash
git clone https://github.com/orbit-maria/asteroid-risk-control-center.git
cd asteroid-risk-control-center
npm install
npx playwright install chromium
cd src && npm install && cd ..
echo "VITE_NASA_API_KEY=TU_API_KEY" > src/.env.local
```

Obtén tu API key gratuita en [api.nasa.gov](https://api.nasa.gov).

### Comandos disponibles

```bash
# Tests de API (Fase 1) — genera reporte HTML
npm run test:api

# Tests E2E (Fase 2) — requiere Vite corriendo
npm run test:e2e

# Ejecutar todo
npm run test:all

# Ver tests E2E en el navegador
npm run test:e2e:headed

# UI interactiva de Playwright
npm run test:e2e:ui
```

Para instrucciones detalladas consulta [`docs/SETUP.md`](docs/SETUP.md).

---

## Lógica de evaluación de riesgo

El sistema evalúa cada asteroide con un modelo de puntuación acumulativa basado en criterios reales de la NASA/ESA:

```
Distancia < 1.000.000 km    → +4 puntos
Distancia < 5.000.000 km    → +2 puntos
Distancia < 20.000.000 km   → +1 punto
Velocidad > 50.000 km/h     → +2 puntos
Diámetro > 500m             → +2 puntos
Clasificado como hazardous  → +3 puntos

Score >= 6 → PELIGRO CRÍTICO  🔴
Score >= 3 → RIESGO ALTO      🟠
Score >= 1 → VIGILANCIA       🟡
Score  = 0 → SIN AMENAZA      🟢
```

---

## Estructura del repositorio

```
asteroid-risk-control-center/
├── api-tests/          # Colección Postman + reportes Newman
├── src/                # Dashboard React (Vite)
├── e2e/                # Suite de tests Playwright (9 bloques)
│   ├── fixtures/       # Mock de la API de la NASA
│   └── helpers/        # Utilidades compartidas
├── docs/
│   ├── SETUP.md                        # Guía de instalación
│   └── cuaderno-de-pruebas-completo.docx
├── playwright.config.js
└── package.json
```

---

## Documentación

- 📄 [`docs/SETUP.md`](docs/SETUP.md) — Guía de instalación y ejecución paso a paso
- 📄 [`docs/cuaderno-de-pruebas-completo.docx`](docs/cuaderno-de-pruebas-completo.docx) — Cuaderno de pruebas completo (Fase 1 + Fase 2)
- 🌐 [NASA NeoWs API](https://api.nasa.gov/#browseAPI) — Documentación oficial del endpoint

---

## Sobre el proyecto

Desarrollado como proyecto de portfolio para demostrar competencias en:

- **QA Automation** — Testing de API y E2E con cobertura exhaustiva
- **Análisis de riesgos** — Modelado de criterios aeroespaciales reales
- **React** — Componentes, hooks personalizados, gestión de estado
- **Pensamiento QA** — Edge cases, datos malformados, graceful degradation
- **Documentación técnica** — Hallazgos, cuadernos de prueba, guías de setup
