"use client";

import React, { useEffect, useState, useCallback } from "react";
import { fetchDashboardWeather, fetchCityWeather } from "../lib/api";
import WeatherCard from "../components/WeatherCard";
import SearchBar from "../components/SearchBar";
import { RefreshCw } from "lucide-react";

export default function Dashboard() {
  const [weatherData, setWeatherData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await fetchDashboardWeather();
      setWeatherData(data);
      setError("");
    } catch (err) {
      setError(
        "Failed to connect to the backend. Ensure the server is running on port 5000.",
      );
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();

    // Auto-refresh every 5 minutes (300000 ms)
    const interval = setInterval(() => {
      loadDashboardData(true);
    }, 300000);

    return () => clearInterval(interval);
  }, [loadDashboardData]);

  const handleSearch = async (city: string) => {
    setSearchLoading(true);
    setError("");

    try {
      const newCityData = await fetchCityWeather(city);

      // Check if city already exists in the list
      const exists = weatherData.some(
        (item) =>
          (item.name &&
            newCityData.name &&
            item.name.toLowerCase() === newCityData.name.toLowerCase()) ||
          (item.city &&
            newCityData.city &&
            item.city.toLowerCase() === newCityData.city.toLowerCase()),
      );

      if (!exists) {
        setWeatherData((prev) => [newCityData, ...prev]);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to fetch city weather. Please check the spelling.",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  if (loading) {
    return (
      <main style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: "40px" }} className="animate-pulse">
          <div className="skeleton-box" style={{ height: "56px", width: "100%", maxWidth: "400px", margin: "0 auto 16px", borderRadius: "8px" }} />
          <div className="skeleton-box" style={{ height: "24px", width: "100%", maxWidth: "300px", margin: "0 auto 32px", borderRadius: "8px" }} />
          <div className="skeleton-box" style={{ height: "56px", width: "100%", maxWidth: "600px", margin: "0 auto", borderRadius: "28px" }} />
        </header>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }} className="animate-pulse">
          <div className="skeleton-box" style={{ height: "32px", width: "200px", borderRadius: "8px" }} />
          <div className="skeleton-box" style={{ height: "40px", width: "100px", borderRadius: "8px" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-panel animate-pulse" style={{ height: "280px", padding: "24px", display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
                <div className="skeleton-box" style={{ height: "32px", width: "120px" }} />
                <div className="skeleton-box" style={{ height: "32px", width: "64px", borderRadius: "16px" }} />
              </div>
              <div className="skeleton-box" style={{ height: "64px", width: "64px", marginBottom: "16px", alignSelf: "center", borderRadius: "50%" }} />
              <div className="skeleton-box" style={{ height: "48px", width: "140px", marginBottom: "16px", alignSelf: "center" }} />
              <div className="skeleton-box" style={{ height: "24px", width: "80%", margin: "auto auto 0", alignSelf: "center" }} />
            </div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main
      style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}
    >
      <header
        style={{ textAlign: "center", marginBottom: "40px" }}
        className="animate-fade-in"
      >
        <h1
          style={{
            fontSize: "3rem",
            marginBottom: "16px",
            background:
              "linear-gradient(to right, var(--accent-color), var(--text-primary))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Weather Dashboard
        </h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "32px" }}>
          Accurate weather forecasts at your fingertips
        </p>

        <SearchBar onSearch={handleSearch} isLoading={searchLoading} />

        {error && (
          <div
            style={{
              color: "var(--danger)",
              marginTop: "16px",
              padding: "12px",
              background: "rgba(239, 68, 68, 0.1)",
              borderRadius: "8px",
              display: "inline-block",
            }}
          >
            {error}
          </div>
        )}
      </header>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <h2 style={{ fontSize: "1.5rem", fontWeight: 500 }}>Your Dashboard</h2>
        <button
          onClick={() => loadDashboardData(true)}
          className="glass-button"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            background: "transparent",
            color: "var(--text-primary)",
            border: "1px solid var(--glass-border)",
          }}
          disabled={refreshing}
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "24px",
        }}
      >
        {weatherData.map((data, idx) => (
          <WeatherCard
            key={data.id || data.city || idx}
            data={data}
            index={idx}
          />
        ))}
      </div>
    </main>
  );
}
