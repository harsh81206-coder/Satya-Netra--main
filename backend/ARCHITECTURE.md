# SATYA NETRA - Backend Architecture

## Project Structure

```
backend/
├── api/                    # API endpoints
│   ├── scan.py            # Image/video scanning endpoints
│   └── stream.py          # Live stream endpoints
├── core/                   # Core configuration
├── models/                 # Detection models
│   ├── model_face.py      # Model-1: Face detection (MobileNet)
│   ├── model_temporal.py  # Model-2: Temporal analysis
│   ├── model_artifact.py  # Model-3: Artifact detection (OpenCV)
│   └── ensemble.py        # Model-4: Ensemble combination
├── services/               # Business logic services
│   ├── inference.py       # Inference orchestrator
│   └── alert_service.py   # Alert generation & SMS simulation
├── utils/                  # Utility functions
│   ├── face_detection.py  # Face detection (OpenCV)
│   └── image_processing.py # Image/video loading
├── main.py                # FastAPI application
├── requirements.txt       # Python dependencies
└── README.md             # Documentation
```

## Model Pipeline

### Model-1: Face Detection Model
- **Technology**: MobileNetV2 (PyTorch)
- **Input**: Face region image
- **Output**: `fake_probability` (0-1)
- **Fallback**: Heuristic-based detection if model fails

### Model-2: Temporal Analysis Model
- **Technology**: Statistical analysis
- **Input**: List of frame confidences
- **Output**: `temporal_score` (0-1)
- **Metrics**: Variance, stability, trend, consistency

### Model-3: Artifact Detection Model
- **Technology**: OpenCV image processing
- **Input**: Full image
- **Output**: `artifact_score` (0-1)
- **Metrics**: Blur, edges, compression, frequency domain

### Model-4: Ensemble Model
- **Combines**: All three models
- **Weights**: face=0.5, temporal=0.3, artifact=0.2
- **Output**: `final_score` and `verdict` (REAL/FAKE)

## Inference Flow

### Image Processing
1. Load image from bytes
2. Detect face (OpenCV Haar Cascade)
3. Extract face region
4. Run Model-1 (face detection)
5. Run Model-3 (artifact detection)
6. Combine scores (Model-4 ensemble)
7. Check alert conditions
8. Return results

### Video Processing
1. Load video frames (max 30 frames)
2. Detect face in sample frame
3. For each frame:
   - Extract face region
   - Run Model-1
4. Run Model-2 (temporal analysis on frame scores)
5. Run Model-3 (artifact detection on sample frame)
6. Combine all scores (Model-4 ensemble)
7. Check alert conditions
8. Return results

### Stream Processing
1. Capture frame (webcam or sample)
2. Detect face
3. Extract face region
4. Run all models (same as image)
5. Update stream state
6. Repeat at ~10 FPS

## API Endpoints

### Scan API (`/scan`)
- `POST /scan/image` - Scan image file
- `POST /scan/video` - Scan video file
- `GET /scan/health` - Health check

### Stream API (`/stream`)
- `POST /stream/start` - Start demo stream
- `POST /stream/stop` - Stop stream
- `GET /stream/status` - Get stream status

## Alert System

### Alert Conditions
- `verdict == "FAKE"`
- `confidence > 0.7`
- `final_score > 0.7`

### Alert Actions
- Create alert object
- Simulate SMS send (prints to console)
- Store in alert history

## Demo-Safe Features

1. **Fallback Models**: Works even if PyTorch fails
2. **Sample Frames**: Uses demo frames if webcam unavailable
3. **Graceful Errors**: Always returns valid JSON
4. **No External APIs**: Everything runs locally
5. **CPU-Only**: No GPU required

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
    "artifact_score": 0.80,
    "model_type": "image"
  },
  "alert": {
    "alert_triggered": true,
    "alert_id": "ALERT-0001",
    "severity": "HIGH",
    "sms_sent": true
  },
  "processing_time_ms": 1234.56
}
```

## Key Design Decisions

1. **CPU-Only**: Uses lightweight models (MobileNet) for CPU inference
2. **No Training**: Uses pretrained models + heuristics
3. **Graceful Degradation**: Falls back to heuristics if models fail
4. **Demo-Safe**: No external dependencies that could fail
5. **Clear Comments**: Every function documented for judge explanation
