import React from 'react';
import { Droplets, Wind, AlertCircle } from 'lucide-react';
import styles from './WeatherCard.module.css';

interface WeatherData {
  id?: number;
  name?: string;
  country?: string;
  temp?: number;
  feels_like?: number;
  humidity?: number;
  description?: string;
  icon?: string;
  wind_speed?: number;
  cached?: boolean;
  error?: string;
  city?: string;
}

interface WeatherCardProps {
  data: WeatherData;
  index: number;
}

import Link from 'next/link';

export default function WeatherCard({ data, index }: WeatherCardProps) {
  // Stagger animation based on index
  const animationDelay = `${index * 0.1}s`;

  if (data.error) {
    return (
      <div 
        className={`glass-panel animate-fade-in ${styles.card}`} 
        style={{ animationDelay, borderColor: 'rgba(239, 68, 68, 0.3)' }}
      >
        <div className={styles.header}>
          <h2 className={styles.city}>{data.city || 'Unknown'}</h2>
        </div>
        <div className={styles.error}>
          <AlertCircle size={20} style={{ marginBottom: '8px' }} />
          <p>Failed to load data.</p>
        </div>
      </div>
    );
  }

  const cityNameForLink = data.city || data.name;

  return (
    <Link href={`/city/${cityNameForLink}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div className={`glass-panel animate-fade-in ${styles.card}`} style={{ animationDelay, cursor: 'pointer' }}>
        {data.cached && <div className={styles.cachedIndicator} title="Loaded from cache" />}
        
        <div className={styles.header}>
          <h2 className={styles.city} style={{ textTransform: 'capitalize' }}>{data.city || data.name}</h2>
          <span className={styles.country}>{data.country}</span>
        </div>

        <div className={styles.mainWeather}>
          <div className={styles.temp}>{Math.round(data.temp || 0)}°</div>
          <div className={styles.iconContainer}>
            {data.icon && (
              <img 
                src={`https://openweathermap.org/img/wn/${data.icon}@2x.png`} 
                alt={data.description} 
                width={80} 
                height={80}
                style={{ filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.2))' }}
              />
            )}
          </div>
        </div>

        <div className={styles.description}>{data.description}</div>

        <div className={styles.details}>
          <div className={styles.detailItem}>
            <Droplets size={16} color="var(--accent-color)" />
            <span>{data.humidity}%</span>
          </div>
          <div className={styles.detailItem}>
            <Wind size={16} color="var(--accent-color)" />
            <span>{data.wind_speed} m/s</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
