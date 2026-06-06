// =========================
// SOCKET.IO (must be on top)
// =========================
const socket = io("http://localhost:5000", {
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: 10,
});

socket.on("connect", () => {
  console.log("🟢 Connected to Socket.io server");
});

socket.on("disconnect", () => {
  console.log("🔴 Disconnected from socket server");
});

// =========================
// API BASE
// =========================
const API_BASE = "http://localhost:5000/api";

let map;
let allAlerts = [];
let displayedAlerts = [];
let markers = [];
let currentWeatherLayer = null;
let weatherMarkersVisible = true;

// =========================
// LOGOUT
// =========================
function logout() {
  localStorage.removeItem("token");
  alert("Logged out!");
  window.location.href = "index.html";
}

// =========================
// INIT MAP
// =========================
function initMap() {
  map = L.map("map").setView([20.5937, 78.9629], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap"
  }).addTo(map);

  loadAlerts();
  setInterval(loadAlerts, 30000);

  startWeatherMarkersAutoUpdate();

  // Refresh weather overlays
  setInterval(() => {
    if (currentWeatherLayer && currentWeatherLayer._url) {
      const type = currentWeatherLayer._url.match(/map\/(.*?)\//)[1];
      toggleWeather(type);
    }
  }, 600000);

  // Weather popup on click
  map.on("click", async (e) => {
    const { lat, lng } = e.latlng;

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${WEATHER_API_KEY}&units=metric`
      );

      const w = await res.json();
      if (!w.main) return;

      L.popup()
        .setLatLng([lat, lng])
        .setContent(`
          <h3>${w.name || "Unknown"}</h3>
          <p>🌡 Temp: ${w.main.temp} °C</p>
          <p>🌧 Weather: ${w.weather[0].description}</p>
          <p>💨 Wind: ${w.wind.speed} m/s</p>
        `)
        .openOn(map);
    } catch (err) {
      console.error(err);
    }
  });

  // =========================
  // LISTEN FOR LIVE ALERTS
  // =========================
  socket.on("new-alert", (alert) => {
    console.log("📡 LIVE ALERT RECEIVED:", alert);

    // Avoid duplicate alerts
    if (!allAlerts.some((a) => a._id === alert._id)) {
      allAlerts.unshift(alert);
      displayedAlerts = [...allAlerts];
    }

    renderMap(displayedAlerts);
    renderList(displayedAlerts);
  });
}

window.onload = initMap;

// =========================
// WEATHER OVERLAY
// =========================
const WEATHER_API_KEY = "//insert_your_openweathermap_api_key_here//";

function toggleWeather(type) {
  if (currentWeatherLayer) map.removeLayer(currentWeatherLayer);

  const url = `https://tile.openweathermap.org/map/${type}/{z}/{x}/{y}.png?appid=${WEATHER_API_KEY}`;

  currentWeatherLayer = L.tileLayer(url, {
    opacity: 0.6,
    attribution: "© OpenWeatherMap",
  }).addTo(map);
}

function clearWeather() {
  if (currentWeatherLayer) {
    map.removeLayer(currentWeatherLayer);
    currentWeatherLayer = null;
  }
}

// =========================
// LIVE WEATHER MARKERS
// =========================
const SAMPLE_POINTS = [
  { name: "Delhi", lat: 28.6139, lng: 77.2090 },
  { name: "Mumbai", lat: 19.0760, lng: 72.8777 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Assam", lat: 26.1445, lng: 91.7362 },
];

const GRID_POINTS = [];

for (let lat = 7; lat <= 35; lat += 2) {
  for (let lng = 68; lng <= 97; lng += 2) {
    GRID_POINTS.push({ lat, lng });
  }
}

const TEMP_HOT = 40;
const TEMP_COLD = 10;
const RAIN_HEAVY = 10;

let weatherMarkersLayer = L.layerGroup();

async function updateWeatherMarkers() {
  weatherMarkersLayer.clearLayers();

  for (let p of GRID_POINTS) {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${p.lat}&lon=${p.lng}&appid=${WEATHER_API_KEY}&units=metric`
    );
    const w = await res.json();

    if (!w || !w.main) continue;

    const temp = w.main.temp;
    const rain = w.rain?.["1h"] || 0;
    const humidity = w.main.humidity;
    const wind = w.wind.speed;
    const clouds = w.clouds.all;
    const weather = w.weather[0]?.main || "";

    let color = null;
    let label = null;

    // 🌧️ HEAVY RAIN
    if (rain >= 15) {
      color = "#001d3d";
      label = `🌧️ Heavy Rain (${rain} mm)`;
    }
    // 🌦️ MODERATE RAIN
    else if (rain >= 5) {
      color = "#1565c0";
      label = `🌦️ Moderate Rain (${rain} mm)`;
    }
    // 🌥️ CLOUD BURST RISK
    else if (clouds >= 90 && humidity > 80) {
      color = "#5e35b1";
      label = `🌫️ Cloud Burst Risk`;
    }
    // 🌀 HIGH WINDS
    else if (wind >= 15) {
      color = "#6a040f";
      label = `🌀 Strong Winds (${wind} m/s)`;
    }
    // 🌞 HEATWAVE
    else if (temp >= 40) {
      color = "#e63946";
      label = `🔥 Heatwave (${temp}°C)`;
    }
    // ❄️ VERY COLD
    else if (temp <= 8) {
      color = "#0d47a1";
      label = `❄️ Very Cold (${temp}°C)`;
    }
    // 🌫️ FOG
    else if (w.visibility < 2000) {
      color = "#8d99ae";
      label = `🌫️ Fog / Low Visibility`;
    }
    // 🌥 HUMIDITY
    else if (humidity >= 90) {
      color = "#003049";
      label = `💦 High Humidity (${humidity}%)`;
    }
    // default mild weather (skip markers)
    else continue;

    const marker = L.circleMarker([p.lat, p.lng], {
      radius: 10,
      color,
      fillColor: color,
      fillOpacity: 0.8,
    }).bindPopup(`
      <h3>${label}</h3>
      Temp: ${temp}°C <br>
      Rain: ${rain} mm <br>
      Wind: ${wind} m/s <br>
      Humidity: ${humidity}% <br>
      Clouds: ${clouds}% <br>
    `);

    marker.addTo(weatherMarkersLayer);
  }

  if (weatherMarkersVisible) weatherMarkersLayer.addTo(map);
}


function toggleWeatherMarkers() {
  weatherMarkersVisible = !weatherMarkersVisible;
  if (weatherMarkersVisible) map.addLayer(weatherMarkersLayer);
  else map.removeLayer(weatherMarkersLayer);
}

function startWeatherMarkersAutoUpdate() {
  updateWeatherMarkers();
  let gridIndex = 0;

async function updateWeatherMarkers() {
  weatherMarkersLayer.clearLayers();

  let batch = GRID_POINTS.slice(gridIndex, gridIndex + 60);
  gridIndex += 60;
  if (gridIndex >= GRID_POINTS.length) gridIndex = 0;

  for (let p of batch) {
    // SAME LOGIC AS ABOVE
  }
}
}


async function loadAlerts() {
  const res = await fetch(`${API_BASE}/alerts`);
  allAlerts = await res.json();
  displayedAlerts = [...allAlerts];
  renderMap(displayedAlerts);
  renderList(displayedAlerts);
}


function renderMap(alerts) {
  markers.forEach((m) => map.removeLayer(m));
  markers = [];

  const bounds = [];

  alerts.forEach((a) => {
    const coords = [a.coords.lat, a.coords.lng];

    const color =
      a.severity === "High"
        ? "red"
        : a.severity === "Moderate"
        ? "orange"
        : "green";

    const marker = L.circleMarker(coords, {
      radius: 12,
      color,
      fillColor: color,
      fillOpacity: 0.9,
    }).bindPopup(`
      <h3>${a.type}</h3>
      <p><b>Location:</b> ${a.location}</p>
      <p><b>Severity:</b> ${a.severity}</p>
      <p>${a.description}</p>
      <small>${new Date(a.date).toLocaleString()}</small>
    `);

    marker.addTo(map);
    markers.push(marker);
    bounds.push(coords);
  });

  if (bounds.length > 0) map.fitBounds(bounds);
}


function renderList(alerts) {
  const list = document.getElementById("alertsList");
  list.innerHTML = "";

  alerts.forEach((a) => {
    const icon =
      a.severity === "High"
        ? "🔴"
        : a.severity === "Moderate"
        ? "🟠"
        : "🟢";

    const li = document.createElement("li");
    li.className = "glass";
    li.innerHTML = `
      ${icon} <b>${a.type}</b> — ${a.location}
      <br><small>${new Date(a.date).toLocaleString()}</small>
    `;
    list.appendChild(li);
  });
}



document.getElementById("chatbot-btn").addEventListener("click", () => {
  const botWindow = document.getElementById("chatbot-window");
  botWindow.style.display = botWindow.style.display === "none" ? "flex" : "none";
});

document.getElementById("chatbot-send").addEventListener("click", sendChatMessage);
document.getElementById("chatbot-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChatMessage();
});

function sendChatMessage() {
  const input = document.getElementById("chatbot-input");
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");
  input.value = "";

  setTimeout(() => {
    addMessage(botReply(text), "bot");
  }, 600);
}

function addMessage(msg, type) {
  const div = document.createElement("div");
  div.className = type === "user" ? "user-message" : "bot-message";
  div.innerText = msg;

  const messages = document.getElementById("chatbot-messages");
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function botReply(userMsg) {
  userMsg = userMsg.toLowerCase();

  if (userMsg.includes("hello") || userMsg.includes("hi")) {
    return "Hello! How can I help you regarding Disaster Alerts?";
  }
  if (userMsg.includes("flood")) {
    return "Flood alerts appear as blue markers on the map. Stay away from waterlogged areas.";
  }
  if (userMsg.includes("fire")) {
    return "Fire alerts appear as red markers. Move to a safe open area immediately.";
  }
  if (userMsg.includes("earthquake")) {
    return "During an earthquake, drop, cover, and hold until the shaking stops.";
  }
  if (userMsg.includes("help")) {
    return "You can send SOS requests, check alerts, and click markers to view details.";
  }

  return "I'm here to help! Ask me about floods, fires, earthquakes, alerts, or safety tips.";
}

// 5334b1737d9d8c561eba16d45b1ce85a