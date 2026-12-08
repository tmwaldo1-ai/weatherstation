from flask import Flask, jsonify, send_from_directory
from datetime import datetime
import json
import serial
import threading
import time
from pathlib import Path

SITE_FOLDER = Path(__file__).parent
SERIAL_PORT = "/dev/cu.usbmodem101"
BAUD_RATE = 9600
LOG_FOLDER = SITE_FOLDER / "logs"
LOG_FOLDER.mkdir(exist_ok=True)

app = Flask(__name__, static_folder=str(SITE_FOLDER), static_url_path="")

latest_reading = {
    "temperature": None,
    "humidity": None,
    "windSpeed": None
}

try:
    arduino = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=2)
except serial.SerialException:
    print("ERROR: No ardiuno found!")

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
    while True:
        reading = dict(latest_reading)

        # Do not log until the Arduino has produced a reading
        if reading["temperature"] is not None:
            now = datetime.now()
            log_file = LOG_FOLDER / f"weather-{now:%Y-%m}.jsonl"

            record = {
                "timestamp": now.isoformat(timespec="seconds"),
                **reading
            }

            with log_file.open("a", encoding="utf-8") as file:
                file.write(json.dumps(record) + "\n")

            print("Logged:", record)

        time.sleep(15 * 60)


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

    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)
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

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False,
        use_reloader=False
    )

