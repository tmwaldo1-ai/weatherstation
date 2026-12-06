const int sensorPin = A0;

#include <Wire.h>
#include <Adafruit_SHT31.h>

Adafruit_SHT31 sht31 = Adafruit_SHT31();

void setup() {
  Serial.begin(9600);

  if (!sht31.begin(0x44)) {
    Serial.println("{\"error\":\"SHT31 sensor not found\"}");

    while (true) {
      delay(1000);
    }
  }
}

void loop() {
  float temperatureC = sht31.readTemperature();
  float humidity = sht31.readHumidity();

  if (isnan(temperatureC) || isnan(humidity)) {
    Serial.println("{\"error\":\"Failed to read SHT31\"}");
    delay(2000);
    return;
  }

  float temperatureF = temperatureC * 9.0 / 5.0 + 32.0;

  int raw = analogRead(sensorPin);

  // This assumes a 5 V Arduino and a 0–5 V wind sensor.
  float voltage = raw * (5.0 / 1023.0);
  float windSpeed = voltage / 5.0 * 45.0;
  float windMph = windSpeed * 2.23694;

  // Send exactly one complete JSON object per measurement.
  Serial.print("{\"temperature\":");
  Serial.print(temperatureF, 2);

  Serial.print(",\"humidity\":");
  Serial.print(humidity, 2);

  Serial.print(",\"windSpeed\":");
  Serial.print(windMph, 2);

  Serial.print(",\"temperatureC\":");
  Serial.print(temperatureC, 2);

  Serial.print(",\"windRaw\":");
  Serial.print(raw);

  Serial.print(",\"windVoltage\":");
  Serial.print(voltage, 2);

  Serial.println("}");

  delay(2000);
}