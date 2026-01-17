/**
 * SATYA NETRA - API Service
 * Handles all backend API calls with error handling
 */

import { API_ENDPOINTS } from '../apiConfig';

export interface ScanImageResponse {
  success: boolean;
  result: {
    final_score: number;
    verdict: 'REAL' | 'FAKE' | 'UNKNOWN';
    confidence: number;
    face_score: number;
    temporal_score: number;
    artifact_score: number;
    model_type: string;
    processing_info?: any;
  };
  alert: {
    alert_triggered: boolean;
    alert_id?: string;
    severity?: string;
    sms_sent?: boolean;
  };
  processing_time_ms: number;
  file_info: {
    filename: string;
    content_type: string;
    size_bytes: number;
  };
}

export interface ScanVideoResponse {
  success: boolean;
  result: {
    final_score: number;
    verdict: 'REAL' | 'FAKE' | 'UNKNOWN';
    confidence: number;
    face_score: number;
    temporal_score: number;
    artifact_score: number;
    frame_count?: number;
    model_type: string;
    processing_info?: any;
  };
  alert: {
    alert_triggered: boolean;
    alert_id?: string;
    severity?: string;
    sms_sent?: boolean;
  };
  processing_time_ms: number;
  file_info: {
    filename: string;
    content_type: string;
    size_bytes: number;
  };
}

export interface StreamStatusResponse {
  active: boolean;
  frame_count: number;
  last_result: {
    final_score: number;
    verdict: 'REAL' | 'FAKE' | 'UNKNOWN';
    confidence: number;
    face_score: number;
    temporal_score: number;
    artifact_score: number;
  } | null;
  elapsed_time_seconds?: number;
  fps?: number;
}

/**
 * Scan image for deepfake detection
 */
export async function scanImage(file: File): Promise<ScanImageResponse> {
  try {
    console.log('[API] scanImage called');
    console.log('[API] URL:', API_ENDPOINTS.SCAN_IMAGE);
    console.log('[API] File:', file.name, file.type, (file.size / 1024).toFixed(2) + 'KB');
    
    const formData = new FormData();
    formData.append('file', file);

    console.log('[API] Sending POST request...');
    const response = await fetch(API_ENDPOINTS.SCAN_IMAGE, {
      method: 'POST',
      body: formData,
    });

    console.log('[API] Response status:', response.status, response.statusText);
    console.log('[API] Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      console.error('[API] Error response:', error);
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log('[API] Response data:', data);
    return data;
  } catch (error) {
    console.error('[API] Error scanning image:', error);
    throw error;
  }
}

/**
 * Scan video for deepfake detection
 */
export async function scanVideo(file: File): Promise<ScanVideoResponse> {
  try {
    console.log('[API] scanVideo called');
    console.log('[API] URL:', API_ENDPOINTS.SCAN_VIDEO);
    console.log('[API] File:', file.name, file.type, (file.size / 1024 / 1024).toFixed(2) + 'MB');
    
    const formData = new FormData();
    formData.append('file', file);

    console.log('[API] Sending POST request...');
    const response = await fetch(API_ENDPOINTS.SCAN_VIDEO, {
      method: 'POST',
      body: formData,
    });

    console.log('[API] Response status:', response.status, response.statusText);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      console.error('[API] Error response:', error);
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log('[API] Response data:', data);
    return data;
  } catch (error) {
    console.error('[API] Error scanning video:', error);
    throw error;
  }
}

/**
 * Start live stream inference
 */
export async function startStream(): Promise<{ success: boolean; message: string; status: string }> {
  try {
    console.log('[API] startStream called');
    console.log('[API] URL:', API_ENDPOINTS.STREAM_START);
    
    const response = await fetch(API_ENDPOINTS.STREAM_START, {
      method: 'POST',
    });

    console.log('[API] Response status:', response.status);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      console.error('[API] Error response:', error);
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log('[API] Stream started:', data);
    return data;
  } catch (error) {
    console.error('[API] Error starting stream:', error);
    throw error;
  }
}

/**
 * Stop live stream inference
 */
export async function stopStream(): Promise<{ success: boolean; message: string; status: string }> {
  try {
    const response = await fetch(API_ENDPOINTS.STREAM_STOP, {
      method: 'POST',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('[API] Error stopping stream:', error);
    throw error;
  }
}

/**
 * Get stream status
 */
export async function getStreamStatus(): Promise<StreamStatusResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.STREAM_STATUS);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      console.error('[API] Stream status error:', error);
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('[API] Error getting stream status:', error);
    throw error;
  }
}
