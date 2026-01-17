# SATYA NETRA - Quick Start Guide

## 🚀 Connect Frontend & Backend

### Option 1: Automated Script (Recommended)

```bash
chmod +x connect.sh
./connect.sh
```

This will:
- Check ports availability
- Create virtual environment if needed
- Install dependencies
- Start both servers
- Verify connectivity

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend

# Create virtual environment (first time only)
python3 -m venv venv
source venv/bin/activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Start server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
# Install dependencies (first time only)
npm install

# Start dev server
npm run dev
```

## ✅ Verify Connection

1. **Backend Health Check:**
   ```bash
   curl http://localhost:8000/health
   ```
   Should return: `{"status":"healthy","service":"SATYA NETRA","models":"loaded"}`

2. **Open Frontend:**
   - Browser: http://localhost:8000
   - Check browser console (F12) for `[App] Backend connected successfully`

3. **Test API:**
   - Open http://localhost:8000/docs
   - Try the `/health` endpoint
   - Should see Swagger UI

## 🔍 Troubleshooting

### Backend Not Starting

**Issue:** `ModuleNotFoundError` or import errors
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

**Issue:** Port 8000 already in use
```bash
# Find process using port 8000
lsof -i :8000
# Kill it
kill -9 <PID>
```

### Frontend Not Starting

**Issue:** Port 5173 already in use
```bash
# Find process using port 5173
lsof -i :5173
# Kill it
kill -9 <PID>
```

**Issue:** `npm install` fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Connection Issues

**Check Browser Console:**
- Open DevTools (F12)
- Look for CORS errors
- Check Network tab for failed requests

**Verify Backend:**
```bash
curl http://localhost:8000/health
```

**Check Backend Logs:**
```bash
# If using connect.sh
tail -f backend.log

# If running manually, check terminal output
```

## 📋 Connection Checklist

- [ ] Backend running on http://localhost:8000
- [ ] Frontend running on http://localhost:5173
- [ ] Backend health check returns success
- [ ] Browser console shows "Backend connected successfully"
- [ ] No CORS errors in browser console
- [ ] Can upload image and see results
- [ ] Can start stream and see detections

## 🎯 Test the Connection

1. **Login:**
   - Open http://localhost:5173
   - Click "INITIATE SYSTEM"
   - Select role (e.g., OPERATOR)
   - Click "ESTABLISH LINK"

2. **Test Image Upload:**
   - Go to "MEDIA FORENSICS"
   - Click "SELECT FILE"
   - Choose an image
   - Wait for processing
   - **Should see real detection results from backend**

3. **Test Live Stream:**
   - Go to "LIVE FEED" (OPERATOR/ADMIN only)
   - Click "START STREAM"
   - **Should see real-time detections updating**

4. **Check Console:**
   - Open browser DevTools (F12)
   - Look for `[API]` logs showing API calls
   - Check Network tab for requests to `localhost:8000`

## 🐛 Debug Mode

The frontend includes extensive logging:

- `[API]` - All API service calls
- `[MediaUpload]` - File upload operations  
- `[LiveStream]` - Stream operations
- `[App]` - Application events

Check browser console to see the full data flow.

## 📞 Need Help?

1. Check `DEBUG_GUIDE.md` for detailed debugging steps
2. Check backend logs for errors
3. Check browser console for frontend errors
4. Verify both servers are running
