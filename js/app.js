const conceptoEl = document.getElementById("concepto");
const repuestosEl = document.getElementById("repuestos");
const manoObraEl = document.getElementById("manoObra");
const margenEl = document.getElementById("margen");
const ajusteEl = document.getElementById("ajuste");

const conceptoVistaEl = document.getElementById("conceptoVista");
const costoBaseEl = document.getElementById("costoBase");
const gananciaBaseEl = document.getElementById("gananciaBase");
const gananciaNetaEl = document.getElementById("gananciaNeta");
const totalClienteEl = document.getElementById("totalCliente");

const btnWhatsAppEl = document.getElementById("btnWhatsApp");
const btnImprimirEl = document.getElementById("btnImprimir");
const btnLimpiarEl = document.getElementById("btnLimpiar");
const estadoCopiaEl = document.getElementById("estadoCopia");

const btnAbrirLogoEl = document.getElementById("btnAbrirLogo");
const btnCerrarLogoEl = document.getElementById("btnCerrarLogo");
const logoModalEl = document.getElementById("logoModal");

const GUMROAD_URL = "https://codepaul.gumroad.com/l/kit-taller-pro";

function leerNumero(input, fallback = 0) {
  if (!input) return fallback;
  const raw = String(input.value ?? "").trim().replace(",", ".");
  if (raw === "") return fallback;
  const valor = parseFloat(raw);
  return Number.isFinite(valor) ? valor : fallback;
}

function formatoUSD(valor) {
  return `$${valor.toFixed(2)}`;
}

function calcular() {
  const concepto = conceptoEl.value.trim() || "Servicio general";
  const repuestos = Math.max(0, leerNumero(repuestosEl));
  const manoObra = Math.max(0, leerNumero(manoObraEl));
  const margenPct = Math.max(0, leerNumero(margenEl));
  const ajuste = leerNumero(ajusteEl);

  const costoBase = repuestos + manoObra;
  const gananciaBase = costoBase * (margenPct / 100);
  const totalSinAjuste = costoBase + gananciaBase;
  const total = Math.max(0, totalSinAjuste + ajuste);
  const gananciaNeta = total - costoBase;

  conceptoVistaEl.textContent = concepto;
  costoBaseEl.textContent = formatoUSD(costoBase);
  gananciaBaseEl.textContent = formatoUSD(gananciaBase);
  gananciaNetaEl.textContent = formatoUSD(gananciaNeta);
  totalClienteEl.textContent = formatoUSD(total);

  return {
    concepto,
    repuestos,
    manoObra,
    margenPct,
    ajuste,
    costoBase,
    gananciaBase,
    gananciaNeta,
    total,
  };
}

function construirTextoWhatsApp() {
  const d = calcular();
  const lineas = [
    "*Cotización de Servicio*",
    `• Trabajo: ${d.concepto}`,
    `• Repuestos / Materiales: ${formatoUSD(d.repuestos)}`,
    `• Mano de obra: ${formatoUSD(d.manoObra)}`,
  ];

  if (d.ajuste !== 0) {
    const etiquetaAjuste = d.ajuste < 0 ? "Descuento aplicado" : "Ajuste aplicado";
    lineas.push(`• ${etiquetaAjuste}: ${formatoUSD(Math.abs(d.ajuste))}`);
  }

  lineas.push(`*Total cotizado: ${formatoUSD(d.total)}*`);
  lineas.push("");
  lineas.push(`Cotizado con Cotizador Flash · Control de taller: ${GUMROAD_URL}`);

  return lineas.join("\n");
}

function actualizarEnlaceWhatsApp() {
  const texto = construirTextoWhatsApp();
  btnWhatsAppEl.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

function refrescarTodo() {
  calcular();
  actualizarEnlaceWhatsApp();
}

function limpiar() {
  conceptoEl.value = "";
  repuestosEl.value = "0.00";
  manoObraEl.value = "0.00";
  margenEl.value = "25";
  ajusteEl.value = "0.00";
  if (estadoCopiaEl) estadoCopiaEl.textContent = "";
  refrescarTodo();
}

function prepararCampoAlEnfocar(input, valoresCeroPorDefecto) {
  if (!input) return;
  input.addEventListener("focus", () => {
    const actual = String(input.value ?? "").trim();
    if (valoresCeroPorDefecto.includes(actual)) {
      input.value = "";
    }
  });
  input.addEventListener("blur", () => {
    const actual = String(input.value ?? "").trim();
    if (actual === "") {
      input.value = valoresCeroPorDefecto[0];
      refrescarTodo();
    }
  });
}

prepararCampoAlEnfocar(repuestosEl, ["0.00", "0,00", "0"]);
prepararCampoAlEnfocar(manoObraEl, ["0.00", "0,00", "0"]);
prepararCampoAlEnfocar(ajusteEl, ["0.00", "0,00", "0"]);
prepararCampoAlEnfocar(margenEl, ["25", "0"]);

function abrirLogoModal() {
  if (!logoModalEl) return;
  logoModalEl.hidden = false;
  document.body.style.overflow = "hidden";
}

function cerrarLogoModal() {
  if (!logoModalEl) return;
  logoModalEl.hidden = true;
  document.body.style.overflow = "";
}

[conceptoEl, repuestosEl, manoObraEl, margenEl, ajusteEl].forEach((el) => {
  el.addEventListener("input", () => {
    if (estadoCopiaEl) estadoCopiaEl.textContent = "";
    refrescarTodo();
  });
});

btnImprimirEl.addEventListener("click", () => window.print());
btnLimpiarEl.addEventListener("click", limpiar);

if (btnAbrirLogoEl) {
  btnAbrirLogoEl.addEventListener("click", abrirLogoModal);
}

if (btnCerrarLogoEl) {
  btnCerrarLogoEl.addEventListener("click", cerrarLogoModal);
}

if (logoModalEl) {
  logoModalEl.addEventListener("click", (event) => {
    if (event.target === logoModalEl) {
      cerrarLogoModal();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && logoModalEl && !logoModalEl.hidden) {
    cerrarLogoModal();
  }
});

refrescarTodo();
