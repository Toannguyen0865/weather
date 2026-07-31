"use client";

import React, { useEffect, useState } from "react";
import { fetchCityWeather, fetchCityForecast } from "../../../lib/api";
import {
  ArrowLeft,
  Droplets,
  Wind,
  RefreshCw,
  Calendar,
  MapPin,
  Eye,
  Gauge,
  Sun,
  Thermometer,
} from "lucide-react";
import Link from "next/link";
import WeatherMap from "../../../components/WeatherMap";

export default function CityDetail({ params }: { params: { name: string } }) {
  const cityName = decodeURIComponent(params.name);

  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // Fetch current and forecast in parallel
        const [current, forecastData] = await Promise.all([
          fetchCityWeather(cityName),
          fetchCityForecast(cityName),
        ]);

        setCurrentWeather(current);
        setForecast(forecastData);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to fetch city details.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [cityName]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          color: "var(--accent-color)",
        }}
      >
        <RefreshCw className="animate-spin" size={48} />
      </div>
    );
  }

  if (error || !currentWeather) {
    return (
      <div
        style={{
          padding: "40px",
          maxWidth: "800px",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <h2 style={{ color: "var(--danger)", marginBottom: "20px" }}>
          {error || "City not found"}
        </h2>
        <Link
          href="/"
          className="glass-button"
          style={{ display: "inline-block", textDecoration: "none" }}
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Group forecast by day
  const dailyForecast = forecast?.list?.reduce((acc: any, item: any) => {
    const itemDate = new Date(item.dt * 1000);
    const today = new Date();
    let dateStr = itemDate.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    if (itemDate.toDateString() === today.toDateString()) {
      dateStr = "Today";
    }

    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(item);
    return acc;
  }, {});

  // Helper functions
  const getWindDirection = (degree: number) => {
    if (degree === undefined || degree === null) return "";
    const directions = [
      "N",
      "NNE",
      "NE",
      "ENE",
      "E",
      "ESE",
      "SE",
      "SSE",
      "S",
      "SSW",
      "SW",
      "WSW",
      "W",
      "WNW",
      "NW",
      "NNW",
    ];
    return directions[Math.round(degree / 22.5) % 16];
  };

  const calculateDewPoint = (temp: number, humidity: number) => {
    if (!temp || !humidity) return temp;
    const a = 17.27;
    const b = 237.7;
    const alpha = (a * temp) / (b + temp) + Math.log(humidity / 100.0);
    return Math.round((b * alpha) / (a - alpha));
  };

  // UV index is now fetched from the backend (Open-Meteo)

  return (
    <main
      style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}
    >
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          color: "var(--text-secondary)",
          textDecoration: "none",
          marginBottom: "32px",
          transition: "color 0.3s",
        }}
        onMouseOver={(e) =>
          (e.currentTarget.style.color = "var(--text-primary)")
        }
        onMouseOut={(e) =>
          (e.currentTarget.style.color = "var(--text-secondary)")
        }
      >
        <ArrowLeft size={20} /> Back to Dashboard
      </Link>

      <div
        className="glass-panel animate-fade-in"
        style={{
          padding: "40px",
          marginBottom: "40px",
          display: "flex",
          flexWrap: "wrap",
          gap: "40px",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "4rem",
              marginBottom: "8px",
              textTransform: "capitalize",
            }}
          >
            {currentWeather.city || currentWeather.name}
          </h1>
          <p style={{ fontSize: "1.2rem", color: "var(--text-secondary)" }}>
            {currentWeather.country} • Today,{" "}
            {new Date().toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
          <div
            style={{
              fontSize: "5rem",
              fontWeight: 800,
              background:
                "linear-gradient(135deg, var(--text-primary), var(--text-secondary))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {Math.round(currentWeather.temp)}°
          </div>
          <div style={{ textAlign: "center" }}>
            <img
              src={`https://openweathermap.org/img/wn/${currentWeather.icon}@4x.png`}
              alt={currentWeather.description}
              style={{
                width: "120px",
                height: "120px",
                filter: "var(--icon-drop-shadow-lg)",
              }}
            />
            <p
              style={{
                fontSize: "1.2rem",
                textTransform: "capitalize",
                color: "var(--accent-color)",
              }}
            >
              {currentWeather.description}
            </p>
            <p
              style={{
                fontSize: "1rem",
                color: "var(--text-secondary)",
                marginTop: "4px",
              }}
            >
              Feels like {Math.round(currentWeather.feels_like)}°
            </p>
          </div>
        </div>
      </div>

      {/* Advanced Details Grid */}
      <div className="details-grid">
        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--glass-bg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
            }}
          >
            <Wind size={20} /> <span>Wind</span>
          </div>
          <div style={{ fontSize: "1.5rem", color: "var(--accent-color)" }}>
            {currentWeather.wind_speed} m/s{" "}
            {getWindDirection(currentWeather.wind_deg)}
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--glass-bg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
            }}
          >
            <Droplets size={20} /> <span>Humidity</span>
          </div>
          <div style={{ fontSize: "1.5rem", color: "var(--accent-color)" }}>
            {currentWeather.humidity}%
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--glass-bg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
            }}
          >
            <Eye size={20} /> <span>Visibility</span>
          </div>
          <div style={{ fontSize: "1.5rem", color: "var(--accent-color)" }}>
            {currentWeather.visibility
              ? `${(currentWeather.visibility / 1000).toFixed(1)} km`
              : "N/A"}
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--glass-bg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
            }}
          >
            <Gauge size={20} /> <span>Pressure</span>
          </div>
          <div style={{ fontSize: "1.5rem", color: "var(--accent-color)" }}>
            {currentWeather.pressure} hPa
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--glass-bg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
            }}
          >
            <Sun size={20} /> <span>UV Index</span>
          </div>
          <div style={{ fontSize: "1.5rem", color: "var(--accent-color)" }}>
            {currentWeather.uv_index ?? 0} UV
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--glass-bg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              marginBottom: "12px",
            }}
          >
            <Thermometer size={20} /> <span>Dew Point</span>
          </div>
          <div style={{ fontSize: "1.5rem", color: "var(--accent-color)" }}>
            {calculateDewPoint(currentWeather.temp, currentWeather.humidity)}°C
          </div>
        </div>
      </div>

      {currentWeather.lat && currentWeather.lon && (
        <div
          className="glass-panel animate-fade-in"
          style={{
            padding: "24px",
            marginBottom: "40px",
            animationDelay: "0.2s",
          }}
        >
          <h2
            style={{
              fontSize: "1.5rem",
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <MapPin size={24} color="var(--accent-color)" /> Live Weather Map
          </h2>
          <WeatherMap
            lat={currentWeather.lat}
            lon={currentWeather.lon}
            cityName={currentWeather.city || currentWeather.name}
          />
        </div>
      )}

      <h2
        style={{
          fontSize: "2rem",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <Calendar size={28} color="var(--accent-color)" /> 5-Day Forecast
      </h2>

      {dailyForecast &&
        Object.keys(dailyForecast).map((date, idx) => (
          <div
            key={date}
            className="glass-panel animate-fade-in"
            style={{
              padding: "24px",
              marginBottom: "24px",
              animationDelay: `${idx * 0.1}s`,
            }}
          >
            <h3
              style={{
                fontSize: "1.2rem",
                marginBottom: "16px",
                color: "var(--accent-color)",
                borderBottom: "1px solid var(--glass-border)",
                paddingBottom: "12px",
              }}
            >
              {date}
            </h3>
            <div
              style={{
                display: "flex",
                overflowX: "auto",
                gap: "20px",
                paddingBottom: "16px",
                scrollbarWidth: "thin",
                scrollbarColor: "var(--accent-color) rgba(255,255,255,0.05)",
              }}
            >
              {dailyForecast[date].map((item: any, i: number) => {
                const time = new Date(item.dt * 1000).toLocaleTimeString(
                  "en-US",
                  { hour: "2-digit", minute: "2-digit" },
                );
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      minWidth: "100px",
                      background: "rgba(255,255,255,0.03)",
                      padding: "16px",
                      borderRadius: "12px",
                      border: "1px solid var(--glass-border)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--text-secondary)",
                        marginBottom: "8px",
                      }}
                    >
                      {time}
                    </span>
                    <img
                      src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
                      alt={item.description}
                      width={50}
                      height={50}
                      style={{ filter: "var(--icon-drop-shadow)" }}
                    />
                    <span
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: 600,
                        margin: "8px 0",
                      }}
                    >
                      {Math.round(item.temp)}°
                    </span>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <Droplets size={12} /> {item.humidity}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
    </main>
  );
}
