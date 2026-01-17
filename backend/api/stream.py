"""
Stream API Endpoints
POST /stream/start - Start demo stream inference
POST /stream/stop - Stop stream inference
GET /stream/status - Get stream status
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from typing import Dict, Optional
import cv2
import numpy as np
import threading
import time

from ..services.inference import InferenceService
from ..utils.image_processing import create_sample_video_frame

router = APIRouter(prefix="/stream", tags=["stream"])

# Initialize services
inference_service = InferenceService()

# Stream state
stream_state = {
    'active': False,
    'thread': None,
    'frame_count': 0,
    'last_result': None,
    'start_time': None
}


def _stream_worker():
    """Background worker for stream processing."""
    global stream_state
    
    # Try to open webcam, fallback to sample frame
    cap = None
    try:
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            cap = None
    except:
        cap = None
    
    print("[Stream] Starting demo stream inference...")
    
    while stream_state['active']:
        try:
            if cap is not None:
                ret, frame = cap.read()
                if not ret:
                    frame = create_sample_video_frame()
            else:
                # Use sample frame
                frame = create_sample_video_frame()
            
            # Process frame
            result = inference_service.process_stream_frame(frame)
            
            # Update state
            stream_state['last_result'] = result
            stream_state['frame_count'] += 1
            
            # Small delay to simulate real-time processing
            time.sleep(0.1)  # ~10 FPS
            
        except Exception as e:
            print(f"[Stream] Error in worker: {e}")
            time.sleep(0.5)
    
    # Cleanup
    if cap is not None:
        cap.release()
    
    print("[Stream] Stream stopped")


@router.post("/start")
async def start_stream() -> Dict:
    """
    Start demo stream inference.
    Uses webcam if available, otherwise uses sample frames.
    """
    global stream_state
    
    if stream_state['active']:
        return JSONResponse(content={
            'success': True,
            'message': 'Stream already active',
            'status': 'running'
        })
    
    try:
        stream_state['active'] = True
        stream_state['frame_count'] = 0
        stream_state['start_time'] = time.time()
        stream_state['last_result'] = None
        
        # Start worker thread
        thread = threading.Thread(target=_stream_worker, daemon=True)
        thread.start()
        stream_state['thread'] = thread
        
        return JSONResponse(content={
            'success': True,
            'message': 'Stream started',
            'status': 'running'
        })
        
    except Exception as e:
        stream_state['active'] = False
        raise HTTPException(
            status_code=500,
            detail=f"Error starting stream: {str(e)}"
        )


@router.post("/stop")
async def stop_stream() -> Dict:
    """Stop stream inference."""
    global stream_state
    
    if not stream_state['active']:
        return JSONResponse(content={
            'success': True,
            'message': 'Stream not active',
            'status': 'stopped'
        })
    
    try:
        stream_state['active'] = False
        
        # Wait for thread to finish
        if stream_state['thread'] is not None:
            stream_state['thread'].join(timeout=2.0)
        
        elapsed_time = time.time() - stream_state['start_time'] if stream_state['start_time'] else 0
        
        return JSONResponse(content={
            'success': True,
            'message': 'Stream stopped',
            'status': 'stopped',
            'frames_processed': stream_state['frame_count'],
            'elapsed_time_seconds': round(elapsed_time, 2)
        })
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error stopping stream: {str(e)}"
        )


@router.get("/status")
async def get_stream_status() -> Dict:
    """Get current stream status and last detection result."""
    global stream_state
    
    status = {
        'active': stream_state['active'],
        'frame_count': stream_state['frame_count'],
        'last_result': stream_state['last_result']
    }
    
    if stream_state['start_time']:
        elapsed = time.time() - stream_state['start_time']
        status['elapsed_time_seconds'] = round(elapsed, 2)
        status['fps'] = round(stream_state['frame_count'] / elapsed, 2) if elapsed > 0 else 0
    
    return JSONResponse(content=status)
