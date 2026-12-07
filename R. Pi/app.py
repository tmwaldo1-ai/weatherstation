from flask import Flask, jsonify, send_from_directory
import json
import serial
import threading
import time
from pathlib import Path

SITE_FOLDER = Path(__file__).parent
SERIAL_PORT = "/dev/cu.usbmodem101"
BAUD_RATE = 9600

app = Flask(__name__, static_folder=str(SITE_FOLDER), static_url_path="")

latest_reading = {
    "temperature": None,
    "humidity": None,
    "windSpeed": None
}

arduino = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=2)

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

def log2json():
    #every 15 min, log json with timestamp
    return