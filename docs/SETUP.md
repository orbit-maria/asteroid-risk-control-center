# 🛠️ Guía de Instalación y Ejecución

## Herramientas necesarias

Antes de empezar, asegúrate de tener instalado en tu ordenador:

| Herramienta | Versión mínima | Para qué se usa | Descarga |
|---|---|---|---|
| **Node.js** | v20 LTS | Ejecutar Newman y Playwright | [nodejs.org](https://nodejs.org) |
| **npm** | v9+ | Gestión de dependencias (viene con Node) | — |
| **Postman** | v10+ | Ver y editar la colección de tests de API | [postman.com/downloads](https://postman.com/downloads) |
| **Git** | v2+ | Clonar el repositorio | [git-scm.com](https://git-scm.com) |
| **Navegador moderno** | Chrome/Firefox/Edge | Ver el dashboard y los reportes HTML | — |

> **Nota:** Newman y Playwright se instalan automáticamente con `npm install`. No necesitas instalarlos manualmente.

---

## Paso 1 — Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/asteroid-risk-control-center.git
cd asteroid-risk-control-center
```

---

## Paso 2 — Instalar dependencias

```bash
# Dependencias raíz (Newman, Playwright)
npm install

# Instalar los navegadores de Playwright
npx playwright install chromium

# Dependencias del frontend React
cd src
npm install
cd ..
```

---

## Paso 3 — Configurar la API Key de la NASA

1. Obtén tu API key gratuita en [api.nasa.gov](https://api.nasa.gov) (registro inmediato, llega al correo)
2. Crea el archivo de entorno del frontend:

```bash
echo "VITE_NASA_API_KEY=TU_API_KEY_AQUI" > src/.env.local
```

3. Edita el archivo de entorno de Postman con tu API key:

```bash
# Abre este archivo y rellena los valores vacíos
open api-tests/nasa-neows.postman_environment.json
```

Debe quedar así:

```json
{
  "values": [
    { "key": "base_url",                "value": "https://api.nasa.gov" },
    { "key": "api_key",                 "value": "TU_API_KEY_AQUI"      },
    { "key": "today",                   "value": "FECHA_DE_HOY"            },
    { "key": "response_time_threshold", "value": "3000"                  }
  ]
}
```

> ⚠️ **Importante:** Este archivo está en `.gitignore` y nunca se sube a GitHub. Cada persona que clone el repositorio debe crear el suyo con su propia API key.

---

## Paso 4 — Ejecutar los tests de API (Fase 1)

```bash
# Desde la raíz del proyecto
npm run test:api
```

Esto ejecuta los **69 tests de Postman** contra la API de la NASA mediante Newman y genera un reporte HTML en:

```
api-tests/reports/nasa-neows-report.html
```

Abre ese archivo en el navegador para ver el reporte visual completo.

---

## Paso 5 — Arrancar el frontend

Abre una terminal y deja este comando corriendo:

```bash
cd src
npm run dev
```

El dashboard estará disponible en **[http://localhost:5173](http://localhost:5173)**

---

## Paso 6 — Ejecutar los tests E2E (Fase 2)

Con el frontend corriendo (paso anterior), abre **una segunda terminal** y ejecuta:

```bash
# Desde la raíz del proyecto
npm run test:e2e
```

Esto ejecuta los **64 tests de Playwright** en modo headless (sin abrir el navegador).

### Opciones adicionales

```bash
# Ver los tests ejecutándose en el navegador (modo headed)
npm run test:e2e:headed

# Abrir la UI interactiva de Playwright (recomendado para debugging)
npm run test:e2e:ui

# Ejecutar un bloque específico
npm run test:e2e:block4   # Solo el bloque de riesgo crítico
```

---

## Paso 7 — Ejecutar todo de una vez

```bash
# Ejecuta Fase 1 + Fase 2 en secuencia
npm run test:all
```

---

## Estructura del proyecto

```
asteroid-risk-control-center/
├── api-tests/                          # Fase 1 — API Testing
│   ├── nasa-neows.postman_collection.json
│   ├── nasa-neows.postman_environment.json  # ← NO se sube a GitHub
│   └── reports/                        # Reportes HTML generados por Newman
├── src/                                # Fase 2 — Frontend React (Vite)
│   ├── src/
│   │   ├── components/                 # AsteroidCard, Header, StatsBar, StatusBadge
│   │   ├── hooks/                      # useAsteroids.js
│   │   ├── utils/                      # riskCalculator.js
│   │   ├── App.jsx
│   │   └── App.css
│   ├── .env.local                      # ← NO se sube a GitHub (API key)
│   └── package.json
├── e2e/                                # Fase 2 — Tests E2E Playwright
│   ├── fixtures/
│   │   └── mock-nasa-response.json     # Mock de la API de la NASA
│   ├── helpers/
│   │   └── utils.js                    # Funciones compartidas
│   ├── 01-initial-state.spec.js
│   ├── 02-scan-flow.spec.js
│   ├── 03-asteroid-cards.spec.js
│   ├── 04-critical-risk.spec.js
│   ├── 05-error-handling.spec.js
│   ├── 06-accessibility.spec.js
│   ├── 07-risk-logic.spec.js
│   ├── 08-edge-cases.spec.js
│   └── 09-console-errors.spec.js
├── docs/
│   ├── cuaderno-de-pruebas-completo.docx
│   └── SETUP.md                        # ← Este archivo
├── .env.example                        # Plantilla de variables de entorno
├── .gitignore
├── package.json
├── playwright.config.js
└── README.md
```

---

## Solución de problemas frecuentes

| Problema | Causa probable | Solución |
|---|---|---|
| `npx: command not found` | Node no está en el PATH | Ejecuta `source ~/.nvm/nvm.sh` primero |
| `Invalid URI` en Newman | Variables de entorno vacías | Revisa el `.postman_environment.json` |
| Dashboard en blanco | API key no configurada | Crea `src/.env.local` con tu key |
| Tests E2E timeout | Vite no está corriendo | Arranca `cd src && npm run dev` primero |
| `DEMO_KEY rate limit` | API key no cargada | Para Vite, edita `.env.local` y reinicia |
