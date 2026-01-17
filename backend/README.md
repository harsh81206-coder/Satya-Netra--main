# SATYA NETRA - Backend API

Deepfake Detection Backend with Multi-Model Ensemble Pipeline

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

**Note:** For CPU-only PyTorch installation:
```bash
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
```

### 2. Start Server

```bash
uvicorn main:app --reload
```

Or:
```bash
python main.py
```

### 3. Access API

- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health
- **Root:** http://localhost:8000/

## API Endpoints

### Scan Endpoints

- `POST /scan/image` - Scan image for deepfakes
- `POST /scan/video` - Scan video for deepfakes
- `GET /scan/health` - Health check

### Stream Endpoints

- `POST /stream/start` - Start demo stream inference
- `POST /stream/stop` - Stop stream inference
- `GET /stream/status` - Get stream status and last result

## Architecture

### Models

1. **Model-1 (Face Detection)**: MobileNetV2-based binary classifier
2. **Model-2 (Temporal Analysis)**: Frame-to-frame consistency analysis
3. **Model-3 (Artifact Detection)**: OpenCV-based artifact detection
4. **Model-4 (Ensemble)**: Combines all models with weighted scores

### Services

- **InferenceService**: Orchestrates all models
- **AlertService**: Handles alert generation and SMS simulation

### Utils

- **Face Detection**: OpenCV Haar Cascades
- **Image Processing**: Image/video loading and preprocessing

## Demo Features

- **CPU-only**: No GPU required
- **Fallback Models**: Works even if PyTorch models fail to load
- **Sample Frames**: Uses demo frames if webcam unavailable
- **SMS Simulation**: Prints alerts to console (no external API needed)

## Testing

### Test Image Scan

```bash
curl -X POST "http://localhost:8000/scan/image" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test_image.jpg"
```

### Test Video Scan

```bash
curl -X POST "http://localhost:8000/scan/video" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test_video.mp4"
```

### Start Stream

```bash
curl -X POST "http://localhost:8000/stream/start"
```

## Response Format

```json
{
  "success": true,
  "result": {
    "final_score": 0.85,
    "verdict": "FAKE",
    "confidence": 0.70,
    "face_score": 0.90,
    "temporal_score": 0.75,
    "artifact_score": 0.80
  },
  "alert": {
    "alert_triggered": true,
    "alert_id": "ALERT-0001",
    "severity": "HIGH"
  },
  "processing_time_ms": 1234.56
}
```

## Notes for Judges

- **No Backend Auth**: Frontend handles role-based access
- **No Training**: Uses pretrained models and heuristics
- **Graceful Failures**: Always returns valid JSON responses
- **Demo-Safe**: Works offline, no external dependencies
