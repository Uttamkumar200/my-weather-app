import { useEffect, useState } from "react";

const weatherText = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Foggy",
  51: "Light drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Rain showers",
  95: "Thunderstorm",
};

export default function App() {
  const [city, setCity] = useState("Gurugram");
  const [query, setQuery] = useState("Gurugram");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function getWeather(place) {
    try {
      setError("");
      const location = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          place
        )}&count=1&language=en&format=json`
      ).then((res) => res.json());

      if (!location.results?.length) throw new Error("City not found");

      const { latitude, longitude, name, country } = location.results[0];

      const weather = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`
      ).then((res) => res.json());

      setCity(`${name}, ${country}`);
      setData(weather);
    } catch {
      setError("Unable to find weather for that city.");
    }
  }

  useEffect(() => {
    getWeather("Gurugram");
  }, []);

  const current = data?.current;
  const daily = data?.daily;

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <h1>Weather App</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            getWeather(query);
          }}
          style={styles.form}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city"
            style={styles.input}
          />
          <button style={styles.button}>Search</button>
        </form>

        {error && <p style={styles.error}>{error}</p>}

        {current && (
          <>
            <div style={styles.current}>
              <p style={styles.location}>{city}</p>
              <div style={styles.temp}>
                {Math.round(current.temperature_2m)}°C
              </div>
              <p>{weatherText[current.weather_code] || "Unknown weather"}</p>
              <p>Feels like {Math.round(current.apparent_temperature)}°C</p>
              <p>
                Humidity: {current.relative_humidity_2m}% · Wind:{" "}
                {Math.round(current.wind_speed_10m)} km/h
              </p>
            </div>

            <div style={styles.forecast}>
              {daily.time.slice(0, 5).map((date, i) => (
                <div style={styles.day} key={date}>
                  <b>
                    {new Date(date).toLocaleDateString("en-IN", {
                      weekday: "short",
                    })}
                  </b>
                  <span>{weatherText[daily.weather_code[i]]}</span>
                  <strong>
                    {Math.round(daily.temperature_2m_max[i])}° /{" "}
                    {Math.round(daily.temperature_2m_min[i])}°
                  </strong>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: 20,
    fontFamily: "Arial, sans-serif",
    background: "linear-gradient(135deg, #4facfe, #00f2fe)",
  },
  card: {
    width: "min(700px, 100%)",
    padding: 28,
    borderRadius: 24,
    color: "#123",
    background: "rgba(255,255,255,.88)",
    boxShadow: "0 15px 40px rgba(0,0,0,.18)",
    textAlign: "center",
  },
  form: { display: "flex", gap: 10, margin: "20px 0" },
  input: {
    flex: 1,
    padding: 13,
    border: "1px solid #ccd",
    borderRadius: 10,
    fontSize: 16,
  },
  button: {
    padding: "0 18px",
    border: 0,
    borderRadius: 10,
    color: "white",
    background: "#1677ff",
    cursor: "pointer",
  },
  current: { margin: "25px 0" },
  location: { fontSize: 22, fontWeight: "bold" },
  temp: { fontSize: 64, fontWeight: "bold" },
  forecast: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: 10,
  },
  day: {
    display: "grid",
    gap: 8,
    padding: 12,
    borderRadius: 14,
    background: "#eaf6ff",
    fontSize: 13,
  },
  error: { color: "#d00" },
};
