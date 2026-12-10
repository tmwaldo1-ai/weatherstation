const latestLogFile = `logs/weather-${new Date().getUTCFullYear()}-${new Date().getUTCMonth() + 1}.jsonl`

async function updateWeatherReadouts() {
    try {
        const response = await fetch("/api/current");

        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
        }

        const weather = await response.json();

        if (weather.error) {
            console.warn(weather.error);
            return;
        }

        document.querySelector("#temperature").textContent =
            `${weather.temperature.toFixed(1)}°F`;

        document.querySelector("#windspeed").textContent =
            `${weather.windSpeed.toFixed(1)} mph`;

        document.querySelector("#humidity").textContent =
            `${weather.humidity.toFixed(1)}% RH`;
    } catch (error) {
        console.error("Could not update weather readings:", error);
    }
}

async function drawcharts() {
    const response = await fetch(latestLogFile);
    const json = await response.text();
    if (!response.ok) {
        throw new Error(`JSONL file not found: ${response.status}`);
    }

    const jsonAsText = json
        .trim()
        .split(/\r?\n/)
        .filter(line => line.length > 0)
        .map(line => JSON.parse(line));

    const times = jsonAsText.map(item => new Date(item.timestamp));
    const temperatures = jsonAsText.map(item => item.temperature);
    const windspeeds = jsonAsText.map(item => item.windSpeed);
    const humidities = jsonAsText.map(item => item.humidity);

    //clean this up later; make one chart format with customizable color, and custom units
    const temperatureChart = document.getElementById("tempchart");
    new Chart(temperatureChart, {
        type: 'line',
        data: {
            labels: times,
            datasets: [{
                label: 'Temperature',
                data: temperatures,
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
            }]
        }
    });

    const windspeedChart = document.getElementById("windchart")
    new Chart(windspeedChart, {
        type: 'line',
        data: {
            labels: times,
            datasets: [{
                label: 'Wind Speed (mph)',
                data: windspeeds,
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
            }]
        }
    });

    const humidityChart = document.getElementById("humidchart")
    new Chart(humidityChart, {
        type: 'line',
        data: {
            labels: times,
            datasets: [{
                label: '% Relative Humidity',
                data: humidities,
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
            }]
        }
    });
}

updateWeatherReadouts();
drawcharts()

// Ask the API for fresh data every two seconds
setInterval(updateWeatherReadouts, 2000);