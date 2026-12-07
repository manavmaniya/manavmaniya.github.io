// Get the Weather App controls after the HTML has loaded.
const weatherForm = document.querySelector("#weather-form");
const cityInput = document.querySelector("#search");
const weatherPanel = document.querySelector("#weather");

// Show a safe status message while loading or when a request fails.
function showMessage(message, state = "info") {
  weatherPanel.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = message;
  heading.setAttribute("role", "status");
  heading.className = `weather-message weather-message--${state}`;
  weatherPanel.append(heading);
}

// Add a labelled detail only when the API supplied a valid value.
function addDetail(container, label, value) {
  if (value === undefined || value === null || value === "") return;
  const item = document.createElement("p");
  item.className = "weather-detail";
  item.textContent = `${label}: ${value}`;
  container.append(item);
}

// Match Open-Meteo WMO weather codes to bundled local illustrations.
function iconForWeather(code, isDay) {
  if (code === 0) return isDay ? "sun.svg" : "moon.svg";
  if ([1, 2].includes(code)) return "partly-cloudy.svg";
  if ([3, 45, 48].includes(code)) return "cloud.svg";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain.svg";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow.svg";
  if ([95, 96, 99].includes(code)) return "storm.svg";
  return "cloud.svg";
}

// Render the weather response, including an image stored inside this project.
function renderWeather(data) {
  weatherPanel.replaceChildren();
  weatherPanel.classList.add("weather-result");

  const visual = document.createElement("div");
  visual.className = "weather-visual";
  const icon = document.createElement("img");
  icon.className = "weather-icon";
  icon.src = `/Weather/icons/${iconForWeather(Number(data.weatherCode), data.isDay)}`;
  icon.alt = data.description || "Weather condition";
  icon.width = 112;
  icon.height = 112;
  visual.append(icon);

  const details = document.createElement("div");
  details.className = "weather-info";
  const temperature = document.createElement("h2");
  const degrees = Number(data.temperature);
  temperature.textContent = Number.isFinite(degrees) ? `${degrees.toFixed(1)} °C` : "Temperature unavailable";
  temperature.className = "temperature";

  const summary = document.createElement("h3");
  summary.textContent = data.description || "Current conditions";
  const location = document.createElement("p");
  location.className = "weather-location";
  location.textContent = data.country ? `${data.name}, ${data.country}` : data.name;
  details.append(temperature, summary, location);
  addDetail(details, "Feels like", `${data.feelsLike} °C`);
  addDetail(details, "Humidity", `${data.humidity}%`);
  addDetail(details, "Wind speed", `${data.windSpeed} ${data.windSpeedUnit || "km/h"}`);
  addDetail(details, "Precipitation", `${data.precipitation} mm`);
  addDetail(details, "Local update time", data.time);
  weatherPanel.append(visual, details);
}

// Ask the Node.js server for a city lookup and its latest modelled conditions.
async function getWeather(city) {
  showMessage("Loading current weather...", "loading");
  const requestUrl = new URL("/api/weather", window.location.origin);
  requestUrl.searchParams.set("city", city);
  try {
    const response = await fetch(requestUrl, {headers:{Accept:"application/json"}, cache:"no-store"});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Weather information could not be loaded.");
    renderWeather(data);
  } catch (error) {
    showMessage(error.message || "Unable to load weather. Check your internet connection.", "error");
  }
}

// Search when the visitor submits a city name.
weatherForm.addEventListener("submit", event => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    showMessage("Please enter a city name.", "error");
    cityInput.focus();
    return;
  }
  getWeather(city);
});

// Start with a useful prompt and automatically load Anand as a first example.
showMessage("Search any city to see its latest weather.");
