// Satellite Data Processing Utilities
// Implements NDWI, NDCI calculations and atmospheric correction logic

export interface SatelliteBands {
  // Sentinel-2 Bands (10m resolution)
  blue: number;      // Band 2 - 496.6nm
  green: number;     // Band 3 - 560.0nm
  red: number;       // Band 4 - 664.5nm
  redEdge1: number;  // Band 5 - 703.9nm
  redEdge2: number;  // Band 6 - 740.2nm
  redEdge3: number;  // Band 7 - 782.8nm
  nir: number;       // Band 8 - 832.8nm
  nirNarrow: number; // Band 8A - 864.7nm
  swir1: number;     // Band 11 - 1613.7nm
  swir2: number;     // Band 12 - 2202.4nm
  
  // Quality indicators
  cloudMask: number; // 0-1, where 1 is clear sky
  aerosolOpticalThickness: number;
  waterVapor: number;
}

export interface WaterQualityMetrics {
  ndwi: number;           // Normalized Difference Water Index
  ndci: number;           // Normalized Difference Chlorophyll Index
  mndwi: number;          // Modified NDWI
  wri: number;            // Water Ratio Index
  awei: number;           // Automated Water Extraction Index
  chlorophyllConcentration: number; // mg/m³
  turbidity: number;      // NTU
  suspendedSolids: number; // mg/L
  waterTemperature: number; // Celsius
  healthScore: number;    // 0-100 composite score
}

/**
 * Atmospheric Correction using DOS (Dark Object Subtraction)
 * Simplified version for demonstration
 */
export function applyAtmosphericCorrection(bands: SatelliteBands): SatelliteBands {
  // Dark object values (typical for clear water scenes)
  const darkObjectValues = {
    blue: 0.02,
    green: 0.015,
    red: 0.01,
    redEdge1: 0.008,
    redEdge2: 0.006,
    redEdge3: 0.005,
    nir: 0.003,
    nirNarrow: 0.003,
    swir1: 0.002,
    swir2: 0.001
  };

  // Apply dark object subtraction
  return {
    ...bands,
    blue: Math.max(0, bands.blue - darkObjectValues.blue),
    green: Math.max(0, bands.green - darkObjectValues.green),
    red: Math.max(0, bands.red - darkObjectValues.red),
    redEdge1: Math.max(0, bands.redEdge1 - darkObjectValues.redEdge1),
    redEdge2: Math.max(0, bands.redEdge2 - darkObjectValues.redEdge2),
    redEdge3: Math.max(0, bands.redEdge3 - darkObjectValues.redEdge3),
    nir: Math.max(0, bands.nir - darkObjectValues.nir),
    nirNarrow: Math.max(0, bands.nirNarrow - darkObjectValues.nirNarrow),
    swir1: Math.max(0, bands.swir1 - darkObjectValues.swir1),
    swir2: Math.max(0, bands.swir2 - darkObjectValues.swir2),
  };
}

/**
 * Cloud Masking - Simple threshold-based approach
 */
export function applyCloudMask(bands: SatelliteBands): SatelliteBands {
  // Cloud detection using multiple criteria
  const cloudThreshold = 0.3;
  const whitenessIndex = (bands.blue + bands.green + bands.red) / 3;
  const ndvi = (bands.nir - bands.red) / (bands.nir + bands.red);
  
  // Enhanced cloud probability
  const cloudProbability = whitenessIndex > cloudThreshold && ndvi < 0.1 ? 1 : 0;
  
  return {
    ...bands,
    cloudMask: cloudProbability
  };
}

/**
 * Calculate Normalized Difference Water Index (NDWI)
 * NDWI = (Green - NIR) / (Green + NIR)
 * Range: -1 to 1, water bodies typically > 0
 */
export function calculateNDWI(bands: SatelliteBands): number {
  const denominator = bands.green + bands.nir;
  if (denominator === 0) return 0;
  
  const ndwi = (bands.green - bands.nir) / denominator;
  return Math.max(-1, Math.min(1, ndwi));
}

/**
 * Calculate Normalized Difference Chlorophyll Index (NDCI)
 * NDCI = (Red Edge - Red) / (Red Edge + Red)
 * Range: -1 to 1, higher values indicate more chlorophyll
 */
export function calculateNDCI(bands: SatelliteBands): number {
  const denominator = bands.redEdge1 + bands.red;
  if (denominator === 0) return 0;
  
  const ndci = (bands.redEdge1 - bands.red) / denominator;
  return Math.max(-1, Math.min(1, ndci));
}

/**
 * Calculate Modified NDWI (MNDWI)
 * MNDWI = (Green - SWIR) / (Green + SWIR)
 * Better for urban water body detection
 */
export function calculateMNDWI(bands: SatelliteBands): number {
  const denominator = bands.green + bands.swir1;
  if (denominator === 0) return 0;
  
  const mndwi = (bands.green - bands.swir1) / denominator;
  return Math.max(-1, Math.min(1, mndwi));
}

/**
 * Calculate Water Ratio Index (WRI)
 * WRI = (Green + Red) / (NIR + SWIR)
 */
export function calculateWRI(bands: SatelliteBands): number {
  const denominator = bands.nir + bands.swir1;
  if (denominator === 0) return 0;
  
  return (bands.green + bands.red) / denominator;
}

/**
 * Calculate Automated Water Extraction Index (AWEI)
 * AWEI = 4 * (Green - SWIR) - (0.25 * NIR + 2.75 * SWIR2)
 */
export function calculateAWEI(bands: SatelliteBands): number {
  return 4 * (bands.green - bands.swir1) - (0.25 * bands.nir + 2.75 * bands.swir2);
}

/**
 * Estimate Chlorophyll Concentration from NDCI
 * Empirical relationship: Chl-a = a * exp(b * NDCI)
 * Coefficients based on NASA SeaWiFS algorithm
 */
export function calculateChlorophyllConcentration(ndci: number): number {
  if (ndci <= 0) return 0;
  
  // Empirical coefficients for inland waters
  const a = 1.2;
  const b = 3.5;
  
  return a * Math.exp(b * ndci);
}

/**
 * Estimate Turbidity from Red band and NDCI
 * Turbidity (NTU) = c0 + c1 * Red + c2 * NDCI
 */
export function calculateTurbidity(bands: SatelliteBands, ndci: number): number {
  const c0 = 0.5;
  const c1 = 150;
  const c2 = 80;
  
  return c0 + c1 * bands.red + c2 * Math.max(0, ndci);
}

/**
 * Estimate Suspended Solids from NIR and Red bands
 * TSS (mg/L) = d0 + d1 * sqrt(NIR * Red)
 */
export function calculateSuspendedSolids(bands: SatelliteBands): number {
  const d0 = 0.1;
  const d1 = 100;
  
  return d0 + d1 * Math.sqrt(bands.nir * bands.red);
}

/**
 * Estimate Water Temperature from Thermal bands
 * Simplified - in reality uses Landsat Band 10/11 or Sentinel-3
 */
export function calculateWaterTemperature(bands: SatelliteBands, ambientTemp: number = 20): number {
  // Simplified model using visible/NIR correlation with temperature
  const tempVariation = (bands.red + bands.nir) * 5;
  return ambientTemp + tempVariation;
}

/**
 * Calculate Composite Water Health Score (0-100)
 * Weighted combination of multiple metrics
 */
export function calculateWaterHealthScore(
  ndwi: number,
  ndci: number,
  chlorophyll: number,
  turbidity: number,
  suspendedSolids: number
): number {
  // Normalize individual metrics to 0-100 scale
  
  // NDWI: Higher is better (water presence)
  const ndwiScore = Math.max(0, Math.min(100, (ndwi + 1) * 50));
  
  // NDCI: Lower is better (less chlorophyll = less algae)
  const ndciScore = Math.max(0, Math.min(100, 100 - (ndci + 1) * 50));
  
  // Chlorophyll: Lower is better (< 10 mg/m³ is good)
  const chlorophyllScore = Math.max(0, Math.min(100, 100 - chlorophyll * 5));
  
  // Turbidity: Lower is better (< 5 NTU is good)
  const turbidityScore = Math.max(0, Math.min(100, 100 - turbidity * 4));
  
  // Suspended Solids: Lower is better (< 10 mg/L is good)
  const suspendedScore = Math.max(0, Math.min(100, 100 - suspendedSolids * 2));
  
  // Weighted average (weights sum to 1.0)
  const weights = {
    ndwi: 0.25,        // Water presence indicator
    ndci: 0.30,        // Algae/chlorophyll indicator
    chlorophyll: 0.20,  // Direct chlorophyll measurement
    turbidity: 0.15,   // Water clarity
    suspended: 0.10    // Particulate matter
  };
  
  const healthScore = 
    ndwiScore * weights.ndwi +
    ndciScore * weights.ndci +
    chlorophyllScore * weights.chlorophyll +
    turbidityScore * weights.turbidity +
    suspendedScore * weights.suspended;
  
  return Math.round(healthScore);
}

/**
 * Process complete satellite data pipeline
 */
export function processSatelliteData(rawBands: SatelliteBands): WaterQualityMetrics {
  // Apply atmospheric correction
  const correctedBands = applyAtmosphericCorrection(rawBands);
  
  // Apply cloud masking
  const maskedBands = applyCloudMask(correctedBands);
  
  // Calculate indices
  const ndwi = calculateNDWI(maskedBands);
  const ndci = calculateNDCI(maskedBands);
  const mndwi = calculateMNDWI(maskedBands);
  const wri = calculateWRI(maskedBands);
  const awei = calculateAWEI(maskedBands);
  
  // Calculate derived parameters
  const chlorophyll = calculateChlorophyllConcentration(ndci);
  const turbidity = calculateTurbidity(maskedBands, ndci);
  const suspendedSolids = calculateSuspendedSolids(maskedBands);
  const waterTemperature = calculateWaterTemperature(maskedBands);
  
  // Calculate composite health score
  const healthScore = calculateWaterHealthScore(
    ndwi, ndci, chlorophyll, turbidity, suspendedSolids
  );
  
  return {
    ndwi,
    ndci,
    mndwi,
    wri,
    awei,
    chlorophyllConcentration: chlorophyll,
    turbidity,
    suspendedSolids,
    waterTemperature,
    healthScore
  };
}

/**
 * Generate mock satellite data for testing
 */
export function generateMockSatelliteData(waterQuality: 'excellent' | 'good' | 'poor' | 'critical'): SatelliteBands {
  const baseValues = {
    excellent: { ndwi: 0.6, ndci: 0.1, chlorophyll: 5, turbidity: 2 },
    good: { ndwi: 0.4, ndci: 0.2, chlorophyll: 15, turbidity: 8 },
    poor: { ndwi: 0.2, ndci: 0.4, chlorophyll: 35, turbidity: 25 },
    critical: { ndwi: 0.1, ndci: 0.6, chlorophyll: 60, turbidity: 50 }
  };
  
  const values = baseValues[waterQuality];
  const noise = () => (Math.random() - 0.5) * 0.1;
  
  return {
    blue: 0.08 + noise(),
    green: 0.12 + noise(),
    red: 0.08 + noise(),
    redEdge1: 0.15 + values.ndci * 0.2 + noise(),
    redEdge2: 0.18 + values.ndci * 0.15 + noise(),
    redEdge3: 0.20 + values.ndci * 0.1 + noise(),
    nir: 0.05 + values.ndwi * 0.3 + noise(),
    nirNarrow: 0.06 + values.ndwi * 0.25 + noise(),
    swir1: 0.03 + noise(),
    swir2: 0.02 + noise(),
    cloudMask: Math.random() > 0.9 ? 1 : 0,
    aerosolOpticalThickness: 0.1 + Math.random() * 0.2,
    waterVapor: 1.5 + Math.random() * 2
  };
}

/**
 * AI Prediction Model for 7-day forecast
 * Simplified time series forecasting
 */
export function predictWaterQuality(
  historicalData: WaterQualityMetrics[],
  daysToPredict: number = 7
): number[] {
  if (historicalData.length < 3) {
    // Default to current trend if insufficient data
    const currentScore = historicalData[historicalData.length - 1]?.healthScore || 50;
    return Array(daysToPredict).fill(currentScore);
  }
  
  // Simple linear regression with seasonal adjustment
  const recentScores = historicalData.slice(-7).map(d => d.healthScore);
  const trend = (recentScores[recentScores.length - 1] - recentScores[0]) / recentScores.length;
  
  // Add seasonal variation (simplified)
  const seasonalAmplitude = 5;
  const seasonalPeriod = 7; // days
  
  const predictions: number[] = [];
  for (let i = 1; i <= daysToPredict; i++) {
    const basePrediction = recentScores[recentScores.length - 1] + (trend * i);
    const seasonalVariation = seasonalAmplitude * Math.sin((2 * Math.PI * i) / seasonalPeriod);
    const randomNoise = (Math.random() - 0.5) * 3;
    
    let prediction = basePrediction + seasonalVariation + randomNoise;
    prediction = Math.max(0, Math.min(100, prediction));
    predictions.push(Math.round(prediction));
  }
  
  return predictions;
}
