# ⛽ SimuFuel — Simulador de Abastecimiento de Carburantes

**Materia:** Programación Web I  
**Universidad:** UMSA — Facultad de Ciencias Puras y Naturales  
**Escenario:** A — Simulador de abastecimiento de carburantes  
**Estudiante:** [Tu nombre aquí]

---

## 📋 Descripción del proyecto

SimuFuel es una página web interactiva que simula el comportamiento de las reservas de carburante en una estación de servicio, considerando el consumo diario, el reabastecimiento y un nivel crítico de alerta.

El objetivo es representar un problema real del contexto boliviano actual (escasez de carburantes, bloqueos, problemas de abastecimiento) mediante un modelo matemático sencillo aplicado con JavaScript y manipulación del DOM.

---

## 🧮 Modelo matemático utilizado

```
Reserva(día) = Reserva(día-1) + Reabastecimiento - Consumo
```

La simulación itera este cálculo día a día hasta que la reserva alcanza el nivel crítico o se agota.

---

## 🗂️ Estructura del proyecto

```
proyecto-web-crisis/
│
├── index.html          ← Estructura semántica HTML5
│
├── css/
│   └── estilos.css     ← Estilos CSS externos con diseño responsivo
│
├── js/
│   └── script.js       ← Lógica JavaScript y manipulación del DOM
│
├── img/                ← Carpeta para imágenes
│
└── README.md           ← Este archivo
```

---

## ⚙️ Tecnologías utilizadas

- **HTML5** con etiquetas semánticas (`header`, `nav`, `main`, `section`, `article`, `footer`)
- **CSS3** externo con diseño responsivo (media queries), variables CSS, animaciones
- **JavaScript** externo con manipulación del DOM
- **Git y GitHub** para control de versiones
- **GitHub Pages** para publicación web

---

## 📊 Casos de estudio incluidos

### Caso 1 — Reserva estándar en crisis (datos del documento)
| Dato | Valor |
|------|-------|
| Reserva inicial | 10,000 L |
| Consumo diario | 1,200 L |
| Reabastecimiento | 300 L/día |
| Nivel crítico | 2,000 L |

**Resultado esperado:** La reserva llega al nivel crítico en aproximadamente 8-9 días.

### Caso 2 — Bloqueo total de abastecimiento
| Dato | Valor |
|------|-------|
| Reserva inicial | 5,000 L |
| Consumo diario | 800 L |
| Reabastecimiento | 0 L/día |
| Nivel crítico | 1,000 L |

**Resultado esperado:** Sin reabastecimiento, la reserva dura 5 días.

### Caso 3 — Reabastecimiento casi equilibrado
| Dato | Valor |
|------|-------|
| Reserva inicial | 8,000 L |
| Consumo diario | 1,000 L |
| Reabastecimiento | 950 L/día |
| Nivel crítico | 1,500 L |

**Resultado esperado:** El sistema se mantiene pero lentamente baja al nivel crítico.

---

## ✅ Funcionalidades implementadas

- [x] Estructura HTML5 semántica
- [x] CSS externo con paleta de colores industrial
- [x] Diseño responsivo con media queries (computadora, tablet, celular)
- [x] Captura de datos con `document.getElementById()`
- [x] Validación de campos vacíos y valores negativos
- [x] Cálculo de proyección día a día con modelo matemático
- [x] Tabla dinámica con resultados y colores por estado
- [x] Barra de progreso visual animada
- [x] Tarjetas de métricas clave
- [x] Comparación entre consumo normal y consumo alto
- [x] Mensajes de alerta según estado (normal, precaución, crítico, agotado)
- [x] Casos de estudio con carga automática de datos
- [x] Botón para limpiar formulario
- [x] Menú hamburguesa para móvil
- [x] Código ordenado y comentado en español

---

## 🚀 Cómo usar

1. Abrir `index.html` en el navegador
2. Ir a la sección **Simulador**
3. Ingresar los datos (reserva inicial, consumo, reabastecimiento, nivel crítico)
4. Presionar **▶ Calcular simulación**
5. Ver los resultados en la sección de proyección

O hacer clic en cualquier **Caso de Estudio** para cargar datos predefinidos automáticamente.

---

## 🔗 Enlaces

- **Página publicada:** [Tu enlace de GitHub Pages aquí]
- **Repositorio Git:** [Tu enlace de GitHub aquí]

---

*Proyecto educativo — Programación Web I — UMSA 2025*
