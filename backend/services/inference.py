"""
Inference Orchestrator Service
Coordinates all models and returns unified results
"""

import numpy as np
from typing import Dict, List, Optional
from ..models.ensemble import EnsembleModel
from ..utils.face_detection import detect_face, extract_face_region
from ..utils.image_processing import load_image, load_video_frames


class InferenceService:
    """
    Main inference service that orchestrates all detection models.
    Handles image and video processing, face detection, and model coordination.
    """
    
    def __init__(self):
        self.ensemble_model = EnsembleModel()
        print("[Inference Service] Initialized")
    
    def process_image(self, image_data: bytes) -> Dict:
        """
        Process single image for deepfake detection.
        
        Args:
            image_data: Image bytes
        
        Returns:
            Dictionary with detection results
        """
        try:
            # Load image
            image = load_image(image_data)
            if image is None:
                return self._error_response("Failed to load image")
            
            # Detect and extract face
            face_rect = detect_face(image)
            face_region = extract_face_region(image, face_rect)
            
            # Run ensemble model
            result = self.ensemble_model.predict_image(image, face_region)
            
            # Add metadata
            result['processing_info'] = {
                'face_detected': face_rect is not None,
                'image_shape': list(image.shape),
                'face_region_shape': list(face_region.shape) if face_region is not None else None
            }
            
            return result
            
        except Exception as e:
            print(f"[Inference] Error processing image: {e}")
            return self._error_response(f"Image processing error: {str(e)}")
    
    def process_video(self, video_data: bytes, max_frames: int = 30) -> Dict:
        """
        Process video for deepfake detection.
        
        Args:
            video_data: Video bytes
            max_frames: Maximum frames to process
        
        Returns:
            Dictionary with detection results
        """
        try:
            # Load video frames
            frames = load_video_frames(video_data, max_frames=max_frames)
            
            if len(frames) == 0:
                return self._error_response("Failed to load video frames")
            
            # Process each frame with face model
            frame_confidences = []
            sample_frame = frames[len(frames) // 2]  # Use middle frame as sample
            
            # Detect face in sample frame
            face_rect = detect_face(sample_frame)
            face_region = extract_face_region(sample_frame, face_rect) if face_rect else None
            
            # Get face scores for all frames
            for frame in frames:
                if face_region is not None:
                    # Use detected face region
                    frame_face = extract_face_region(frame, face_rect)
                else:
                    frame_face = frame
                
                face_score = self.ensemble_model.face_model.predict(frame_face)
                frame_confidences.append(face_score)
            
            # Run ensemble model with temporal analysis
            result = self.ensemble_model.predict_video(
                frame_confidences,
                sample_frame,
                face_region
            )
            
            # Add metadata
            result['processing_info'] = {
                'frames_processed': len(frames),
                'face_detected': face_rect is not None,
                'sample_frame_shape': list(sample_frame.shape)
            }
            
            return result
            
        except Exception as e:
            print(f"[Inference] Error processing video: {e}")
            return self._error_response(f"Video processing error: {str(e)}")
    
    def process_stream_frame(self, frame: np.ndarray) -> Dict:
        """
        Process single frame from live stream.
        
        Args:
            frame: numpy array frame (BGR)
        
        Returns:
            Dictionary with detection results
        """
        try:
            # Detect and extract face
            face_rect = detect_face(frame)
            face_region = extract_face_region(frame, face_rect)
            
            # Run ensemble model (image mode)
            result = self.ensemble_model.predict_image(frame, face_region)
            
            # Add stream metadata
            result['stream_info'] = {
                'face_detected': face_rect is not None,
                'timestamp': None  # Can be set by caller
            }
            
            return result
            
        except Exception as e:
            print(f"[Inference] Error processing stream frame: {e}")
            return self._error_response(f"Stream processing error: {str(e)}")
    
    def get_detailed_analysis(self, image_data: bytes, 
                             frame_confidences: Optional[List[float]] = None) -> Dict:
        """
        Get detailed analysis with all model components.
        
        Args:
            image_data: Image bytes
            frame_confidences: Optional list of frame confidences (for video)
        
        Returns:
            Detailed analysis dictionary
        """
        try:
            image = load_image(image_data)
            if image is None:
                return self._error_response("Failed to load image")
            
            face_rect = detect_face(image)
            face_region = extract_face_region(image, face_rect)
            
            result = self.ensemble_model.get_detailed_analysis(
                image,
                frame_confidences,
                face_region
            )
            
            return result
            
        except Exception as e:
            print(f"[Inference] Error in detailed analysis: {e}")
            return self._error_response(f"Analysis error: {str(e)}")
    
    def _error_response(self, error_message: str) -> Dict:
        """Return safe error response."""
        return {
            'final_score': 0.5,
            'verdict': 'UNKNOWN',
            'confidence': 0.0,
            'face_score': 0.5,
            'temporal_score': 0.5,
            'artifact_score': 0.5,
            'error': error_message,
            'model_type': 'unknown'
        }
