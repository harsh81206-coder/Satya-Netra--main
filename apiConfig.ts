/**
 * SATYA NETRA - Backend API Configuration
 * Centralized configuration for all backend API calls
 */

export const BACKEND_BASE_URL = "http://localhost:8000";

export const API_ENDPOINTS = {
  SCAN_IMAGE: `${BACKEND_BASE_URL}/scan/image`,
  SCAN_VIDEO: `${BACKEND_BASE_URL}/scan/video`,
  STREAM_START: `${BACKEND_BASE_URL}/stream/start`,
  STREAM_STOP: `${BACKEND_BASE_URL}/stream/stop`,
  STREAM_STATUS: `${BACKEND_BASE_URL}/stream/status`,
  HEALTH: `${BACKEND_BASE_URL}/health`,
} as const;

/**
 * Check if backend is available
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(API_ENDPOINTS.HEALTH);
    return response.ok;
  } catch (error) {
    console.warn('[API] Backend health check failed:', error);
    return false;
  }
}
