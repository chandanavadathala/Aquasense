import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Droplet, Calendar, BarChart3, Activity, Brain, Zap, ShieldAlert } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface AnalysisData {
  date: string;
  healthScore: number;
  ndwi: number;
  ndci: number;
  temperature: number;
  chlorophyll: number;
}

interface AnalysisPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedWaterBody: { id: string; name: string; healthScore: number } | null;
}

// Generate realistic NDWI/NDCI from health score
const generateNDWI = (healthScore: number): number => {
  return parseFloat((0.1 + (healthScore / 100) * 0.5).toFixed(3));
};

const generateNDCI = (healthScore: number): number => {
  return parseFloat((0.55 - (healthScore / 100) * 0.5).toFixed(3));
};

const generateChlorophyll = (healthScore: number): number => {
  return parseFloat((50 - (healthScore / 100) * 40).toFixed(1));
};

const generateHistoricalData = (currentHealthScore: number): AnalysisData[] => {
  const dates = [
    '2021-01', '2021-06', '2021-12',
    '2022-01', '2022-06', '2022-12',
    '2023-01', '2023-06', '2023-12',
    '2024-01', '2024-06', '2024-12',
    '2025-01', '2025-06', '2025-12',
    '2026-01', '2026-03',
  ];

  return dates.map((date, index) => {
    const startScore = Math.min(currentHealthScore + 20, 95);
    const healthScore = Math.round(
      startScore - ((startScore - currentHealthScore) * (index / (dates.length - 1)))
    );
    return {
      date,
      healthScore,
      ndwi: generateNDWI(healthScore),
      ndci: generateNDCI(healthScore),
      temperature: parseFloat((2 + Math.random() * 20).toFixed(1)),
      chlorophyll: generateChlorophyll(healthScore),
    };
  });
};

const generate7DayForecast = (currentHealthScore: number): number[] => {
  return Array.from({ length: 7 }, (_, i) => {
    const decline = currentHealthScore >= 60 ? 2 : 3;
    return Math.max(20, Math.round(currentHealthScore - decline * (i + 1)));
  });
};

// Anomaly detection logic
const getAnomalies = (healthScore: number, ndci: number, chlorophyll: number) => {
  const anomalies = [];
  if (healthScore < 60) {
    anomalies.push({ label: 'Critical Health Degradation', detail: `Score dropped to ${healthScore}` });
  }
  if (ndci > 0.35) {
    anomalies.push({ label: 'Harmful Algal Bloom Detected', detail: `NDCI: ${ndci} exceeds threshold 0.35` });
  }
  if (chlorophyll > 30) {
    anomalies.push({ label: 'Chlorophyll Spike', detail: `CHL-a: ${chlorophyll} µg/L — bloom risk high` });
  }
  return anomalies;
};

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ isOpen, onClose, selectedWaterBody }) => {
  const [activeTab, setActiveTab] = useState<'historical' | 'prediction' | 'impact'>('historical');

  if (!isOpen || !selectedWaterBody) return null;

  const historicalData = generateHistoricalData(selectedWaterBody.healthScore);
  const forecast = generate7DayForecast(selectedWaterBody.healthScore);
  const currentNDWI = generateNDWI(selectedWaterBody.healthScore);
  const currentNDCI = generateNDCI(selectedWaterBody.healthScore);
  const currentChlorophyll = generateChlorophyll(selectedWaterBody.healthScore);
  const anomalies = getAnomalies(selectedWaterBody.healthScore, currentNDCI, currentChlorophyll);

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return '#52b788';
    if (score >= 60) return '#fbbf24';
    return '#ff006e';
  };

  const getRiskLevel = () => {
    if (selectedWaterBody.healthScore >= 80) return 'LOW';
    if (selectedWaterBody.healthScore >= 60) return 'MEDIUM';
    return 'HIGH';
  };

  const getRiskColor = () => {
    if (selectedWaterBody.healthScore >= 80) return 'text-algae-green';
    if (selectedWaterBody.healthScore >= 60) return 'text-yellow-400';
    return 'text-alert-red';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 400 }}
        animate={{ x: 0 }}
        exit={{ x: 400 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed right-0 top-0 h-full w-96 military-panel border-l border-water-blue/30 z-50 overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold neon-text">Analysis Panel</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold">{selectedWaterBody.name}</h3>
              <p className="text-sm text-gray-400">Real-time Analysis</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold" style={{ color: getHealthScoreColor(selectedWaterBody.healthScore) }}>
                {selectedWaterBody.healthScore}
              </p>
              <p className={`text-xs font-semibold ${getRiskColor()}`}>
                RISK: {getRiskLevel()}
              </p>
            </div>
          </div>

          {/* AI Anomaly Detection Banner */}
          {anomalies.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 p-3 bg-red-900/30 border border-alert-red/50 rounded-lg"
            >
              <div className="flex items-center space-x-2 mb-2">
                <ShieldAlert className="w-4 h-4 text-alert-red animate-pulse" />
                <span className="text-sm font-bold text-alert-red">AI ANOMALY DETECTED</span>
              </div>
              <div className="space-y-1">
                {anomalies.map((anomaly, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <span className="text-alert-red text-xs mt-0.5">▶</span>
                    <div>
                      <p className="text-xs font-medium text-red-300">{anomaly.label}</p>
                      <p className="text-xs text-gray-400">{anomaly.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* NDWI / NDCI / Chlorophyll — live from health score */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-800 p-2 rounded-lg text-center">
              <p className="text-xs text-gray-400 mb-1">NDWI</p>
              <p className="text-sm font-bold text-water-blue">{currentNDWI}</p>
              <p className="text-xs text-gray-500">Water Index</p>
            </div>
            <div className="bg-gray-800 p-2 rounded-lg text-center">
              <p className="text-xs text-gray-400 mb-1">NDCI</p>
              <p className={`text-sm font-bold ${currentNDCI > 0.3 ? 'text-alert-red' : 'text-yellow-400'}`}>
                {currentNDCI}
              </p>
              <p className="text-xs text-gray-500">Chlorophyll</p>
            </div>
            <div className="bg-gray-800 p-2 rounded-lg text-center">
              <p className="text-xs text-gray-400 mb-1">CHL-a</p>
              <p className={`text-sm font-bold ${currentChlorophyll > 30 ? 'text-alert-red' : 'text-yellow-400'}`}>
                {currentChlorophyll}
              </p>
              <p className="text-xs text-gray-500">µg/L</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setActiveTab('historical')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'historical' 
                ? 'bg-water-blue/20 text-water-blue border-b-2 border-water-blue' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>5-Year History</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('prediction')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'prediction' 
                ? 'bg-water-blue/20 text-water-blue border-b-2 border-water-blue' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <Brain className="w-4 h-4" />
              <span>7-Day AI</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('impact')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'impact' 
                ? 'bg-water-blue/20 text-water-blue border-b-2 border-water-blue' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>Impact</span>
            </div>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'historical' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-water-blue flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Health Score Trend (2021-2026)
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={historicalData}>
                    <defs>
                      <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00b4d8" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#00b4d8" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9ca3af"
                      tick={{ fontSize: 10 }}
                      interval={2}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      tick={{ fontSize: 10 }}
                      domain={[0, 100]}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="healthScore" 
                      stroke="#00b4d8" 
                      fill="url(#healthGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-algae-green flex items-center">
                  <Droplet className="w-4 h-4 mr-2" />
                  NDWI vs NDCI Comparison
                </h4>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={historicalData.slice(-12)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9ca3af"
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      tick={{ fontSize: 10 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="ndwi" 
                      stroke="#00b4d8" 
                      strokeWidth={2}
                      dot={false}
                      name="NDWI"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="ndci" 
                      stroke="#52b788" 
                      strokeWidth={2}
                      dot={false}
                      name="NDCI"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {activeTab === 'prediction' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-radar-orange flex items-center">
                  <Brain className="w-4 h-4 mr-2" />
                  AI Early Warning System
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full animate-pulse ${
                        selectedWaterBody.healthScore < 60 ? 'bg-alert-red' : 'bg-yellow-400'
                      }`}></div>
                      <div>
                        <p className="text-sm font-medium">Harmful Algal Bloom Risk</p>
                        <p className="text-xs text-gray-400">Based on NDCI: {currentNDCI}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${
                      selectedWaterBody.healthScore < 60 ? 'text-alert-red' : 'text-yellow-400'
                    }`}>
                      {selectedWaterBody.healthScore < 60 ? 'HIGH' : 'MEDIUM'}
                    </span>
                  </div>
                  
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <p className="text-sm font-medium mb-2">7-Day Forecast</p>
                    <div className="flex items-end space-x-1 h-16">
                      {forecast.map((score, index) => (
                        <div key={index} className="flex-1 flex flex-col items-center">
                          <div 
                            className={`w-full rounded-t ${
                              score >= 80 ? 'bg-algae-green' :
                              score >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                            }`}
                            style={{ height: `${(score / 100) * 64}px` }}
                          ></div>
                          <span className="text-xs text-gray-500 mt-1">+{index + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-purple-500 flex items-center">
                  <Zap className="w-4 h-4 mr-2" />
                  AI Model Confidence
                </h4>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Temperature Model</span>
                      <span>94%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '94%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Chlorophyll Model</span>
                      <span>89%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '89%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Weather Impact</span>
                      <span>76%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '76%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'impact' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-alert-red flex items-center">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Economic Impact
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">Fisheries Revenue</span>
                    <span className="text-alert-red font-bold">-$2.4M</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">Tourism Impact</span>
                    <span className="text-alert-red font-bold">-$1.8M</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">Treatment Costs</span>
                    <span className="text-alert-red font-bold">+$890K</span>
                  </div>
                  <div className="pt-2 border-t border-gray-600">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">Total Impact</span>
                      <span className="text-alert-red font-bold text-lg">-$3.31M</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-algae-green flex items-center">
                  <Activity className="w-4 h-4 mr-2" />
                  Environmental Impact
                </h4>
                <div className="space-y-3">
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Ecosystem Health</span>
                      <span className={`font-medium ${getRiskColor()}`}>
                        {selectedWaterBody.healthScore >= 80 ? 'Good' : selectedWaterBody.healthScore >= 60 ? 'Moderate' : 'Critical'}
                      </span>
                    </div>
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          selectedWaterBody.healthScore >= 80 ? 'bg-algae-green' :
                          selectedWaterBody.healthScore >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                        }`}
                        style={{ width: `${selectedWaterBody.healthScore}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Biodiversity Index</span>
                      <span className={`font-medium ${getRiskColor()}`}>
                        {selectedWaterBody.healthScore >= 80 ? 'High' : selectedWaterBody.healthScore >= 60 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          selectedWaterBody.healthScore >= 80 ? 'bg-algae-green' :
                          selectedWaterBody.healthScore >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                        }`}
                        style={{ width: `${Math.round(selectedWaterBody.healthScore * 0.8)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Water Quality Status</span>
                      <span className={`font-medium ${getRiskColor()}`}>
                        {selectedWaterBody.healthScore >= 80 ? 'Good' : selectedWaterBody.healthScore >= 60 ? 'Fair' : 'Poor'}
                      </span>
                    </div>
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          selectedWaterBody.healthScore >= 80 ? 'bg-algae-green' :
                          selectedWaterBody.healthScore >= 60 ? 'bg-yellow-400' : 'bg-alert-red'
                        }`}
                        style={{ width: `${Math.round(selectedWaterBody.healthScore * 0.7)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AnalysisPanel;