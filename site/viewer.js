const categories = ["observed", "estimated", "projected", "demo"];
const indicators = {
  mean_temperature_c: { text: "temperature", unit: "°C", aggregate: "mean" },
  total_precipitation_mm: { text: "precipitation", unit: "mm", aggregate: "total" },
};

const messages = {
  es: {
    title: "Visor climático", filters: "Filtros", scale: "Escala", territory: "Territorio",
    category: "Tipo de datos", indicator: "Indicador", from: "Desde", to: "Hasta",
    export: "Descargar CSV", minimum: "Mínimo mensual", maximum: "Máximo mensual",
    metadata: "Procedencia", source: "Fuente", reference: "Periodo de referencia",
    method: "Método", confidence: "Confianza", monthly: "Registros mensuales", month: "Mes",
    temperature: "Temperatura media (°C)", precipitation: "Precipitación acumulada (mm)",
    observed: "Observado", estimated: "Estimado", projected: "Proyectado", demo: "Demostración",
    mean: "Media de los registros", total: "Suma de los registros",
    missing: "No informada", loading: "Cargando series…",
    loadError: "No se pudo cargar el catálogo de series.",
    empty: "No hay registros disponibles para este territorio y tipo de datos.",
    demoNotice: "Datos sintéticos de demostración. Selecciona un tipo de datos para comprobar su disponibilidad.",
    monthCount: n => n === 1 ? "1 mes con datos" : n + " meses con datos",
  },
  en: {
    title: "Climate viewer", filters: "Filters", scale: "Scale", territory: "Territory",
    category: "Data type", indicator: "Indicator", from: "From", to: "To",
    export: "Download CSV", minimum: "Monthly minimum", maximum: "Monthly maximum",
    metadata: "Provenance", source: "Source", reference: "Reference period",
    method: "Method", confidence: "Confidence", monthly: "Monthly records", month: "Month",
    temperature: "Mean temperature (°C)", precipitation: "Total precipitation (mm)",
    observed: "Observed", estimated: "Estimated", projected: "Projected", demo: "Demo",
    mean: "Mean of records", total: "Sum of records",
    missing: "Not reported", loading: "Loading series…",
    loadError: "The series catalog could not be loaded.",
    empty: "No records are available for this territory and data type.",
    demoNotice: "Synthetic demo data. Select a data type to check availability.",
    monthCount: n => n === 1 ? "1 month with data" : n + " months with data",
  },
};

const byId = id => document.getElementById(id);
const controls = Object.fromEntries(
  ["scale", "territory", "category", "indicator", "from", "to"].map(id => [id, byId(id)])
);
const forecastOrder = ["demo", ...categories.filter(category => category !== "demo")];
let language = "es";
let catalog;
let loadState = "loading";
let selected = {
  scale: "", territory: "", category: "demo",
  indicator: "mean_temperature_c", from: "", to: "",
};
let visibleRows = [];
let activeSeries;

const t = key => messages[language][key];
const local = value => typeof value === "object" && value !== null ? value[language] : value;
const number = value => new Intl.NumberFormat(language, {
  minimumFractionDigits: 1, maximumFractionDigits: 1,
}).format(value);
const period = (first, last) => first === last ? first : first + " – " + last;

function setOptions(control, options, value) {
  control.replaceChildren(...options.map(([key, label]) => new Option(label, key)));
  if (options.some(([key]) => key === value)) control.value = value;
  control.disabled = options.length === 0;
  return control.value;
}

function setStatus(key) {
  const status = byId("status");
  status.textContent = key ? t(key) : "";
  status.hidden = !key;
}

function render() {
  document.documentElement.lang = language;
  document.title = t("title") + " | DeltaX Climate";
  const other = language === "es" ? ["en", "English"] : ["es", "Español"];
  byId("language").lang = other[0];
  byId("language").textContent = other[1];
  byId("filters").setAttribute("aria-label", t("filters"));
  for (const element of document.querySelectorAll("[data-text]")) {
    element.textContent = t(element.dataset.text);
  }
  if (!catalog) {
    setStatus(loadState);
    return;
  }

  const scaleKey = territory => territory.scale.en;
  const scales = new Map(catalog.territories.map(territory => [
    scaleKey(territory), local(territory.scale),
  ]));
  selected.scale = setOptions(controls.scale, [...scales], selected.scale);
  const territories = catalog.territories.filter(territory => scaleKey(territory) === selected.scale);
  selected.territory = setOptions(
    controls.territory, territories.map(territory => [territory.id, local(territory.name)]),
    selected.territory
  );
  const territory = territories.find(item => item.id === selected.territory);
  setOptions(controls.category, forecastOrder.map(key => [key, t(key)]), selected.category);
  setOptions(controls.indicator, Object.entries(indicators).map(
    ([key, value]) => [key, t(value.text)]
  ), selected.indicator);

  activeSeries = catalog.series.find(
    series => series.territory_id === territory?.id && series.category === selected.category
  );
  const rows = [...(activeSeries?.rows ?? [])].sort((a, b) => a.month.localeCompare(b.month));
  const monthOptions = rows.map(({ month }) => [month, month]);
  selected.from = setOptions(controls.from, monthOptions, selected.from);
  const endOptions = monthOptions.filter(([month]) => month >= selected.from);
  const validEnd = endOptions.some(([month]) => month === selected.to);
  selected.to = setOptions(controls.to, endOptions, validEnd ? selected.to : endOptions.at(-1)?.[0]);
  visibleRows = rows.filter(({ month }) => month >= selected.from && month <= selected.to);

  byId("filters").hidden = false;
  byId("results").hidden = visibleRows.length === 0;
  if (!visibleRows.length) {
    setStatus("empty");
    return;
  }
  setStatus(selected.category === "demo" ? "demoNotice" : "");
  renderResults(territory, rows);
}

function renderResults(territory, allRows) {
  const indicator = indicators[selected.indicator];
  const values = visibleRows.map(row => row[selected.indicator]);
  const total = values.reduce((sum, value) => sum + value, 0);
  const display = value => number(value) + " " + indicator.unit;
  byId("scope").textContent = [local(territory.name), local(territory.scale), t(selected.category)].join(" · ");
  byId("trend-title").textContent = t(indicator.text);
  byId("period").textContent = period(selected.from, selected.to) + " · " + t("monthCount")(values.length);
  byId("aggregate-label").textContent = t(indicator.aggregate);
  byId("aggregate-value").textContent = display(indicator.aggregate === "mean" ? total / values.length : total);
  byId("minimum").textContent = display(Math.min(...values));
  byId("maximum").textContent = display(Math.max(...values));

  const source = byId("source");
  source.textContent = local(activeSeries.source);
  if (activeSeries.source_url) {
    const link = document.createElement("a");
    link.href = activeSeries.source_url;
    link.textContent = source.textContent;
    source.replaceChildren(link);
  }
  byId("reference").textContent = period(allRows[0].month, allRows.at(-1).month);
  byId("method").textContent = local(activeSeries.method);
  byId("confidence").textContent = local(activeSeries.confidence) ?? t("missing");
  byId("monthly-rows").replaceChildren(...visibleRows.map(row => {
    const line = document.createElement("tr");
    for (const value of [row.month, number(row.mean_temperature_c), number(row.total_precipitation_mm)]) {
      const cell = line.insertCell();
      cell.textContent = value;
    }
    return line;
  }));
  renderChart();
}

function svgElement(name, attributes, content) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (content !== undefined) element.textContent = content;
  return element;
}

function monthIndex(month) {
  const [year, index] = month.split("-").map(Number);
  return year * 12 + index;
}

function renderChart() {
  if (!visibleRows.length) return;
  const container = byId("chart");
  const width = container.clientWidth;
  if (!width) return;
  const height = 228;
  const left = 41;
  const right = width - 20;
  const top = 14;
  const bottom = height - 29;
  const values = visibleRows.map(row => row[selected.indicator]);
  const high = Math.max(...values, 0);
  const low = Math.min(...values, 0);
  const max = high === low ? low + 1 : high;
  const y = value => bottom - (value - low) / (max - low) * (bottom - top);
  const first = monthIndex(visibleRows[0].month);
  const span = monthIndex(visibleRows.at(-1).month) - first;
  const x = month => span ? left + (monthIndex(month) - first) / span * (right - left) : (left + right) / 2;
  const svg = svgElement("svg", {
    viewBox: "0 0 " + width + " " + height, role: "img",
    "aria-label": t(indicators[selected.indicator].text) + " · " + period(selected.from, selected.to),
  });

  for (let tick = 0; tick <= 4; tick++) {
    const value = low + (max - low) * tick / 4;
    svg.append(svgElement("line", {
      x1: left, x2: right, y1: y(value), y2: y(value), class: "chart-grid",
    }));
    svg.append(svgElement("text", {
      x: left - 6, y: y(value) + 4, "text-anchor": "end", class: "chart-label",
    }, number(value)));
  }

  const points = visibleRows.map(({ month }, index) => [x(month), y(values[index])]);
  const path = points.map(([px, py], index) => {
    const previous = visibleRows[index - 1]?.month;
    const consecutive = previous && monthIndex(visibleRows[index].month) - monthIndex(previous) === 1;
    return (consecutive ? "L" : "M") + px + "," + py;
  }).join(" ");
  svg.append(svgElement("path", { d: path, class: "chart-line" }));

  const tickStep = Math.max(1, Math.ceil((visibleRows.length - 1) / Math.max(1, Math.floor((right - left) / 80))));
  visibleRows.forEach(({ month }, index) => {
    const [px, py] = points[index];
    const point = svgElement("circle", { cx: px, cy: py, r: 3, class: "chart-point" });
    point.append(svgElement("title", {}, month + " · " + number(values[index]) + " " + indicators[selected.indicator].unit));
    svg.append(point);
    const last = index === visibleRows.length - 1;
    const lastRegular = Math.floor((visibleRows.length - 2) / tickStep) * tickStep;
    const tooClose = lastRegular > 0 && points.at(-1)[0] - points[lastRegular][0] < 62 && index === lastRegular;
    if (last || (index % tickStep === 0 && !tooClose)) {
      svg.append(svgElement("text", {
        x: px, y: height - 8, "text-anchor": last && index > 0 ? "end" : index === 0 && !last ? "start" : "middle",
        class: "chart-label",
      }, month));
    }
  });
  container.replaceChildren(svg);
}

function exportCsv() {
  const headers = [
    "territory_id", "category", "month", "mean_temperature_c", "total_precipitation_mm",
    "source", "source_url", "method", "confidence",
  ];
  const records = visibleRows.map(row => [
    activeSeries.territory_id, activeSeries.category, row.month,
    row.mean_temperature_c, row.total_precipitation_mm, local(activeSeries.source),
    activeSeries.source_url, local(activeSeries.method), local(activeSeries.confidence),
  ]);
  const csv = [headers, ...records].map(row => row.map(
    value => '"' + String(value ?? "").replaceAll('"', '""') + '"'
  ).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv + "\r\n"], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "deltax-" + selected.territory + "-" + selected.category + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

byId("export").addEventListener("click", exportCsv);
byId("language").addEventListener("click", () => {
  language = language === "es" ? "en" : "es";
  render();
});
for (const [key, control] of Object.entries(controls)) {
  control.addEventListener("change", () => {
    selected[key] = control.value;
    if (key === "scale" || key === "territory" || key === "category") {
      selected.from = "";
      selected.to = "";
    }
    render();
  });
}
new ResizeObserver(renderChart).observe(byId("chart"));

render();
try {
  const response = await fetch("./data.json");
  if (!response.ok) throw new Error("HTTP " + response.status);
  const data = await response.json();
  if (!Array.isArray(data.territories) || !Array.isArray(data.series)) throw new Error("Invalid catalog");
  catalog = data;
  render();
} catch (error) {
  console.error(error);
  setStatus("loadError");
}
