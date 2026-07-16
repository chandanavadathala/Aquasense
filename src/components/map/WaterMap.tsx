import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import { Icon, LatLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Droplet, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';

// Fix Leaflet default icon issue with webpack
delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface WaterBodyData {
  id: string;
  name: string;
  position: [number, number];
  healthScore: number;
  ndwi: number;
  ndci: number;
  alertLevel: 'low' | 'medium' | 'high';
  lastUpdated: string;
  predictions: {
    next7Days: number[];
    riskLevel: 'low' | 'medium' | 'high';
  };
}

interface SelectedWaterBody {
  id: string;
  name: string;
  healthScore: number;
  location: string;
  alertLevel: 'low' | 'medium' | 'high';
  position?: [number, number];
}

const WaterPopup: React.FC<{ waterBody: WaterBodyData }> = ({ waterBody }) => {
  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-algae-green';
    if (score >= 60) return 'text-yellow-400';
    return 'text-alert-red';
  };

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'high': return <AlertTriangle className="w-4 h-4 text-alert-red" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="military-panel p-4 min-w-80">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold neon-text">{waterBody.name}</h3>
        {getAlertIcon(waterBody.alertLevel)}
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-800 p-3 rounded-lg">
          <div className="flex items-center space-x-2 mb-1">
            <Droplet className="w-4 h-4 text-water-blue" />
            <span className="text-xs text-gray-400">Health Score</span>
          </div>
          <p className={`text-2xl font-bold ${getHealthScoreColor(waterBody.healthScore)}`}>
            {waterBody.healthScore}
          </p>
        </div>
        
        <div className="bg-gray-800 p-3 rounded-lg">
          <div className="flex items-center space-x-2 mb-1">
            <TrendingUp className="w-4 h-4 text-algae-green" />
            <span className="text-xs text-gray-400">7-Day Trend</span>
          </div>
          <p className={`text-sm font-semibold ${
            waterBody.predictions.riskLevel === 'high' ? 'text-alert-red' :
            waterBody.predictions.riskLevel === 'medium' ? 'text-yellow-400' : 'text-algae-green'
          }`}>
            {waterBody.predictions.riskLevel.toUpperCase()}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-gray-800 p-3 rounded-lg">
          <h4 className="text-sm font-semibold mb-2 text-water-blue">Satellite Indices</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-400">NDWI (Water)</p>
              <p className="text-lg font-mono font-bold">{waterBody.ndwi.toFixed(3)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">NDCI (Chlorophyll)</p>
              <p className="text-lg font-mono font-bold">{waterBody.ndci.toFixed(3)}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-3 rounded-lg">
          <h4 className="text-sm font-semibold mb-2 text-radar-orange">7-Day Prediction</h4>
          <div className="flex items-end space-x-1 h-12">
            {waterBody.predictions.next7Days.map((score, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className={`w-full rounded-t ${
                    score >= 80 ? 'bg-algae-green' :
                    score >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                  }`}
                  style={{ height: `${(score / 100) * 48}px` }}
                ></div>
                <span className="text-xs text-gray-500 mt-1">+{index + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>Last Updated</span>
          </div>
          <span>{new Date(waterBody.lastUpdated).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

const MapController: React.FC<{ satelliteMode: boolean; radarMode: boolean; center?: [number, number] }> = ({ satelliteMode, radarMode, center }) => {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, 10);
    } else {
      const bounds = new LatLngBounds(
        [41.5, -92.5],
        [49.0, -82.0]
      );
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [map, center]);

  return null;
};

// Heatmap rings — simulates algal bloom spread based on health score
const BloomHeatmap: React.FC<{ position: [number, number]; healthScore: number }> = ({ position, healthScore }) => {
  // Lower health score = bigger bloom spread
  const intensity = Math.max(0, 100 - healthScore);
  const baseRadius = intensity * 80; // meters

  // Only show heatmap if health is below 80
  if (healthScore >= 80) return null;

  const rings = [
    {
      radius: baseRadius * 1.0,
      color: healthScore < 60 ? '#ff006e' : '#fbbf24',
      opacity: 0.5,
      fillOpacity: 0.25,
    },
    {
      radius: baseRadius * 1.8,
      color: healthScore < 60 ? '#ff4500' : '#f97316',
      opacity: 0.35,
      fillOpacity: 0.15,
    },
    {
      radius: baseRadius * 2.8,
      color: healthScore < 60 ? '#ffa500' : '#eab308',
      opacity: 0.2,
      fillOpacity: 0.08,
    },
  ];

  return (
    <>
      {rings.map((ring, index) => (
        <Circle
          key={index}
          center={position}
          radius={ring.radius}
          pathOptions={{
            color: ring.color,
            weight: 1,
            opacity: ring.opacity,
            fillColor: ring.color,
            fillOpacity: ring.fillOpacity,
          }}
        />
      ))}
    </>
  );
};

interface WaterMapProps {
  satelliteMode: boolean;
  radarMode: boolean;
  selectedWaterBody: string | null;
  onWaterBodySelect: (id: string | null) => void;
  dynamicWaterBodies: SelectedWaterBody[];
  mapCenter?: [number, number];
}

const WaterMap: React.FC<WaterMapProps> = ({ 
  satelliteMode, 
  radarMode, 
  selectedWaterBody, 
  onWaterBodySelect,
  dynamicWaterBodies,
  mapCenter
}) => {
  const getTileLayerUrl = () => {
    if (radarMode) {
      // Radar mode - use a dark, grayscale tile layer to simulate radar
      return 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    }
    if (satelliteMode) {
      // Satellite mode - use ArcGIS World Imagery
      return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    }
    // Standard mode - use OpenStreetMap
    return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  };

  const getMarkerIcon = (healthScore: number) => {
    const color = healthScore >= 80 ? '#52b788' : 
                  healthScore >= 60 ? '#fbbf24' : '#ff006e';
    
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="32" viewBox="0 0 24 32">
          <path d="M12 0C5.4 0 0 5.4 0 12c0 8 12 20 12 20s12-12 12-20c0-6.6-5.4-12-12-12z" fill="${color}"/>
          <circle cx="12" cy="12" r="6" fill="white"/>
          <text x="12" y="16" text-anchor="middle" font-family="Arial" font-size="8" font-weight="bold" fill="${color}">${healthScore}</text>
        </svg>
      `)}`,
      iconSize: [24, 32],
      iconAnchor: [12, 32],
      popupAnchor: [0, -32],
    });
  };

  return (
    <div className="flex-1 relative w-full h-full min-h-[500px]" style={{ zIndex: 0 }}>
      <MapContainer
        center={[45.0, -87.0]}
        zoom={6}
        className="h-full w-full"
        style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, background: '#0a0e27' }}
      >
        <TileLayer
          url={getTileLayerUrl()}
          attribution={radarMode ? 
            'ESA Sentinel-1 Radar Data' : 
            satelliteMode ? 
            'NASA/USGS Landsat & Sentinel-2' : 
            '© OpenStreetMap contributors'
          }
          opacity={radarMode ? 0.8 : 1}
        />
        
        <MapController satelliteMode={satelliteMode} radarMode={radarMode} center={mapCenter} />
        
        {dynamicWaterBodies
          .filter(wb => wb.position && wb.id === selectedWaterBody)
          .map((waterBody) => (
            <React.Fragment key={waterBody.id}>
              {/* Bloom heatmap rings — shown under the marker */}
              <BloomHeatmap
                position={waterBody.position!}
                healthScore={waterBody.healthScore}
              />
              {/* Marker on top */}
              <Marker
                position={waterBody.position!}
                icon={getMarkerIcon(waterBody.healthScore)}
                eventHandlers={{
                  click: () => onWaterBodySelect(waterBody.id),
                }}
              >
                <Popup>
                  <div className="military-panel p-3 min-w-48">
                    <h3 className="text-sm font-bold neon-text mb-1">{waterBody.name}</h3>
                    <p className="text-xs text-gray-400 mb-2">{waterBody.location}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Health Score</span>
                      <span className={`text-lg font-bold ${
                        waterBody.healthScore >= 80 ? 'text-algae-green' :
                        waterBody.healthScore >= 60 ? 'text-yellow-400' : 'text-alert-red'
                      }`}>{waterBody.healthScore}</span>
                    </div>
                    <div className="mt-2 flex-1 bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          waterBody.healthScore >= 80 ? 'bg-algae-green' :
                          waterBody.healthScore >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                        }`}
                        style={{ width: `${waterBody.healthScore}%` }}
                      ></div>
                    </div>
                    {waterBody.healthScore < 80 && (
                      <p className="text-xs text-radar-orange mt-2">
                        ⚠ Bloom spread: ~{Math.round((100 - waterBody.healthScore) * 80 * 2.8 / 1000)} km radius
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          ))}
      </MapContainer>
      
      {/* Map Overlay Info */}
      <div className="absolute top-4 right-4 military-panel px-4 py-2" style={{ zIndex: 1000 }}>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            radarMode ? 'bg-radar-orange animate-pulse' : 
            satelliteMode ? 'bg-water-blue animate-pulse' : 'bg-gray-400'
          }`}></div>
          <span className="text-sm font-medium">
            {radarMode ? 'Sentinel-1 Radar Mode' : 
             satelliteMode ? 'Satellite Mode' : 'Standard View'}
          </span>
        </div>
      </div>

      {/* Heatmap Legend */}
      {dynamicWaterBodies.some(wb => wb.healthScore < 80) && (
        <div className="absolute bottom-20 right-4 military-panel px-3 py-2" style={{ zIndex: 1000 }}>
          <p className="text-xs text-gray-400 mb-2 font-semibold">Bloom Intensity</p>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500 opacity-80"></div>
              <span className="text-xs text-gray-400">High (core)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-orange-500 opacity-60"></div>
              <span className="text-xs text-gray-400">Medium (spread)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-40"></div>
              <span className="text-xs text-gray-400">Low (boundary)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WaterMap;