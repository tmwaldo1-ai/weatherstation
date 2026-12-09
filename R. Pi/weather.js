// async function updateWeatherReadouts() {
//     try {
//         const response = await fetch("/api/current");

//         if (!response.ok) {
//             throw new Error(`Server responded with ${response.status}`);
//         }

//         const weather = await response.json();

//         if (weather.error) {
//             console.warn(weather.error);
//             return;
//         }

//         document.querySelector("#tempurature").textContent =
//             `${weather.temperature.toFixed(1)}°F`;

//         document.querySelector("#windspeed").textContent =
//             `${weather.windSpeed.toFixed(1)} mph`;

//         document.querySelector("#humidity").textContent =
//             `${weather.humidity.toFixed(1)}%`;
//     } catch (error) {
//         console.error("Could not update weather readings:", error);
//     }
// }

async function drawcharts() {
    const response = await fetch(`logs/weather-${new Date().getUTCFullYear()}-${new Date().getUTCMonth() + 1}.jsonl`);
    const jsonResponse = await response.json();
    if (!jsonResponse.ok) {
        throw new Error(`JSONL file not found: ${response.status}`);
    }

    const time = jsonResponse.map(item => new Date(item.timestamp));
    console.log(time)
    const temperature = jsonResponse.map(item => item.temperature);
}

// updateWeatherReadouts();
drawcharts()

// Ask the API for fresh data every two seconds
// setInterval(updateWeatherReadouts, 2000);