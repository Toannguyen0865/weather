'use client';

import dynamic from 'next/dynamic';
import React from 'react';

interface WeatherMapProps {
  lat: number;
  lon: number;
  cityName: string;
}

// Dynamically import the map component to avoid SSR 'window is not defined' errors
const MapComponent = dynamic(() => import('./MapComponent'), { 
  ssr: false,
  loading: () => <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>Loading Map...</div>
});

export default function WeatherMap({ lat, lon, cityName }: WeatherMapProps) {
  return (
    <div style={{ height: '400px', width: '100%', marginTop: '20px' }}>
      <MapComponent lat={lat} lon={lon} cityName={cityName} />
    </div>
  );
}
