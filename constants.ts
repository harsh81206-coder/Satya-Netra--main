import { Alert, DetectionLog } from './types';

export const MOCK_ALERTS: Alert[] = [
  { id: '1', timestamp: '10:42:05', severity: 'CRITICAL', message: 'Deepfake signature match in Stream A (Confidence 98%)', location: 'Server US-East', status: 'NEW' },
  { id: '2', timestamp: '10:38:12', severity: 'WARNING', message: 'Audio frequency anomaly detected in Upload #4492', location: 'Upload Node', status: 'ACKNOWLEDGED' },
  { id: '3', timestamp: '10:15:00', severity: 'INFO', message: 'Daily system integrity scan completed. Integrity 99.9%.', location: 'Local', status: 'RESOLVED' },
  { id: '4', timestamp: '09:55:23', severity: 'CRITICAL', message: 'Unauthorized API access attempt blocked from IP 192.168.x.x', location: 'Gateway 02', status: 'RESOLVED' },
  { id: '5', timestamp: '09:40:11', severity: 'WARNING', message: 'Model B latency exceeding threshold (200ms)', location: 'Inference Engine', status: 'NEW' },
];

export const MOCK_LOGS: DetectionLog[] = [
  { id: '101', timestamp: '10:42:01', type: 'DEEPFAKE_VIDEO', confidence: 98.4, source: 'Cam-01 (Lobby)' },
  { id: '102', timestamp: '10:41:45', type: 'FACE_SWAP', confidence: 87.2, source: 'Cam-04 (Server Room)' },
  { id: '103', timestamp: '10:35:12', type: 'DEEPFAKE_AUDIO', confidence: 91.0, source: 'Media Analysis' },
  { id: '104', timestamp: '10:30:22', type: 'FACE_SWAP', confidence: 64.5, source: 'Cam-02 (Street)' },
  { id: '105', timestamp: '10:28:10', type: 'DEEPFAKE_VIDEO', confidence: 99.1, source: 'Cam-01 (Lobby)' },
];

export const CHART_DATA_ACCURACY = [
  { time: '00:00', accuracy: 85, latency: 120 },
  { time: '04:00', accuracy: 88, latency: 110 },
  { time: '08:00', accuracy: 87, latency: 130 },
  { time: '12:00', accuracy: 92, latency: 90 },
  { time: '16:00', accuracy: 94, latency: 85 },
  { time: '20:00', accuracy: 91, latency: 95 },
  { time: '24:00', accuracy: 95, latency: 80 },
];

export const CHART_DATA_THREATS = [
  { name: 'Video Swap', value: 45, fill: '#00FF9C' },
  { name: 'Audio Clone', value: 30, fill: '#00F0FF' },
  { name: 'Lip Sync', value: 15, fill: '#FFB800' },
  { name: 'Gen AI', value: 10, fill: '#FF003C' },
];

export const MOCK_CAMERAS = [
    { id: 'CAM-01', location: 'Main Lobby', status: 'ACTIVE', threats: 2 },
    { id: 'CAM-02', location: 'Street View', status: 'ACTIVE', threats: 0 },
    { id: 'CAM-03', location: 'Server Room', status: 'WARNING', threats: 1 },
    { id: 'CAM-04', location: 'Elevator B', status: 'ACTIVE', threats: 0 },
];

export const MOCK_MODELS = [
    { name: 'Satya-Vision V4', type: 'Visual', status: 'Online', accuracy: '98.4%', latency: '12ms', version: '4.2.1' },
    { name: 'Echo-Guard', type: 'Audio', status: 'Processing', accuracy: '94.1%', latency: '45ms', version: '2.0.5' },
    { name: 'Lip-Sync Pro', type: 'Hybrid', status: 'Online', accuracy: '91.2%', latency: '24ms', version: '1.8.0' },
    { name: 'Gen-Artifact', type: 'Static', status: 'Offline', accuracy: '88.5%', latency: '0ms', version: '1.0.2' },
];

export const THEME_COLORS = {
  green: {
    primary: '#00FF9C',
    bg: 'bg-emerald-950/30',
    border: 'border-[#00FF9C]/50',
    text: 'text-[#00FF9C]',
    shadow: 'shadow-[#00FF9C]/20',
    accent: 'emerald'
  },
  blue: {
    primary: '#00F0FF',
    bg: 'bg-cyan-950/30',
    border: 'border-[#00F0FF]/50',
    text: 'text-[#00F0FF]',
    shadow: 'shadow-[#00F0FF]/20',
    accent: 'cyan'
  },
  amber: {
    primary: '#FFB800',
    bg: 'bg-amber-950/30',
    border: 'border-[#FFB800]/50',
    text: 'text-[#FFB800]',
    shadow: 'shadow-[#FFB800]/20',
    accent: 'amber'
  }
};
