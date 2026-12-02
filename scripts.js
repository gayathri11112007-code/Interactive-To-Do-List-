const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherResult = document.getElementById("weatherResult");

function getWeatherInfo(code) {

    if (code === 0) return ["☀️", "Clear Sky"];
    if (code <= 3) return ["🌤️", "Partly Cloudy"];
    if (code <= 48) return ["🌫️", "Foggy"];
    if (code <= 67) return ["🌧️", "Rainy"];
    if (code <= 77) return ["❄️", "Snowy"];
    if (code <= 82) return ["🌦️", "Rain Showers"];
    if (code <= 86) return ["❄️", "Snow Showers"];
    if (code <= 99) return ["⛈️", "Thunderstorm"];

    return ["🌡️", "Unknown"];
}

async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        weatherResult.hidden = true;
        return;
    }

    message.textContent = "Loading weather...";
    weatherResult.hidden = true;
    searchBtn.disabled = true;

    try {

        // Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const location = geoData.results[0];

        // Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const data = await weatherResponse.json();

        // Display current weather
        const current = data.current;

        document.getElementById("cityName").textContent =
            location.name + ", " + location.country;

        const info = getWeatherInfo(current.weather_code);

        document.getElementById("weatherIcon").textContent = info[0];

        document.getElementById("temperature").textContent =
            current.temperature_2m + "°C";

        document.getElementById("description").textContent = info[1];

        document.getElementById("humidity").textContent =
            "Humidity: " + current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            "Wind Speed: " + current.wind_speed_10m + " km/h";

        // Display five-day forecast
        const forecast = document.getElementById("forecast");

        forecast.innerHTML = "";

        for (let i = 0; i < 5; i++) {

            const daily = data.daily;
            const dayInfo = getWeatherInfo(daily.weather_code[i]);

            const card = document.createElement("div");

            card.className = "forecast-card";

            const date = new Date(daily.time[i] + "T00:00:00");

            card.innerHTML = `
                <p>${date.toLocaleDateString("en", {
                    weekday: "short"
                })}</p>

                <p>${dayInfo[0]}</p>

                <p>${daily.temperature_2m_max[i]}°C</p>

                <p>${daily.temperature_2m_min[i]}°C</p>

                <p>${dayInfo[1]}</p>
            `;

            forecast.appendChild(card);
        }

        weatherResult.hidden = false;
        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;
        weatherResult.hidden = true;

    } finally {

        searchBtn.disabled = false;

    }
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});