# Cashome — Presupuesto Familiar

[![Ver Demo en vivo](https://img.shields.io/badge/Ver_Demo_en_vivo-0f766e?style=for-the-badge&logo=githubpages&logoColor=white)](https://jviera.github.io/cashome/)

**Cashome** es una aplicación web progresiva (PWA) **100 % local** para calcular y planificar el presupuesto familiar. Permite administrar tu flujo de caja en **pesos mexicanos (`MXN`)** y **dólares americanos (`USD`)**, ajustar los porcentajes destinados a **gastos fijos**, **gastos variables** y **ahorro**, y visualizar todo de forma **quincenal**, **mensual** o **anual**.

Todos los datos se guardan exclusivamente en tu navegador (`localStorage`), sin necesidad de cuentas, servidores ni envío de información financiera a terceros.

---

## Características principales

- **Multimoneda (`MXN` y `USD`):** registra ingresos, gastos o metas de ahorro en cualquiera de las dos monedas y visualiza los totales convertidos automáticamente según el tipo de cambio que configures.
- **Periodicidad configurable (`Quincenal`, `Mensual`, `Anual`):** cambia la vista global al instante (`24 quincenas = 12 meses = 1 año`) manteniendo la frecuencia propia de cada partida.
- **Porcentajes de distribución:** ajusta tus metas para *gastos fijos*, *gastos variables* y *ahorro* con controles deslizantes, atajos (`50/30/20`, `60/20/20`, `70/20/10`, `40/30/30`) y un botón para balancear al **100 %**.
- **Flujo de caja y partidas:** agrega, edita en línea y elimina conceptos en cada categoría, comparando **Meta vs. Asignado vs. Disponible/Excedido**.
- **Gráficas interactivas:** gráfica de dona (distribución *Asignado* vs. *Meta %*) y barras comparativas entre *Quincenal*, *Mensual* y *Anual*.
- **Respaldo y privacidad:** exporta e importa tu presupuesto completo en formato **JSON** o restaura los datos de ejemplo desde el menú de configuración.
- **Modo claro / oscuro:** adaptable desde la barra superior.
- **Instalable como PWA:** funciona en móvil y escritorio con soporte sin conexión gracias al service worker.

---

## Pila tecnológica

- **React 19 + TypeScript + Vite 6**
- **Tailwind CSS v4 + Lucide React**
- **Recharts** (visualización de datos)
- **Zustand** con persistencia en `localStorage`
- **vite-plugin-pwa** (manifest y service worker)
- **Vitest** (pruebas unitarias)

---

## Requisitos

- **Node.js** 18 o superior (recomendado LTS)
- **npm** 9 o superior

---

## Instalación y configuración local

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/jviera/cashome.git
   cd cashome
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre la URL indicada en la terminal (por defecto `http://localhost:5173`).

---

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo con recarga en caliente. |
| `npm run dev -- --host` | Expone el servidor en tu red local para probar desde el móvil. |
| `npm run build` | Verifica tipos (`tsc -b`) y compila la versión de producción + PWA en `dist/`. |
| `npm run preview` | Sirve localmente la build de producción (`dist/`) para probar el service worker y la instalación PWA. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest. |
| `npm run test:watch` | Ejecuta Vitest en modo observación. |

---

## Cómo usar Cashome

1. **Elige tu vista y moneda:** en la barra superior selecciona **Quincenal**, **Mensual** o **Anual**, y la moneda principal (**MXN** o **USD**).
2. **Ajusta el tipo de cambio:** haz clic en el indicador `1 USD = $17.50 MXN` (o en el icono de **Configuración**) para actualizar el tipo de cambio que se usa al convertir entre ambas monedas.
3. **Configura tus porcentajes:** en *Distribución por porcentajes*, usa los controles deslizantes o elige una regla rápida (por ejemplo `50 / 30 / 20`). Si la suma es distinta a `100%`, puedes corregirla o pulsar **Ajustar al 100%**.
4. **Registra tus partidas:** en *Flujo de caja y partidas*, navega por las pestañas **Ingresos**, **Gastos fijos**, **Gastos variables** y **Ahorro**. Agrega o edita cada concepto con su monto, moneda (`MXN`/`USD`) y frecuencia (`Quincenal`/`Mensual`/`Anual`).
5. **Revisa tu saldo y gráficas:**
   - Las tarjetas superiores resumen tus ingresos, la meta y el estado (*Libre* o *Excedido*) de cada categoría.
   - La franja de **Flujo neto** te indica si aún tienes saldo sin asignar o si tus gastos y ahorro superan tus ingresos.
   - Las gráficas comparan tu distribución y proyectan el presupuesto por quincena, mes y año.
6. **Respalda tus datos:** en **Configuración** puedes **Exportar** un archivo `.json` con tu presupuesto e **Importar** un respaldo en cualquier otro dispositivo o navegador.

> **Nota sobre los datos iniciales:** la primera vez que abres la app se cargan partidas de ejemplo en las cuatro pestañas para mostrar cómo funciona el cálculo. Si modificas solo tus ingresos, recuerda editar o eliminar también los gastos y ahorros de ejemplo en sus respectivas pestañas.

---

## Instalar como PWA en el móvil

Para instalar Cashome como aplicación en tu teléfono, primero despliégala bajo **HTTPS** (por ejemplo, en Vercel, Netlify o Cloudflare Pages):

- **Android (Chrome):** abre la URL desplegada y pulsa el botón **Instalar** del banner superior o el menú `⋮` → *Instalar aplicación*.
- **iOS (Safari):** abre la URL desplegada, pulsa **Compartir** → *Agregar a pantalla de inicio*.

Una vez instalada, funciona a pantalla completa y con soporte offline.

---

## Estructura del proyecto

```text
cashome/
├── public/                 # Iconos SVG y PNG para la PWA
├── src/
│   ├── components/         # Interfaz (Header, tarjetas, sliders, flujo de caja, gráficas, modal)
│   ├── store/              # Estado global con Zustand y persistencia en localStorage
│   ├── types/              # Tipos TypeScript del dominio
│   ├── utils/              # Cálculos, conversiones, formateo y pruebas unitarias
│   ├── App.tsx             # Composición principal de la aplicación
│   ├── index.css           # Configuración de Tailwind CSS y estilos base
│   └── main.tsx            # Punto de entrada
├── index.html
├── package.json
└── vite.config.ts          # Configuración de Vite, Tailwind, Vitest y PWA
```
