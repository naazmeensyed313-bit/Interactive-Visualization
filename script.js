const censusData = [
  {
    region: "Northern Plains",
    color: "#2563a8",
    years: {
      2000: { population: 68, growth: 1.8, density: 410, literacy: 76, urban: 43, rural: 57, medianAge: 27, age: [31, 61, 8] },
      2010: { population: 82, growth: 2.0, density: 492, literacy: 81, urban: 48, rural: 52, medianAge: 29, age: [28, 62, 10] },
      2020: { population: 97, growth: 1.6, density: 582, literacy: 86, urban: 55, rural: 45, medianAge: 32, age: [25, 63, 12] },
      2030: { population: 109, growth: 1.2, density: 654, literacy: 90, urban: 61, rural: 39, medianAge: 35, age: [22, 63, 15] }
    }
  },
  {
    region: "Coastal Belt",
    color: "#16817a",
    years: {
      2000: { population: 54, growth: 2.4, density: 530, literacy: 79, urban: 58, rural: 42, medianAge: 26, age: [30, 62, 8] },
      2010: { population: 67, growth: 2.2, density: 658, literacy: 84, urban: 64, rural: 36, medianAge: 29, age: [27, 63, 10] },
      2020: { population: 79, growth: 1.7, density: 775, literacy: 89, urban: 70, rural: 30, medianAge: 33, age: [23, 64, 13] },
      2030: { population: 89, growth: 1.2, density: 873, literacy: 92, urban: 74, rural: 26, medianAge: 36, age: [20, 64, 16] }
    }
  },
  {
    region: "Central Highlands",
    color: "#b7791f",
    years: {
      2000: { population: 39, growth: 1.3, density: 178, literacy: 67, urban: 32, rural: 68, medianAge: 24, age: [36, 58, 6] },
      2010: { population: 45, growth: 1.4, density: 206, literacy: 72, urban: 37, rural: 63, medianAge: 26, age: [33, 59, 8] },
      2020: { population: 51, growth: 1.1, density: 233, literacy: 78, urban: 42, rural: 58, medianAge: 29, age: [29, 61, 10] },
      2030: { population: 56, growth: 0.9, density: 256, literacy: 83, urban: 48, rural: 52, medianAge: 32, age: [25, 62, 13] }
    }
  },
  {
    region: "Eastern Delta",
    color: "#b3455a",
    years: {
      2000: { population: 72, growth: 1.9, density: 720, literacy: 70, urban: 39, rural: 61, medianAge: 25, age: [34, 59, 7] },
      2010: { population: 86, growth: 1.8, density: 860, literacy: 76, urban: 45, rural: 55, medianAge: 28, age: [31, 60, 9] },
      2020: { population: 99, growth: 1.4, density: 990, literacy: 82, urban: 51, rural: 49, medianAge: 31, age: [27, 62, 11] },
      2030: { population: 109, growth: 1.0, density: 1090, literacy: 87, urban: 57, rural: 43, medianAge: 34, age: [23, 63, 14] }
    }
  },
  {
    region: "Western Desert",
    color: "#8c5a2b",
    years: {
      2000: { population: 24, growth: 2.1, density: 72, literacy: 64, urban: 49, rural: 51, medianAge: 23, age: [38, 56, 6] },
      2010: { population: 30, growth: 2.3, density: 90, literacy: 70, urban: 55, rural: 45, medianAge: 25, age: [35, 58, 7] },
      2020: { population: 37, growth: 2.0, density: 111, literacy: 77, urban: 62, rural: 38, medianAge: 28, age: [31, 60, 9] },
      2030: { population: 44, growth: 1.6, density: 132, literacy: 82, urban: 67, rural: 33, medianAge: 31, age: [27, 62, 11] }
    }
  },
  {
    region: "Southern Peninsula",
    color: "#2f855a",
    years: {
      2000: { population: 61, growth: 1.5, density: 385, literacy: 82, urban: 52, rural: 48, medianAge: 28, age: [28, 63, 9] },
      2010: { population: 70, growth: 1.4, density: 442, literacy: 87, urban: 59, rural: 41, medianAge: 31, age: [25, 64, 11] },
      2020: { population: 78, growth: 1.0, density: 493, literacy: 91, urban: 66, rural: 34, medianAge: 35, age: [21, 64, 15] },
      2030: { population: 84, growth: 0.7, density: 531, literacy: 94, urban: 71, rural: 29, medianAge: 39, age: [18, 63, 19] }
    }
  }
];

const state = {
  year: 2000,
  region: "all",
  metric: "population",
  minimumPopulation: 0
};

const metricLabels = {
  population: "Population (millions)",
  growth: "Growth rate (%)",
  density: "Density (people / sq km)",
  literacy: "Literacy (%)"
};

const regionFilter = document.querySelector("#regionFilter");
const metricFilter = document.querySelector("#metricFilter");
const populationRange = document.querySelector("#populationRange");
const populationValue = document.querySelector("#populationValue");
const regionCards = document.querySelector("#regionCards");
const barCanvas = document.querySelector("#barChart");
const ageCanvas = document.querySelector("#ageChart");
const settlementCanvas = document.querySelector("#settlementChart");

function formatMillions(value) {
  return `${value.toLocaleString()}M`;
}

function currentRows() {
  return censusData
    .map((entry) => ({
      ...entry,
      stats: entry.years[state.year]
    }))
    .filter((entry) => state.region === "all" || entry.region === state.region)
    .filter((entry) => entry.stats.population >= state.minimumPopulation);
}

function allRowsForYear() {
  return censusData.map((entry) => ({
    ...entry,
    stats: entry.years[state.year]
  }));
}

function aggregate(rows) {
  const totalPopulation = rows.reduce((sum, row) => sum + row.stats.population, 0);
  if (!rows.length || !totalPopulation) {
    return {
      totalPopulation: 0,
      averageGrowth: 0,
      urbanShare: 0,
      ruralShare: 0,
      medianAge: 0,
      age: [0, 0, 0]
    };
  }

  const weighted = (key) => rows.reduce((sum, row) => sum + row.stats[key] * row.stats.population, 0) / totalPopulation;
  const age = [0, 1, 2].map((index) =>
    rows.reduce((sum, row) => sum + row.stats.age[index] * row.stats.population, 0) / totalPopulation
  );

  return {
    totalPopulation,
    averageGrowth: rows.reduce((sum, row) => sum + row.stats.growth, 0) / rows.length,
    urbanShare: weighted("urban"),
    ruralShare: weighted("rural"),
    medianAge: weighted("medianAge"),
    age
  };
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const size = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + size, y);
  ctx.arcTo(x + width, y, x + width, y + height, size);
  ctx.arcTo(x + width, y + height, x, y + height, size);
  ctx.arcTo(x, y + height, x, y, size);
  ctx.arcTo(x, y, x + width, y, size);
  ctx.closePath();
}

function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function drawBarChart(rows) {
  const { ctx, width, height } = setupCanvas(barCanvas);
  const sorted = [...rows].sort((a, b) => b.stats[state.metric] - a.stats[state.metric]);
  const padding = { top: 18, right: 28, bottom: 54, left: 112 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...sorted.map((row) => row.stats[state.metric]), 1);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#f7fafc";
  drawRoundedRect(ctx, padding.left, padding.top, chartWidth, chartHeight, 8);
  ctx.fill();

  if (!sorted.length) {
    ctx.fillStyle = "#5f6f7c";
    ctx.font = "700 16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("No regions match these filters", width / 2, height / 2);
    return;
  }

  const gap = 10;
  const barHeight = Math.max(20, (chartHeight - gap * (sorted.length - 1)) / sorted.length);
  ctx.font = "700 13px Arial";
  ctx.textBaseline = "middle";

  sorted.forEach((row, index) => {
    const value = row.stats[state.metric];
    const y = padding.top + index * (barHeight + gap);
    const barWidth = Math.max(6, (value / maxValue) * chartWidth);

    ctx.fillStyle = "#1f2933";
    ctx.textAlign = "right";
    ctx.fillText(row.region, padding.left - 12, y + barHeight / 2);

    ctx.fillStyle = row.color;
    drawRoundedRect(ctx, padding.left, y, barWidth, barHeight, 6);
    ctx.fill();

    ctx.fillStyle = "#1f2933";
    ctx.textAlign = "left";
    const suffix = state.metric === "population" ? "M" : state.metric === "growth" || state.metric === "literacy" ? "%" : "";
    ctx.fillText(`${value}${suffix}`, padding.left + barWidth + 8, y + barHeight / 2);
  });

  ctx.fillStyle = "#5f6f7c";
  ctx.font = "12px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(metricLabels[state.metric], padding.left + chartWidth / 2, height - 16);
}

function drawDonut(canvas, values, labels, colors) {
  const { ctx, width, height } = setupCanvas(canvas);
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const radius = Math.min(width, height) * 0.27;
  const centerX = width * 0.42;
  const centerY = height * 0.46;
  let start = -Math.PI / 2;

  ctx.clearRect(0, 0, width, height);

  values.forEach((value, index) => {
    const angle = (value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = colors[index];
    ctx.fill();
    start += angle;
  });

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.fillStyle = "#1f2933";
  ctx.font = "700 18px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${Math.round(values[1])}%`, centerX, centerY - 4);
  ctx.fillStyle = "#5f6f7c";
  ctx.font = "12px Arial";
  ctx.fillText(labels[1], centerX, centerY + 16);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  labels.forEach((label, index) => {
    const y = height * 0.26 + index * 34;
    ctx.fillStyle = colors[index];
    drawRoundedRect(ctx, width * 0.73, y - 8, 16, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#1f2933";
    ctx.font = "700 13px Arial";
    ctx.fillText(`${label} ${Math.round(values[index])}%`, width * 0.73 + 26, y);
  });
}

function updateStats(rows) {
  const totals = aggregate(rows);
  document.querySelector("#totalPopulation").textContent = formatMillions(Math.round(totals.totalPopulation));
  document.querySelector("#averageGrowth").textContent = `${totals.averageGrowth.toFixed(1)}%`;
  document.querySelector("#urbanShare").textContent = `${Math.round(totals.urbanShare)}%`;
  document.querySelector("#medianAge").textContent = Math.round(totals.medianAge);
  return totals;
}

function renderCards(rows) {
  const activeRows = rows.length ? rows : allRowsForYear();
  regionCards.innerHTML = "";

  activeRows.forEach((row) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `region-card${state.region === row.region ? " active" : ""}`;
    card.style.borderLeftColor = row.color;
    card.dataset.region = row.region;
    card.innerHTML = `
      <h3>${row.region}</h3>
      <dl>
        <dt>Population</dt><dd>${formatMillions(row.stats.population)}</dd>
        <dt>Growth</dt><dd>${row.stats.growth}%</dd>
        <dt>Density</dt><dd>${row.stats.density}</dd>
        <dt>Literacy</dt><dd>${row.stats.literacy}%</dd>
      </dl>
    `;
    card.addEventListener("click", () => {
      state.region = state.region === row.region ? "all" : row.region;
      regionFilter.value = state.region;
      render();
    });
    regionCards.appendChild(card);
  });
}

function render() {
  const rows = currentRows();
  const totals = updateStats(rows);
  document.querySelector("#barContext").textContent = `${metricLabels[state.metric]} for ${state.year}`;
  populationValue.textContent = formatMillions(Number(populationRange.value));

  drawBarChart(rows);
  drawDonut(ageCanvas, totals.age, ["0-14", "15-64", "65+"], ["#b3455a", "#2563a8", "#b7791f"]);
  drawDonut(settlementCanvas, [totals.urbanShare, totals.ruralShare], ["Urban", "Rural"], ["#16817a", "#8c5a2b"]);
  renderCards(rows);
}

function populateFilters() {
  censusData.forEach((entry) => {
    const option = document.createElement("option");
    option.value = entry.region;
    option.textContent = entry.region;
    regionFilter.appendChild(option);
  });
}

document.querySelectorAll(".year-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".year-button.active").classList.remove("active");
    button.classList.add("active");
    state.year = Number(button.dataset.year);
    render();
  });
});

regionFilter.addEventListener("change", (event) => {
  state.region = event.target.value;
  render();
});

metricFilter.addEventListener("change", (event) => {
  state.metric = event.target.value;
  render();
});

populationRange.addEventListener("input", (event) => {
  state.minimumPopulation = Number(event.target.value);
  render();
});

window.addEventListener("resize", render);

populateFilters();
render();
