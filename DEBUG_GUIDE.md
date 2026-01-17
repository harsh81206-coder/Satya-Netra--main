# SATYA NETRA - Debugging Guide

## Frontend-Backend Connectivity Issues

### Step 1: Verify Backend is Running

```bash
# Check backend health
curl http://localhost:8000/health

# Should return:
# {"status":"healthy","service":"SATYA NETRA","models":"loaded"}
```

### Step 2: Check Browser Console

Open browser DevTools (F12) and check:

1. **Console Tab:**
   - Look for `[API]` prefixed logs
   - Check for CORS errors
   - Check for network errors

2. **Network Tab:**
   - Filter by "XHR" or "Fetch"
   - Check if requests to `localhost:8000` are being made
   - Check response status codes
   - Check response payloads

### Step 3: Common Issues

#### Issue: CORS Error
**Symptom:** `Access to fetch at 'http://localhost:8000/...' from origin 'http://localhost:5173' has been blocked by CORS policy`

**Fix:** Backend CORS is configured. If still failing:
- Check `backend/main.py` has correct CORS settings
- Restart backend server
- Clear browser cache

#### Issue: Network Error / Failed to Fetch
**Symptom:** `Failed to fetch` or `NetworkError`

**Fix:**
- Verify backend is running: `curl http://localhost:8000/health`
- Check backend logs for errors
- Verify port 8000 is not blocked by firewall

#### Issue: 404 Not Found
**Symptom:** `HTTP 404` responses

**Fix:**
- Check API endpoint URLs in `apiConfig.ts`
- Verify backend routes are registered in `backend/main.py`
- Check backend logs for route registration

#### Issue: 500 Internal Server Error
**Symptom:** `HTTP 500` responses

**Fix:**
- Check backend console logs
- Verify Python dependencies are installed
- Check backend error messages in response

### Step 4: Debug Logs

The frontend now includes extensive logging:

- `[API]` - API service calls
- `[MediaUpload]` - File upload operations
- `[LiveStream]` - Stream operations
- `[App]` - Application-level events

Check browser console for these logs to trace the flow.

### Step 5: Verify Data Flow

1. **Image Upload:**
   - Select file → Check console for `[MediaUpload] Starting scan...`
   - Check Network tab for POST to `/scan/image`
   - Verify response contains `result` object
   - Check UI updates with real data

2. **Live Stream:**
   - Click "START STREAM" → Check console for `[LiveStream] Starting stream...`
   - Check Network tab for POST to `/stream/start`
   - Verify polling starts (check console for `[LiveStream] Status poll:`)
   - Check UI updates with detection results

### Step 6: Backend Connection Indicator

The UI now shows a warning banner if backend is not connected:
- Red banner in top-right when backend is unreachable
- Automatically checks every 10 seconds
- Disappears when backend is connected

### Step 7: Manual Testing

Test each endpoint manually:

```bash
# Health check
curl http://localhost:8000/health

# Test image scan (replace with actual image file)
curl -X POST http://localhost:8000/scan/image \
  -F "file=@test.jpg"

# Test stream start
curl -X POST http://localhost:8000/stream/start

# Test stream status
curl http://localhost:8000/stream/status
```

### Step 8: Reset State

If issues persist:

1. **Clear browser cache and reload**
2. **Restart backend:**
   ```bash
   cd backend
   # Kill existing process
   # Restart: uvicorn main:app --reload
   ```
3. **Restart frontend:**
   ```bash
   # Kill existing process
   # Restart: npm run dev
   ```

### Step 9: Verify Environment

- Backend: Python 3.8+, all dependencies installed
- Frontend: Node.js 16+, npm packages installed
- Ports: 8000 (backend) and 5173 (frontend) available
- No firewall blocking localhost connections

### Expected Console Output

**Successful Image Upload:**
```
[API] scanImage called
[API] URL: http://localhost:8000/scan/image
[API] File: test.jpg image/jpeg 245.32KB
[API] Sending POST request...
[API] Response status: 200 OK
[API] Response data: {success: true, result: {...}, ...}
[MediaUpload] Scan result received: {...}
[MediaUpload] Result state updated with: {...}
```

**Successful Stream Start:**
```
[API] startStream called
[API] URL: http://localhost:8000/stream/start
[API] Response status: 200
[API] Stream started: {success: true, ...}
[LiveStream] Starting stream...
[LiveStream] Stream started: {success: true, ...}
[LiveStream] Status poll: {active: true, frame_count: 0, ...}
```

If you see errors instead, check the error message and fix accordingly.
