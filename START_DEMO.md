# SATYA NETRA - Demo Startup Guide

## Quick Start

### Option 1: Manual Start (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### Option 2: Using Startup Scripts

**Backend:**
```bash
cd backend
chmod +x start.sh
./start.sh
```

**Frontend:**
```bash
npm run dev
```

## Access URLs

- **Frontend UI:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

## Demo Flow

1. **Open Frontend:** http://localhost:5173
2. **Login:** Select role (PUBLIC, ANALYST, OPERATOR, ADMIN)
3. **Test Image Upload:**
   - Go to Media Forensics
   - Upload an image file
   - See real AI detection results
4. **Test Video Upload:**
   - Upload a video file (if role allows)
   - See temporal analysis results
5. **Test Live Stream:**
   - Go to Live Feed (OPERATOR/ADMIN only)
   - Click "START STREAM"
   - See real-time detections
6. **Check Alerts:**
   - If FAKE detected with high confidence
   - SMS alert notification appears

## Troubleshooting

### Backend Not Starting
- Check Python version: `python3 --version` (needs 3.8+)
- Install dependencies: `pip install -r requirements.txt`
- Check port 8000 is available

### Frontend Not Starting
- Check Node.js: `node --version` (needs 16+)
- Install dependencies: `npm install`
- Check port 5173 is available

### API Connection Errors
- Verify backend is running: `curl http://localhost:8000/health`
- Check CORS settings in backend
- Verify `apiConfig.ts` has correct URL

## Features to Demo

✅ **Role-Based Access Control**
- Switch roles in sidebar
- See UI adapt to permissions
- Try accessing restricted pages

✅ **Real AI Detection**
- Upload images/videos
- See actual model scores
- View confidence percentages

✅ **Live Stream**
- Start/stop stream
- Real-time detection updates
- Dynamic bounding boxes

✅ **Alert System**
- FAKE detection triggers alerts
- SMS notifications shown
- Alert history displayed

## Notes

- Backend uses CPU-only models (no GPU required)
- All data is processed locally
- No external API calls
- Demo-safe fallbacks included
