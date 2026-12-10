from flask import Flask, jsonify, send_from_directory
from datetime import datetime
import json
import serial
import threading
import time
from pathlib import Path

SITE_FOLDER = Path(__file__).parent
SERIAL_PORT = "/dev/cu.usbmodem1101"
BAUD_RATE = 9600
LOG_FOLDER = SITE_FOLDER / "logs"
LOG_FOLDER.mkdir(exist_ok=True)
LOG_INTERVAL_SECONDS = 15 * 60

app = Flask(__name__, static_folder=str(SITE_FOLDER), static_url_path="")

latest_reading = {
    "temperature": None,
    "humidity": None,
    "windSpeed": None
}

try:
    arduino = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=2)
except serial.SerialException as error:
    raise SystemExit(f"ERROR: Arduino not found: {error}")

# Opening the serial connection can reset the Arduino
time.sleep(2)
arduino.reset_input_buffer()


def read_arduino():
    global latest_reading

    while True:
        line = arduino.readline().decode("utf-8").strip()

        if not line:
            continue

        try:
            latest_reading = json.loads(line)
            print(latest_reading)

        except json.JSONDecodeError:
            print("Invalid Arduino data:", line)


def log_readings():
    print("Logger thread started")

    while True:
        try:
            reading = dict(latest_reading)

            # Wait briefly until a valid Arduino reading exists.
            if reading.get("temperature") is None:
                time.sleep(1)
                continue

            now = datetime.now()
            log_file = LOG_FOLDER / f"weather-{now:%Y-%m}.jsonl"

            record = {
                "timestamp": now.isoformat(timespec="seconds"),
                **reading
            }

            with log_file.open("a", encoding="utf-8") as file:
                file.write(json.dumps(record) + "\n")

            print(f"Logged to {log_file}: {record}")

            time.sleep(LOG_INTERVAL_SECONDS)

        except Exception as error:
            # Keep the thread alive and show what failed.
            print(f"LOGGER ERROR: {error}")
            time.sleep(5)


@app.route("/")
def homepage():
    return send_from_directory(SITE_FOLDER, "index.html")


@app.route("/api/current")
def current_weather():
    return jsonify(latest_reading)


if __name__ == "__main__":
    reader_thread = threading.Thread(
        target=read_arduino,
        daemon=True
    )
    reader_thread.start()

    logger_thread = threading.Thread(
        target=log_readings,
        daemon=True
    )
    logger_thread.start()

    # app.run() must come last because it blocks here.
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False,
        use_reloader=False
    )