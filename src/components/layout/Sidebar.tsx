import React, { useState } from 'react';
import { Search, AlertTriangle, Activity, Satellite, Radar, Zap } from 'lucide-react';

interface WaterBody {
  id: string;
  name: string;
  healthScore: number;
  location: string;
  alertLevel: 'low' | 'medium' | 'high';
}

interface SelectedWaterBody {
  id: string;
  name: string;
  healthScore: number;
  lastMonthScore?: number;
  location: string;
  alertLevel: 'low' | 'medium' | 'high';
}

interface SidebarProps {
  waterBodies: SelectedWaterBody[];
  onSearch: (query: string) => Promise<void>;
  onSelect: (id: string | null) => void;
}

const mockAlerts = [
  { id: '1', type: 'Harmful Algal Bloom', location: 'Lake Erie', severity: 'high', time: '2 hours ago' },
  { id: '2', type: 'Temperature Anomaly', location: 'Lake Michigan', severity: 'medium', time: '5 hours ago' },
  { id: '3', type: 'Water Quality Drop', location: 'Lake Superior', severity: 'low', time: '1 day ago' },
];

const Sidebar: React.FC<SidebarProps> = ({ waterBodies, onSearch, onSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWaterBody, setSelectedWaterBody] = useState<string | null>(null);

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-algae-green';
    if (score >= 60) return 'text-yellow-400';
    return 'text-alert-red';
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'alert-glow';
      case 'medium': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getRiskBadge = (score: number) => {
    if (score >= 80) return (
      <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-900/50 text-algae-green border border-algae-green/40">
        LOW
      </span>
    );
    if (score >= 60) return (
      <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-900/50 text-yellow-400 border border-yellow-400/40">
        MEDIUM
      </span>
    );
    return (
      <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-900/50 text-alert-red border border-alert-red/40 animate-pulse">
        HIGH
      </span>
    );
  };

  const getTrendIndicator = (current: number, lastMonth?: number) => {
    if (!lastMonth) return null;
    const diff = current - lastMonth;
    if (diff > 0) return (
      <span className="text-xs text-algae-green font-medium">↑ +{diff} vs last month</span>
    );
    if (diff < 0) return (
      <span className="text-xs text-alert-red font-medium">↓ {diff} vs last month</span>
    );
    return (
      <span className="text-xs text-gray-400 font-medium">→ No change</span>
    );
  };

  return (
    <div className="w-80 h-screen military-panel border-r border-water-blue/30 p-4 overflow-y-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold neon-text mb-2">AQUASENSE</h1>
        <p className="text-xs text-gray-400 mb-4">Powered by NASA & ESA Satellite Data</p>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-water-blue w-4 h-4" />
          <input
            type="text"
            placeholder="Search water bodies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSearch(searchQuery);
            }}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-water-blue/30 rounded-lg text-sm focus:outline-none focus:border-water-blue transition-colors"
          />
        </div>
      </div>

      {/* Mode Toggles */}
      <div className="mb-6 space-y-2">
        <button className="w-full flex items-center justify-between px-3 py-2 bg-gray-800 border border-water-blue/30 rounded-lg hover:bg-gray-700 transition-colors">
          <div className="flex items-center space-x-2">
            <Satellite className="w-4 h-4 text-water-blue" />
            <span className="text-sm">Satellite Mode</span>
          </div>
          <div className="w-2 h-2 bg-water-blue rounded-full animate-pulse"></div>
        </button>
        
        <button className="w-full flex items-center justify-between px-3 py-2 bg-gray-800 border border-radar-orange/30 rounded-lg hover:bg-gray-700 transition-colors">
          <div className="flex items-center space-x-2">
            <Radar className="w-4 h-4 text-radar-orange" />
            <span className="text-sm">Sentinel-1 Radar</span>
          </div>
          <div className="w-2 h-2 bg-radar-orange rounded-full"></div>
        </button>
        
        <button className="w-full flex items-center justify-between px-3 py-2 bg-gray-800 border border-purple-500/30 rounded-lg hover:bg-gray-700 transition-colors">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-purple-500" />
            <span className="text-sm">Super-Resolution</span>
          </div>
          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
        </button>
      </div>

      {/* Recent Alerts */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-alert-red" />
          Recent Alerts
        </h2>
        <div className="space-y-2">
          {mockAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-3 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className={`text-sm font-medium ${getAlertSeverityColor(alert.severity)}`}>
                    {alert.type}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{alert.location}</p>
                </div>
                <span className="text-xs text-gray-500">{alert.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Water Bodies List */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center">
          <Activity className="w-5 h-5 mr-2 text-water-blue" />
          Monitored Water Bodies
        </h2>
        <div className="space-y-2">
          {waterBodies.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">Search for a lake to begin monitoring</p>
          ) : (
            waterBodies
              .filter(wb => wb.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((waterBody) => (
                <div
                  key={waterBody.id}
                  onClick={() => {
                    setSelectedWaterBody(waterBody.id);
                    onSelect(waterBody.id);
                  }}
                  className={`p-3 bg-gray-800 border rounded-lg hover:bg-gray-700 transition-colors cursor-pointer ${
                    selectedWaterBody === waterBody.id ? 'border-water-blue' : 'border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-medium">{waterBody.name}</h3>
                    <span className={`text-lg font-bold ${getHealthScoreColor(waterBody.healthScore)}`}>
                      {waterBody.healthScore}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-400">{waterBody.location}</p>
                    {getRiskBadge(waterBody.healthScore)}
                  </div>
                  {/* Trend Indicator */}
                  <div className="mb-2">
                    {getTrendIndicator(waterBody.healthScore, waterBody.lastMonthScore)}
                  </div>
                  <div className="mt-1 flex items-center space-x-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          waterBody.healthScore >= 80 ? 'bg-algae-green' :
                          waterBody.healthScore >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                        }`}
                        style={{ width: `${waterBody.healthScore}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-400">Health</span>
                  </div>
                </div>
              ))
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <h3 className="text-sm font-semibold mb-3 text-gray-400">Health Score Legend</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-algae-green rounded-full"></div>
            <span className="text-xs text-gray-400">80-100: Excellent</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
            <span className="text-xs text-gray-400">60-79: Good</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-alert-red rounded-full"></div>
            <span className="text-xs text-gray-400">0-59: Critical</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;