"""
Face Detection Utilities
Uses OpenCV Haar Cascades for face detection (CPU-friendly, no external dependencies)
"""

import cv2
import numpy as np
from typing import Optional, Tuple


def detect_face(image: np.ndarray) -> Optional[Tuple[int, int, int, int]]:
    """
    Detect face in image using OpenCV Haar Cascade.
    
    Args:
        image: numpy array image (BGR)
    
    Returns:
        Tuple of (x, y, width, height) if face found, None otherwise
    """
    try:
        # Load face cascade classifier
        # OpenCV includes this by default
        face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        
        # Convert to grayscale for detection
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        # Detect faces
        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(30, 30)
        )
        
        if len(faces) > 0:
            # Return largest face
            largest_face = max(faces, key=lambda rect: rect[2] * rect[3])
            return tuple(largest_face)
        
        return None
        
    except Exception as e:
        print(f"[Face Detection] Error: {e}")
        return None


def extract_face_region(image: np.ndarray, 
                       face_rect: Optional[Tuple[int, int, int, int]] = None,
                       padding: int = 20) -> np.ndarray:
    """
    Extract face region from image.
    
    Args:
        image: numpy array image (BGR)
        face_rect: Optional face rectangle (x, y, w, h)
        padding: Padding around face region
    
    Returns:
        Extracted face region as numpy array
    """
    try:
        if face_rect is None:
            face_rect = detect_face(image)
        
        if face_rect is None:
            # No face detected, return center crop
            h, w = image.shape[:2]
            center_x, center_y = w // 2, h // 2
            crop_size = min(w, h) // 2
            x = max(0, center_x - crop_size // 2)
            y = max(0, center_y - crop_size // 2)
            face_rect = (x, y, crop_size, crop_size)
        
        x, y, w, h = face_rect
        
        # Add padding
        h_img, w_img = image.shape[:2]
        x = max(0, x - padding)
        y = max(0, y - padding)
        w = min(w_img - x, w + 2 * padding)
        h = min(h_img - y, h + 2 * padding)
        
        # Extract region
        face_region = image[y:y+h, x:x+w]
        
        return face_region
        
    except Exception as e:
        print(f"[Face Extraction] Error: {e}")
        # Return original image if extraction fails
        return image
