const cameraInput = document.getElementById("cameraInput");
const fileInput = document.getElementById("fileInput");
const previewWrap = document.getElementById("previewWrap");
const previewImg = document.getElementById("previewImg");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const statusMsg = document.getElementById("statusMsg");

const resultsSection = document.getElementById("resultsSection");
const invalidBanner = document.getElementById("invalidBanner");
const summaryCard = document.getElementById("summaryCard");
const summaryText = document.getElementById("summaryText");
const globalFallRiskBadge = document.getElementById("globalFallRiskBadge");
const globalFallRiskJustification = document.getElementById("globalFallRiskJustification");
const indicationsList = document.getElementById("indicationsList");

let selectedFile = null;

function badgeClass(level) {
  const normalized = (level || "ninguno").toLowerCase();
  if (["alto", "moderado", "bajo", "ninguno", "leve"].includes(normalized)) {
    return `badge badge-${normalized}`;
  }
  return "badge badge-ninguno";
}

function onFileSelected(file) {
  if (!file) return;
  selectedFile = file;
  const url = URL.createObjectURL(file);
  previewImg.src = url;
  previewWrap.hidden = false;
  resultsSection.hidden = true;
  statusMsg.textContent = "";
  statusMsg.classList.remove("error");
}

cameraInput.addEventListener("change", (e) => onFileSelected(e.target.files[0]));
fileInput.addEventListener("change", (e) => onFileSelected(e.target.files[0]));

clearBtn.addEventListener("click", () => {
  selectedFile = null;
  previewImg.src = "";
  previewWrap.hidden = true;
  resultsSection.hidden = true;
  cameraInput.value = "";
  fileInput.value = "";
  statusMsg.textContent = "";
});

analyzeBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  analyzeBtn.disabled = true;
  clearBtn.disabled = true;
  statusMsg.classList.remove("error");
  statusMsg.innerHTML = '<span class="spinner"></span>Analizando indicaciones, esto puede tardar unos segundos...';
  resultsSection.hidden = true;

  try {
    const formData = new FormData();
    formData.append("image", selectedFile);

    const response = await fetch("/api/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Error desconocido al analizar la imagen.");
    }

    renderResults(data);
    statusMsg.textContent = "Analisis completado.";
  } catch (err) {
    statusMsg.textContent = err.message;
    statusMsg.classList.add("error");
  } finally {
    analyzeBtn.disabled = false;
    clearBtn.disabled = false;
  }
});

function renderResults(data) {
  resultsSection.hidden = false;
  indicationsList.innerHTML = "";

  if (!data.es_imagen_valida) {
    invalidBanner.hidden = false;
    invalidBanner.textContent =
      data.motivo_no_valida ||
      "La imagen no parece contener indicaciones medicas legibles. Intenta con una foto mas clara.";
    summaryCard.hidden = true;
    return;
  }

  invalidBanner.hidden = true;

  summaryCard.hidden = false;
  summaryText.textContent = data.resumen_general || "";
  globalFallRiskBadge.textContent = data.riesgo_caidas_global || "ninguno";
  globalFallRiskBadge.className = badgeClass(data.riesgo_caidas_global);
  globalFallRiskJustification.textContent = data.riesgo_caidas_global_justificacion || "";

  const indicaciones = data.indicaciones || [];
  if (indicaciones.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No se identificaron indicaciones individuales en la imagen.";
    indicationsList.appendChild(empty);
    return;
  }

  indicaciones.forEach((ind) => {
    indicationsList.appendChild(buildIndicationCard(ind));
  });
}

function buildIndicationCard(ind) {
  const card = document.createElement("article");
  card.className = "indication-card";

  const meta = [ind.dosis, ind.via, ind.frecuencia].filter(Boolean).join(" · ");

  const autonomyLevel = ind.efecto_autonomia?.nivel_impacto || "ninguno";
  const fallLevel = ind.riesgo_caidas?.nivel || "ninguno";

  card.innerHTML = `
    <div class="indication-header">
      <div>
        <h3>${escapeHtml(ind.medicamento_o_indicacion || ind.texto_original || "Indicacion")}</h3>
        ${meta ? `<p class="indication-meta">${escapeHtml(meta)}</p>` : ""}
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <span class="${badgeClass(autonomyLevel)}" title="Impacto en autonomia">Autonomia: ${escapeHtml(autonomyLevel)}</span>
        <span class="${badgeClass(fallLevel)}" title="Riesgo de caidas">Caidas: ${escapeHtml(fallLevel)}</span>
      </div>
    </div>

    <p class="indication-desc">${escapeHtml(ind.descripcion || "")}</p>

    <div class="block-title">Efecto sobre la autonomia</div>
    <p>${escapeHtml(ind.efecto_autonomia?.detalle || "")}</p>

    <div class="block-title">Riesgo de caidas</div>
    <p>${escapeHtml(ind.riesgo_caidas?.justificacion || "")}</p>

    ${
      (ind.necesidades_henderson_afectadas || []).length
        ? `<div class="block-title">Necesidades de Virginia Henderson afectadas</div>
           <ul class="needs-list">${ind.necesidades_henderson_afectadas
             .map(
               (n) => `
             <li class="need-item">
               <strong>${n.necesidad_numero}. ${escapeHtml(n.necesidad_nombre)}</strong>
               <p>${escapeHtml(n.efecto)}</p>
               <p><span class="monitor-label">Monitoreo/solucion:</span> ${escapeHtml(n.monitoreo_o_solucion)}</p>
             </li>`,
             )
             .join("")}</ul>`
        : `<p class="muted">No se identificaron necesidades de Henderson afectadas de forma relevante.</p>`
    }
  `;

  return card;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
