"""
Image and Video Processing Utilities
"""

import cv2
import numpy as np
from typing import List, Optional
from PIL import Image
import io


def load_image(image_data: bytes) -> Optional[np.ndarray]:
    """
    Load image from bytes.
    
    Args:
        image_data: Image bytes
    
    Returns:
        numpy array image (BGR format for OpenCV)
    """
    try:
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_data, np.uint8)
        
        # Decode image
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            # Try PIL as fallback
            pil_image = Image.open(io.BytesIO(image_data))
            image = np.array(pil_image)
            # Convert RGB to BGR
            if len(image.shape) == 3 and image.shape[2] == 3:
                image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)
        
        return image
        
    except Exception as e:
        print(f"[Image Loading] Error: {e}")
        return None


def preprocess_image(image: np.ndarray, target_size: Optional[tuple] = None) -> np.ndarray:
    """
    Preprocess image for model input.
    
    Args:
        image: numpy array image
        target_size: Optional target size (width, height)
    
    Returns:
        Preprocessed image
    """
    try:
        if target_size:
            image = cv2.resize(image, target_size)
        
        # Ensure 3 channels
        if len(image.shape) == 2:
            image = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
        elif len(image.shape) == 3 and image.shape[2] == 4:
            image = cv2.cvtColor(image, cv2.COLOR_BGRA2BGR)
        
        return image
        
    except Exception as e:
        print(f"[Image Preprocessing] Error: {e}")
        return image


def load_video_frames(video_data: bytes, max_frames: int = 30, 
                     sample_rate: int = 1) -> List[np.ndarray]:
    """
    Load frames from video bytes.
    
    Args:
        video_data: Video bytes
        max_frames: Maximum number of frames to extract
        sample_rate: Extract every Nth frame
    
    Returns:
        List of frame images as numpy arrays
    """
    try:
        # Write video to temporary file-like object
        video_bytes = io.BytesIO(video_data)
        
        # Use OpenCV VideoCapture
        # Create temporary file
        import tempfile
        import os
        
        with tempfile.NamedTemporaryFile(delete=False, suffix='.mp4') as tmp_file:
            tmp_file.write(video_data)
            tmp_file_path = tmp_file.name
        
        try:
            cap = cv2.VideoCapture(tmp_file_path)
            frames = []
            frame_count = 0
            
            while cap.isOpened() and len(frames) < max_frames:
                ret, frame = cap.read()
                if not ret:
                    break
                
                if frame_count % sample_rate == 0:
                    frames.append(frame)
                
                frame_count += 1
            
            cap.release()
            return frames
            
        finally:
            # Clean up temporary file
            if os.path.exists(tmp_file_path):
                os.unlink(tmp_file_path)
        
    except Exception as e:
        print(f"[Video Loading] Error: {e}")
        return []


def create_sample_video_frame() -> np.ndarray:
    """
    Create a sample frame for demo purposes when video unavailable.
    
    Returns:
        Sample frame as numpy array
    """
    # Create a simple test image
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.rectangle(frame, (200, 150), (440, 330), (100, 100, 100), -1)
    cv2.putText(frame, "DEMO FRAME", (220, 250), 
                cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    return frame
