"""
Scan API Endpoints
POST /scan/image - Scan image for deepfakes
POST /scan/video - Scan video for deepfakes
"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from typing import Dict
import time

from ..services.inference import InferenceService
from ..services.alert_service import AlertService

router = APIRouter(prefix="/scan", tags=["scan"])

# Initialize services (singleton pattern for demo)
inference_service = InferenceService()
alert_service = AlertService()


@router.post("/image")
async def scan_image(file: UploadFile = File(...)) -> Dict:
    """
    Scan image for deepfake detection.
    
    Args:
        file: Image file (JPEG, PNG, etc.)
    
    Returns:
        Detection results with verdict and confidence
    """
    try:
        # Validate file type
        if not file.content_type or not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=400,
                detail="File must be an image (JPEG, PNG, etc.)"
            )
        
        # Read file bytes
        image_data = await file.read()
        
        if len(image_data) == 0:
            raise HTTPException(status_code=400, detail="Empty file")
        
        # Process image
        start_time = time.time()
        result = inference_service.process_image(image_data)
        processing_time = time.time() - start_time
        
        # Check for alerts
        alert_result = alert_service.check_and_alert(result)
        
        # Combine results
        response = {
            'success': True,
            'result': result,
            'alert': alert_result,
            'processing_time_ms': round(processing_time * 1000, 2),
            'file_info': {
                'filename': file.filename,
                'content_type': file.content_type,
                'size_bytes': len(image_data)
            }
        }
        
        return JSONResponse(content=response)
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[API] Error in scan_image: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing image: {str(e)}"
        )


@router.post("/video")
async def scan_video(file: UploadFile = File(...)) -> Dict:
    """
    Scan video for deepfake detection.
    
    Args:
        file: Video file (MP4, AVI, etc.)
    
    Returns:
        Detection results with verdict and confidence
    """
    try:
        # Validate file type
        if not file.content_type or not file.content_type.startswith('video/'):
            raise HTTPException(
                status_code=400,
                detail="File must be a video (MP4, AVI, etc.)"
            )
        
        # Read file bytes
        video_data = await file.read()
        
        if len(video_data) == 0:
            raise HTTPException(status_code=400, detail="Empty file")
        
        # Process video
        start_time = time.time()
        result = inference_service.process_video(video_data)
        processing_time = time.time() - start_time
        
        # Check for alerts
        alert_result = alert_service.check_and_alert(result)
        
        # Combine results
        response = {
            'success': True,
            'result': result,
            'alert': alert_result,
            'processing_time_ms': round(processing_time * 1000, 2),
            'file_info': {
                'filename': file.filename,
                'content_type': file.content_type,
                'size_bytes': len(video_data)
            }
        }
        
        return JSONResponse(content=response)
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[API] Error in scan_video: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing video: {str(e)}"
        )


@router.get("/health")
async def health_check() -> Dict:
    """Health check endpoint."""
    return {
        'status': 'healthy',
        'service': 'SATYA NETRA Scan API',
        'models_loaded': True
    }
