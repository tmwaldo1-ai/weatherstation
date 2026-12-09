const latestLogFile = `logs/weather-${new Date().getUTCFullYear()}-${new Date().getUTCMonth() + 1}.jsonl`

//Might make this look prettier and  not output as just raw JSON. Also want to make each month a navigatable page
 async function loadJSONL() {
      const response = await fetch(latestLogFile);
      console.log(response);
      const text = await response.text();
      const outputElement = document.getElementById('jsonlist');
      outputElement.textContent = '';

      text
        .split(/\r?\n/)
        .filter(line => line.trim() !== '')
        .forEach(line => {
          const record = JSON.parse(line);
          console.log(record);
          outputElement.innerText += JSON.stringify(record, null, 0) + '\n\n';
        });
    }

    loadJSONL();