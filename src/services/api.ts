// API service for AQUASENSE backend integration

const API_BASE_URL = 'http://localhost:8000';

export interface WaterBody {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  health_score: number;
  ndwi: number;
  ndci: number;
  chlorophyll_concentration: number;
  turbidity: number;
  last_updated: string;
  last_fetch_date?: string;
  is_active: boolean;
}

export interface WaterBodyStatus {
  water_body: WaterBody;
  days_since_last_fetch: number | null;
  needs_update: boolean;
  next_fetch_date?: string;
}

export interface SatelliteFetchRequest {
  water_body_id: number;
  force_update?: boolean;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }

    return response.json();
  }

  // Water Bodies
  async getWaterBodies(): Promise<WaterBody[]> {
    return this.request<WaterBody[]>('/water-bodies');
  }

  async createWaterBody(waterBody: {
    name: string;
    latitude: number;
    longitude: number;
  }): Promise<WaterBody> {
    return this.request<WaterBody>('/water-bodies', {
      method: 'POST',
      body: JSON.stringify(waterBody),
    });
  }

  async getWaterBodyStatus(waterBodyId: number): Promise<WaterBodyStatus> {
    return this.request<WaterBodyStatus>(`/water-body/${waterBodyId}/status`);
  }

  // Satellite Data
  async fetchSatelliteData(request: SatelliteFetchRequest): Promise<{ message: string; water_body_id: number }> {
    return this.request<{ message: string; water_body_id: number }>('/fetch-satellite-data', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Health Check
  async healthCheck(): Promise<{ message: string; version: string }> {
    return this.request<{ message: string; version: string }>('/');
  }
}

export const apiService = new ApiService();
