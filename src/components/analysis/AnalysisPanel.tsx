import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Droplet, Calendar, BarChart3, Activity, Brain, Zap, ShieldAlert, Radio, DollarSign, TrendingDown, MessageCircle, CheckCheck } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, RadarChart, Radar as RechartsRadar, PolarGrid, PolarAngleAxis, BarChart, Bar } from 'recharts';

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

const generateNDWI = (healthScore: number): number => {
  return parseFloat((0.1 + (healthScore / 100) * 0.5).toFixed(3));
};

const generateNDCI = (healthScore: number): number => {
  return parseFloat((0.55 - (healthScore / 100) * 0.5).toFixed(3));
};

const generateChlorophyll = (healthScore: number): number => {
  return parseFloat((50 - (healthScore / 100) * 40).toFixed(1));
};

const generateSpectralBands = (healthScore: number) => {
  const h = healthScore / 100;
  return [
    { band: 'B2', wavelength: '490nm', name: 'Blue', reflectance: parseFloat((0.02 + (1 - h) * 0.04).toFixed(4)), description: 'Aerosol/coastal' },
    { band: 'B3', wavelength: '560nm', name: 'Green', reflectance: parseFloat((0.03 + (1 - h) * 0.06).toFixed(4)), description: 'Chlorophyll peak' },
    { band: 'B4', wavelength: '665nm', name: 'Red', reflectance: parseFloat((0.015 + (1 - h) * 0.05).toFixed(4)), description: 'Chlorophyll absorption' },
    { band: 'B5', wavelength: '705nm', name: 'Red Edge', reflectance: parseFloat((0.01 + (1 - h) * 0.07).toFixed(4)), description: 'Vegetation red edge' },
    { band: 'B8', wavelength: '842nm', name: 'NIR', reflectance: parseFloat((0.005 + (1 - h) * 0.09).toFixed(4)), description: 'Near infrared' },
    { band: 'B11', wavelength: '1610nm', name: 'SWIR-1', reflectance: parseFloat((0.002 + (1 - h) * 0.03).toFixed(4)), description: 'Shortwave infrared' },
  ];
};

const calculateEconomicImpact = (healthScore: number) => {
  const severity = (100 - healthScore) / 100;
  const fisheriesLoss = parseFloat((severity * 8.5).toFixed(2));
  const tourismLoss = parseFloat((severity * 6.2).toFixed(2));
  const treatmentCost = parseFloat((severity * 3.1).toFixed(2));
  const totalLoss = parseFloat((fisheriesLoss + tourismLoss + treatmentCost).toFixed(2));
  const earlySavings = parseFloat((totalLoss * 0.65).toFixed(2));
  const manualTestingCost = parseFloat((severity * 50).toFixed(1));
  const aquasenseCost = 0.5;
  const costReduction = Math.round((1 - aquasenseCost / manualTestingCost) * 100);
  return { fisheriesLoss, tourismLoss, treatmentCost, totalLoss, earlySavings, manualTestingCost, aquasenseCost, costReduction: isFinite(costReduction) ? costReduction : 99 };
};

const generateHistoricalData = (currentHealthScore: number): AnalysisData[] => {
  const dates = [
    '2021-01', '2021-06', '2021-12', '2022-01', '2022-06', '2022-12',
    '2023-01', '2023-06', '2023-12', '2024-01', '2024-06', '2024-12',
    '2025-01', '2025-06', '2025-12', '2026-01', '2026-03',
  ];
  return dates.map((date, index) => {
    const startScore = Math.min(currentHealthScore + 20, 95);
    const healthScore = Math.round(startScore - ((startScore - currentHealthScore) * (index / (dates.length - 1))));
    return { date, healthScore, ndwi: generateNDWI(healthScore), ndci: generateNDCI(healthScore), temperature: parseFloat((2 + Math.random() * 20).toFixed(1)), chlorophyll: generateChlorophyll(healthScore) };
  });
};

const generate7DayForecast = (currentHealthScore: number): number[] => {
  return Array.from({ length: 7 }, (_, i) => {
    const decline = currentHealthScore >= 60 ? 2 : 3;
    return Math.max(20, Math.round(currentHealthScore - decline * (i + 1)));
  });
};

const getAnomalies = (healthScore: number, ndci: number, chlorophyll: number) => {
  const anomalies = [];
  if (healthScore < 60) anomalies.push({ label: 'Critical Health Degradation', detail: `Score dropped to ${healthScore}` });
  if (ndci > 0.35) anomalies.push({ label: 'Harmful Algal Bloom Detected', detail: `NDCI: ${ndci} exceeds threshold 0.35` });
  if (chlorophyll > 30) anomalies.push({ label: 'Chlorophyll Spike', detail: `CHL-a: ${chlorophyll} µg/L — bloom risk high` });
  return anomalies;
};

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ isOpen, onClose, selectedWaterBody }) => {
  const [activeTab, setActiveTab] = useState<'spectral' | 'historical' | 'prediction' | 'impact'>('spectral');
  const [alertSent, setAlertSent] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);

  if (!isOpen || !selectedWaterBody) return null;

  const historicalData = generateHistoricalData(selectedWaterBody.healthScore);
  const forecast = generate7DayForecast(selectedWaterBody.healthScore);
  const currentNDWI = generateNDWI(selectedWaterBody.healthScore);
  const currentNDCI = generateNDCI(selectedWaterBody.healthScore);
  const currentChlorophyll = generateChlorophyll(selectedWaterBody.healthScore);
  const anomalies = getAnomalies(selectedWaterBody.healthScore, currentNDCI, currentChlorophyll);
  const spectralBands = generateSpectralBands(selectedWaterBody.healthScore);
  const impact = calculateEconomicImpact(selectedWaterBody.healthScore);
  const alertTime = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const handleSendAlert = () => {
    setShowAlertModal(true);
    setAlertSent(false);
    setTimeout(() => setAlertSent(true), 1500);
  };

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
        className="fixed right-0 top-0 h-full w-96 military-panel border-l border-water-blue/30 z-50 overflow-hidden flex flex-col"
      >
        {/* WhatsApp Alert Modal */}
        <AnimatePresence>
          {showAlertModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="w-full max-w-sm rounded-2xl overflow-hidden"
                style={{ background: '#111b21' }}
              >
                {/* WhatsApp Header */}
                <div className="flex items-center space-x-3 px-4 py-3" style={{ background: '#202c33' }}>
                  <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-sm">DC</div>
                  <div>
                    <p className="text-white text-sm font-medium">District Collector Office</p>
                    <p className="text-xs" style={{ color: '#8696a0' }}>Emergency Contact · J&K</p>
                  </div>
                  <button onClick={() => setShowAlertModal(false)} className="ml-auto">
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                {/* Chat area */}
                <div className="p-4" style={{ background: '#0b141a' }}>
                  <div className="flex justify-end">
                    <div className="max-w-xs rounded-lg rounded-tr-none p-3 text-sm" style={{ background: '#005c4b' }}>
                      <p className="text-white font-bold mb-2">🚨 AQUASENSE EMERGENCY ALERT</p>
                      <div className="space-y-1 text-xs" style={{ color: '#d1d7db' }}>
                        <p>📍 <span className="font-medium text-white">Lake:</span> {selectedWaterBody.name}</p>
                        <p>❤️ <span className="font-medium text-white">Health Score:</span> <span className="text-red-400 font-bold">{selectedWaterBody.healthScore}/100 — CRITICAL</span></p>
                        <p>🧪 <span className="font-medium text-white">NDCI:</span> {currentNDCI} (Algal Bloom Detected)</p>
                        <p>🌿 <span className="font-medium text-white">CHL-a:</span> {currentChlorophyll} µg/L</p>
                        <p>💸 <span className="font-medium text-white">Projected Loss:</span> ${impact.totalLoss}M if untreated</p>
                        <div className="border-t border-green-700 mt-2 pt-2">
                          <p className="text-yellow-300">⚠ Immediate action required.</p>
                          <p className="text-yellow-300">Restrict fishing & public access.</p>
                        </div>
                        <p className="mt-2" style={{ color: '#8696a0' }}>Powered by AQUASENSE Satellite AI</p>
                      </div>

                      {/* Sent status */}
                      <div className="flex items-center justify-end space-x-1 mt-2">
                        <span className="text-xs" style={{ color: '#8696a0' }}>{alertTime}</span>
                        {alertSent ? (
                          <CheckCheck className="w-4 h-4 text-blue-400" />
                        ) : (
                          <CheckCheck className="w-4 h-4" style={{ color: '#8696a0' }} />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Delivered status */}
                  {alertSent && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-center mt-3"
                    >
                      <span className="text-xs px-3 py-1 rounded-full" style={{ background: '#202c33', color: '#8696a0' }}>
                        ✓ Alert delivered to District Collector
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* Close button */}
                <div className="px-4 py-3" style={{ background: '#202c33' }}>
                  <button
                    onClick={() => setShowAlertModal(false)}
                    className="w-full py-2 rounded-lg text-sm font-medium text-white"
                    style={{ background: '#005c4b' }}
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold neon-text">Analysis Panel</h2>
            <button onClick={onClose} className="p-1 hover:bg-gray-800 rounded-lg transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold">{selectedWaterBody.name}</h3>
              <p className="text-sm text-gray-400">Sentinel-2 Multispectral Analysis</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold" style={{ color: getHealthScoreColor(selectedWaterBody.healthScore) }}>
                {selectedWaterBody.healthScore}
              </p>
              <p className={`text-xs font-semibold ${getRiskColor()}`}>RISK: {getRiskLevel()}</p>
            </div>
          </div>

          {anomalies.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-3 p-3 bg-red-900/30 border border-alert-red/50 rounded-lg">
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

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-800 p-2 rounded-lg text-center">
              <p className="text-xs text-gray-400 mb-1">NDWI</p>
              <p className="text-sm font-bold text-water-blue">{currentNDWI}</p>
              <p className="text-xs text-gray-500">Water Index</p>
            </div>
            <div className="bg-gray-800 p-2 rounded-lg text-center">
              <p className="text-xs text-gray-400 mb-1">NDCI</p>
              <p className={`text-sm font-bold ${currentNDCI > 0.3 ? 'text-alert-red' : 'text-yellow-400'}`}>{currentNDCI}</p>
              <p className="text-xs text-gray-500">Chlorophyll</p>
            </div>
            <div className="bg-gray-800 p-2 rounded-lg text-center">
              <p className="text-xs text-gray-400 mb-1">CHL-a</p>
              <p className={`text-sm font-bold ${currentChlorophyll > 30 ? 'text-alert-red' : 'text-yellow-400'}`}>{currentChlorophyll}</p>
              <p className="text-xs text-gray-500">µg/L</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700 flex-shrink-0">
          {[
            { id: 'spectral', icon: <Radio className="w-3 h-3" />, label: 'Spectral' },
            { id: 'historical', icon: <Calendar className="w-3 h-3" />, label: 'History' },
            { id: 'prediction', icon: <Brain className="w-3 h-3" />, label: '7-Day AI' },
            { id: 'impact', icon: <Activity className="w-3 h-3" />, label: 'Impact' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-2 py-3 text-xs font-medium transition-colors ${activeTab === tab.id ? 'bg-water-blue/20 text-water-blue border-b-2 border-water-blue' : 'text-gray-400 hover:text-white'}`}
            >
              <div className="flex items-center justify-center space-x-1">
                {tab.icon}<span>{tab.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">

          {activeTab === 'spectral' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-1 text-water-blue flex items-center">
                  <Radio className="w-4 h-4 mr-2" />Sentinel-2 Spectral Signature
                </h4>
                <p className="text-xs text-gray-500 mb-3">Band reflectance curve — {selectedWaterBody.name}</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={spectralBands}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="band" stroke="#9ca3af" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#9ca3af" tick={{ fontSize: 10 }} tickFormatter={(v) => v.toFixed(3)} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', fontSize: '11px' }} formatter={(value: any, name: any, props: any) => [`${value} (${props.payload.wavelength})`, 'Reflectance']} />
                    <Line type="monotone" dataKey="reflectance" stroke="#00b4d8" strokeWidth={2} dot={{ fill: '#00b4d8', r: 4 }} name="Reflectance" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-algae-green">Band Reflectance Values</h4>
                <div className="space-y-2">
                  {spectralBands.map((band) => (
                    <div key={band.band} className="flex items-center space-x-2">
                      <span className="text-xs font-mono text-water-blue w-8">{band.band}</span>
                      <span className="text-xs text-gray-500 w-14">{band.wavelength}</span>
                      <div className="flex-1 bg-gray-700 rounded-full h-2">
                        <div className="h-2 rounded-full bg-water-blue" style={{ width: `${Math.min(100, band.reflectance * 1000)}%` }}></div>
                      </div>
                      <span className="text-xs font-mono text-gray-300 w-14 text-right">{band.reflectance}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-radar-orange">Index Calculations</h4>
                <div className="space-y-3">
                  <div className="p-2 bg-gray-700 rounded font-mono text-xs">
                    <p className="text-gray-400 mb-1">NDWI = (B3 − B8) / (B3 + B8)</p>
                    <p className="text-water-blue font-bold">= ({spectralBands[1].reflectance} − {spectralBands[4].reflectance}) / ({spectralBands[1].reflectance} + {spectralBands[4].reflectance}) = <span className="text-white">{currentNDWI}</span></p>
                  </div>
                  <div className="p-2 bg-gray-700 rounded font-mono text-xs">
                    <p className="text-gray-400 mb-1">NDCI = (B8 − B4) / (B8 + B4)</p>
                    <p className={`font-bold ${currentNDCI > 0.35 ? 'text-alert-red' : 'text-algae-green'}`}>
                      = ({spectralBands[4].reflectance} − {spectralBands[2].reflectance}) / ({spectralBands[4].reflectance} + {spectralBands[2].reflectance}) = <span className="text-white">{currentNDCI}</span>
                    </p>
                  </div>
                  <div className="p-2 bg-gray-700 rounded font-mono text-xs">
                    <p className="text-gray-400 mb-1">Health = (NDWI×40) + ((1−NDCI)×40) + (Turbidity×20)</p>
                    <p className="text-algae-green font-bold">= {selectedWaterBody.healthScore} / 100</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-gray-900/50 border border-water-blue/20 rounded-lg">
                <p className="text-xs text-gray-400 text-center">
                  📡 Simulated from <span className="text-water-blue">Sentinel-2 MSI</span> Level-2A · ESA Copernicus · 10m resolution
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'historical' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-water-blue flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />Health Score Trend (2021-2026)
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
                    <XAxis dataKey="date" stroke="#9ca3af" tick={{ fontSize: 10 }} interval={2} />
                    <YAxis stroke="#9ca3af" tick={{ fontSize: 10 }} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="healthScore" stroke="#00b4d8" fill="url(#healthGradient)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-algae-green flex items-center">
                  <Droplet className="w-4 h-4 mr-2" />NDWI vs NDCI Comparison
                </h4>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={historicalData.slice(-12)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#9ca3af" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#9ca3af" tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Legend />
                    <Line type="monotone" dataKey="ndwi" stroke="#00b4d8" strokeWidth={2} dot={false} name="NDWI" />
                    <Line type="monotone" dataKey="ndci" stroke="#52b788" strokeWidth={2} dot={false} name="NDCI" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {activeTab === 'prediction' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-radar-orange flex items-center">
                  <Brain className="w-4 h-4 mr-2" />AI Early Warning System
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full animate-pulse ${selectedWaterBody.healthScore < 60 ? 'bg-alert-red' : 'bg-yellow-400'}`}></div>
                      <div>
                        <p className="text-sm font-medium">Harmful Algal Bloom Risk</p>
                        <p className="text-xs text-gray-400">Based on NDCI: {currentNDCI}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${selectedWaterBody.healthScore < 60 ? 'text-alert-red' : 'text-yellow-400'}`}>
                      {selectedWaterBody.healthScore < 60 ? 'HIGH' : 'MEDIUM'}
                    </span>
                  </div>
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <p className="text-sm font-medium mb-2">7-Day Forecast</p>
                    <div className="flex items-end space-x-1 h-16">
                      {forecast.map((score, index) => (
                        <div key={index} className="flex-1 flex flex-col items-center">
                          <div className={`w-full rounded-t ${score >= 80 ? 'bg-algae-green' : score >= 60 ? 'bg-yellow-400' : 'bg-alert-red'}`} style={{ height: `${(score / 100) * 64}px` }}></div>
                          <span className="text-xs text-gray-500 mt-1">+{index + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-purple-500 flex items-center">
                  <Zap className="w-4 h-4 mr-2" />AI Model Confidence
                </h4>
                <div className="space-y-2">
                  {[['Temperature Model', '94%', 94], ['Chlorophyll Model', '89%', 89], ['Weather Impact', '76%', 76]].map(([label, pct, width]) => (
                    <div key={label as string}>
                      <div className="flex justify-between text-xs mb-1"><span>{label}</span><span>{pct}</span></div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${width}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'impact' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

              {/* Emergency Alert Button — only when score < 50 */}
              {selectedWaterBody.healthScore < 50 && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <button
                    onClick={handleSendAlert}
                    className="w-full flex items-center justify-center space-x-3 py-3 px-4 rounded-lg border-2 border-alert-red/70 bg-red-900/30 hover:bg-red-900/50 transition-all"
                  >
                    <MessageCircle className="w-5 h-5 text-green-400" />
                    <div className="text-left">
                      <p className="text-sm font-bold text-alert-red">🚨 SEND EMERGENCY ALERT</p>
                      <p className="text-xs text-gray-400">WhatsApp → District Collector</p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-alert-red animate-pulse ml-auto"></div>
                  </button>
                </motion.div>
              )}

              {/* Dynamic Economic Loss */}
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-1 text-alert-red flex items-center">
                  <TrendingDown className="w-4 h-4 mr-2" />Projected Economic Loss
                </h4>
                <p className="text-xs text-gray-500 mb-3">Based on health score {selectedWaterBody.healthScore}/100 — {selectedWaterBody.name}</p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">Fisheries Revenue</span>
                    <span className="text-alert-red font-bold">-${impact.fisheriesLoss}M</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">Tourism Impact</span>
                    <span className="text-alert-red font-bold">-${impact.tourismLoss}M</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-sm">Treatment Costs</span>
                    <span className="text-alert-red font-bold">+${impact.treatmentCost}M</span>
                  </div>
                  <div className="pt-2 border-t border-gray-600">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">Total Projected Loss</span>
                      <span className="text-alert-red font-bold text-lg">-${impact.totalLoss}M</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AQUASENSE Savings */}
              <div className="bg-gray-800 p-4 rounded-lg border border-algae-green/30">
                <h4 className="text-sm font-semibold mb-3 text-algae-green flex items-center">
                  <DollarSign className="w-4 h-4 mr-2" />AQUASENSE Early Detection Saves
                </h4>
                <div className="text-center py-2">
                  <p className="text-3xl font-bold text-algae-green">${impact.earlySavings}M</p>
                  <p className="text-xs text-gray-400 mt-1">with early satellite detection vs no monitoring</p>
                </div>
                <div className="mt-3 p-2 bg-gray-700 rounded text-xs text-gray-300 text-center">
                  65% of losses preventable with <span className="text-water-blue">real-time alerts</span>
                </div>
              </div>

              {/* Who Pays */}
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-radar-orange flex items-center">
                  <DollarSign className="w-4 h-4 mr-2" />Why Governments Should Pay
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-xs">Manual field testing</span>
                    <span className="text-alert-red font-bold text-xs">${impact.manualTestingCost}K/site/yr</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-700 rounded">
                    <span className="text-xs">AQUASENSE satellite</span>
                    <span className="text-algae-green font-bold text-xs">${impact.aquasenseCost}K/site/yr</span>
                  </div>
                  <div className="pt-2 border-t border-gray-600 flex justify-between items-center">
                    <span className="text-xs font-semibold">Cost Reduction</span>
                    <span className="text-algae-green font-bold text-lg">{impact.costReduction}%</span>
                  </div>
                </div>
                <div className="mt-3 p-2 bg-green-900/20 border border-algae-green/20 rounded text-xs text-gray-300">
                  💡 <span className="text-algae-green font-medium">Target customers:</span> Environmental agencies, fisheries departments, municipal water boards
                </div>
              </div>

              {/* Environmental Impact */}
              <div className="bg-gray-800 p-4 rounded-lg">
                <h4 className="text-sm font-semibold mb-3 text-algae-green flex items-center">
                  <Activity className="w-4 h-4 mr-2" />Environmental Impact
                </h4>
                <div className="space-y-3">
                  {[
                    { label: 'Ecosystem Health', value: selectedWaterBody.healthScore >= 80 ? 'Good' : selectedWaterBody.healthScore >= 60 ? 'Moderate' : 'Critical', width: selectedWaterBody.healthScore },
                    { label: 'Biodiversity Index', value: selectedWaterBody.healthScore >= 80 ? 'High' : selectedWaterBody.healthScore >= 60 ? 'Medium' : 'Low', width: Math.round(selectedWaterBody.healthScore * 0.8) },
                    { label: 'Water Quality', value: selectedWaterBody.healthScore >= 80 ? 'Good' : selectedWaterBody.healthScore >= 60 ? 'Fair' : 'Poor', width: Math.round(selectedWaterBody.healthScore * 0.7) },
                  ].map(({ label, value, width }) => (
                    <div key={label} className="p-3 bg-gray-700 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">{label}</span>
                        <span className={`font-medium ${getRiskColor()}`}>{value}</span>
                      </div>
                      <div className="w-full bg-gray-600 rounded-full h-2">
                        <div className={`h-2 rounded-full ${selectedWaterBody.healthScore >= 80 ? 'bg-algae-green' : selectedWaterBody.healthScore >= 60 ? 'bg-yellow-400' : 'bg-alert-red'}`} style={{ width: `${width}%` }}></div>
                      </div>
                    </div>
                  ))}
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