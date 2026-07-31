"use client";

import React from "react";
import {
  MapContainer,
  TileLayer,
  LayersControl,
  Marker,
  Tooltip,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapComponentProps {
  lat: number;
  lon: number;
  cityName: string;
}

// Create a custom orange concentric circles icon
const customIcon = L.divIcon({
  className: "custom-marker",
  html: `<div class="animate-glow-pulse" style="width: 24px; height: 24px; background: rgba(12, 123, 234, 0.49); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
           <div style="width: 12px; height: 12px; background: #0c8eeaff; border: 2px solid white; border-radius: 50%;"></div>
         </div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function MapComponent({
  lat,
  lon,
  cityName,
}: MapComponentProps) {
  const position: [number, number] = [lat, lon];
  const API_BASE_URL = "http://localhost:5000/api/weather"; // Same as api.ts

  return (
    <MapContainer
      center={position}
      zoom={10}
      style={{ height: "100%", width: "100%", borderRadius: "12px" }}
      scrollWheelZoom={true}
    >
      <LayersControl position="topright">
        {/* Base Map */}
        <LayersControl.BaseLayer checked name="Google Maps">
          <TileLayer
            attribution='&copy; <a href="https://www.google.com/intl/en_us/help/terms_maps/">Google Maps</a>'
            url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
          />
        </LayersControl.BaseLayer>

        {/* Weather Overlays */}
        <LayersControl.Overlay checked name="Precipitation">
          <TileLayer
            url={`${API_BASE_URL}/tile/precipitation_new/{z}/{x}/{y}`}
            attribution="&copy; OpenWeatherMap"
            opacity={0.7}
          />
        </LayersControl.Overlay>

        <LayersControl.Overlay name="Clouds">
          <TileLayer
            url={`${API_BASE_URL}/tile/clouds_new/{z}/{x}/{y}`}
            attribution="&copy; OpenWeatherMap"
            opacity={0.7}
          />
        </LayersControl.Overlay>

        <LayersControl.Overlay name="Temperature">
          <TileLayer
            url={`${API_BASE_URL}/tile/temp_new/{z}/{x}/{y}`}
            attribution="&copy; OpenWeatherMap"
            opacity={0.7}
          />
        </LayersControl.Overlay>
      </LayersControl>

      <Marker position={position} icon={customIcon}>
        <Tooltip
          permanent
          direction="top"
          offset={[0, -10]}
          className="custom-tooltip"
        >
          <span
            style={{
              fontWeight: "bold",
              fontSize: "14px",
              textTransform: "capitalize",
            }}
          >
            {cityName}
          </span>
        </Tooltip>
      </Marker>
    </MapContainer>
  );
}
