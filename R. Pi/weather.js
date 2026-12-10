const latestLogFile = `logs/weather-${new Date().getUTCFullYear()}-${new Date().getUTCMonth() + 1}.jsonl`

const tempchart = document.getElementById("tempchart");
const humidchart = document.getElementById("humidchart");
const windchart = document.getElementById("windchart");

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

function chartFormat({ canvasId, times, values, label, unit, color }) {
    const canvas = document.getElementById(canvasId);
    new Chart(canvas, {
        type: 'line',
        data: {
            labels: times,
            datasets: [{
                label: `${label} (${unit})`,
                data: values,
                borderColor: color,
                backgroundColor: color
            }]
        }
    });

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

    chartFormat({
        canvasId: "tempchart",
        times,
        values: temperatures, 
        label: 'Temperature', 
        unit: ' °C', 
        color: 'red'});
    chartFormat({
        canvasId: "windchart",
        times,
        values: windspeeds, 
        label: 'Wind Speed', 
        unit: ' mph', 
        color: 'black'});
    chartFormat({
        canvasId: "humidchart",
        times,
        values: humidities, 
        label: 'Humidity', 
        unit: '%', 
        color: 'lightblue'});
}

updateWeatherReadouts();
drawcharts()

// Ask the API for fresh data every two seconds
setInterval(updateWeatherReadouts, 2000);