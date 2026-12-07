// =========================================================================
// CONFIGURACIÓN DE CONEXIÓN CON GOOGLE APPS SCRIPT
// =========================================================================
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbytPFy__UdYBJ74iaj8Y3Lm7yqoH4zTrX6tvQGrPMnxjzu5afBRn2Hbbl7sKFHaFBqR/exec";

let totalInscritos = 0;

document.addEventListener("DOMContentLoaded", () => {
  initSnow();
  initTabs();
  initCounter();
  initPasswordGenerator();
  initForms();

  generarClaveNavidena();
});

// 1. Nieve decorativa
function initSnow() {
  const container = document.getElementById("snow-container");
  const flakes = ["❄", "❅", "❆", "•"];
  for (let i = 0; i < 24; i++) {
    const span = document.createElement("span");
    span.className = "snowflake";
    span.textContent = flakes[i % flakes.length];
    span.style.left = `${Math.random() * 100}%`;
    span.style.fontSize = `${Math.random() * 10 + 10}px`;
    span.style.animationDuration = `${Math.random() * 7 + 6}s`;
    span.style.animationDelay = `${Math.random() * 5}s`;
    container.appendChild(span);
  }
}

// 2. Navegación entre Consulta y Registro
function initTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const contents = document.querySelectorAll(".tab-content");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      contents.forEach((c) => c.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(btn.dataset.target).classList.add("active");
    });
  });
}

// 3. Contador de participantes inscritos
async function initCounter() {
  try {
    const res = await fetch(`${SCRIPT_URL}?accion=contar`);
    const data = await res.json();
    if (typeof data.total === "number") {
      actualizarContadorUI(data.total, false);
    }
  } catch (err) {
    console.warn("No se pudo obtener el conteo inicial:", err);
  }
}

function actualizarContadorUI(nuevoTotal, animar = true) {
  totalInscritos = nuevoTotal;
  const elNumero = document.getElementById("contador-inscritos");
  const elTexto = document.getElementById("contador-texto");

  elNumero.textContent = totalInscritos;
  elTexto.textContent = totalInscritos === 1 ? "taza lista" : "tazas listas";

  if (animar) {
    elNumero.classList.remove("bump");
    void elNumero.offsetWidth;
    elNumero.classList.add("bump");
    setTimeout(() => elNumero.classList.remove("bump"), 350);
  }
}

// 4. Generador de contraseñas temáticas
function generarClaveNavidena() {
  const palabras = [
    "TAZA", "CAFE", "CACAO", "RENO", "NOEL",
    "PINO", "NIEVE", "CANELA", "DUENDE", "MOCHA"
  ];
  const palabra = palabras[Math.floor(Math.random() * palabras.length)];
  const numero = Math.floor(1000 + Math.random() * 9000);
  document.getElementById("password").value = `${palabra}-${numero}`;
}

function initPasswordGenerator() {
  const btnGen = document.getElementById("btn-generar-pass");
  const btnCopy = document.getElementById("btn-copiar-pass");
  const input = document.getElementById("password");
  const feedback = document.getElementById("pass-feedback");

  btnGen.addEventListener("click", generarClaveNavidena);

  btnCopy.addEventListener("click", async () => {
    if (!input.value) return;
    await navigator.clipboard.writeText(input.value);
    const textoOriginal = feedback.textContent;
    feedback.textContent = "✅ ¡Clave copiada al portapapeles!";
    feedback.style.color = "#15803d";
    setTimeout(() => {
      feedback.textContent = textoOriginal;
      feedback.style.color = "";
    }, 2500);
  });
}

// 5. Formularios de Consulta y Registro
function initForms() {
  // --- CONSULTA POR CÓDIGO SECRETO ---
  const formConsulta = document.getElementById("form-consulta");
  const btnConsultar = document.getElementById("btn-consultar");
  const resultadoCard = document.getElementById("resultado-card");

  formConsulta.addEventListener("submit", async (e) => {
    e.preventDefault();
    const codigo = document.getElementById("consulta-pass").value.trim();
    if (!codigo) return;

    btnConsultar.disabled = true;
    btnConsultar.textContent = "⏳ Buscando en el trineo...";
    resultadoCard.classList.add("hidden");

    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ accion: "consultar", password: codigo })
      });
      const data = await res.json();

      if (!data.ok) throw new Error(data.error || "No se pudo consultar el código.");

      document.getElementById("res-dador").textContent = data.dador;
      document.getElementById("res-receptor").textContent = `🎁 ${data.receptor}`;
      resultadoCard.classList.remove("hidden");
    } catch (err) {
      alert(err.message);
    } finally {
      btnConsultar.disabled = false;
      btnConsultar.textContent = "🔍 Descubrir a quién le regalo";
    }
  });

  document.getElementById("btn-ocultar-resultado").addEventListener("click", () => {
    resultadoCard.classList.add("hidden");
    document.getElementById("consulta-pass").value = "";
  });

  // --- REGISTRO ---
  const formRegistro = document.getElementById("form-registro");
  const ticket = document.getElementById("ticket-confirmacion");
  const btnSubmit = document.getElementById("btn-submit");

  formRegistro.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      accion: "registrar",
      nombre: document.getElementById("nombre").value.trim(),
      password: document.getElementById("password").value.trim()
    };

    btnSubmit.disabled = true;
    btnSubmit.textContent = "⏳ Registrando en el intercambio...";

    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "No se pudo registrar.");

      const nuevoTotal = typeof data.total === "number" ? data.total : totalInscritos + 1;
      actualizarContadorUI(nuevoTotal, true);

      document.getElementById("ticket-nombre").textContent = payload.nombre;
      document.getElementById("ticket-pass").textContent = payload.password;
      formRegistro.classList.add("hidden");
      ticket.classList.remove("hidden");
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = "🎅 Inscribirme al intercambio";
    }
  });

  document.getElementById("btn-nuevo-registro").addEventListener("click", () => {
    formRegistro.reset();
    generarClaveNavidena();
    ticket.classList.add("hidden");
    formRegistro.classList.remove("hidden");
  });
}
