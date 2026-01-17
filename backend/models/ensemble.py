"""
Model-4: Ensemble Model
Combines face, temporal, and artifact model scores
Returns final_score and verdict (REAL/FAKE)
"""

from typing import Dict, List, Optional
from .model_face import FaceDetectionModel
from .model_temporal import TemporalAnalysisModel
from .model_artifact import ArtifactDetectionModel


class EnsembleModel:
    """
    Ensemble model that combines multiple detection approaches.
    Weights: face=0.5, temporal=0.3, artifact=0.2
    """
    
    def __init__(self):
        self.face_model = FaceDetectionModel()
        self.temporal_model = TemporalAnalysisModel()
        self.artifact_model = ArtifactDetectionModel()
        
        # Ensemble weights
        self.weights = {
            'face': 0.5,
            'temporal': 0.3,
            'artifact': 0.2
        }
        
        print("[Model-4] Ensemble Model initialized")
    
    def predict_image(self, image, face_region=None) -> Dict:
        """
        Predict for single image.
        
        Args:
            image: numpy array image
            face_region: optional pre-extracted face region
        
        Returns:
            Dictionary with final_score, verdict, and component scores
        """
        try:
            # Use provided face region or entire image
            face_img = face_region if face_region is not None else image
            
            # Run face model
            face_score = self.face_model.predict(face_img)
            
            # Run artifact model
            artifact_score = self.artifact_model.predict(image)
            
            # Temporal model not applicable for single image
            temporal_score = 0.0
            
            # Calculate ensemble score
            final_score = (
                face_score * self.weights['face'] +
                temporal_score * self.weights['temporal'] +
                artifact_score * self.weights['artifact']
            )
            
            # Normalize (temporal was 0, so adjust)
            if temporal_score == 0:
                # Re-normalize weights for image-only prediction
                face_weight = self.weights['face'] / (self.weights['face'] + self.weights['artifact'])
                artifact_weight = self.weights['artifact'] / (self.weights['face'] + self.weights['artifact'])
                final_score = face_score * face_weight + artifact_score * artifact_weight
            
            verdict = "FAKE" if final_score > 0.5 else "REAL"
            confidence = abs(final_score - 0.5) * 2  # Convert to 0-1 confidence
            
            return {
                'final_score': float(final_score),
                'verdict': verdict,
                'confidence': float(confidence),
                'face_score': float(face_score),
                'temporal_score': float(temporal_score),
                'artifact_score': float(artifact_score),
                'model_type': 'image'
            }
            
        except Exception as e:
            print(f"[Ensemble] Error in image prediction: {e}")
            return self._error_response("image")
    
    def predict_video(self, frame_confidences: List[float], 
                     sample_frame, face_region=None) -> Dict:
        """
        Predict for video sequence.
        
        Args:
            frame_confidences: List of face model scores for each frame
            sample_frame: Sample frame for artifact analysis
            face_region: Optional pre-extracted face region
        
        Returns:
            Dictionary with final_score, verdict, and component scores
        """
        try:
            # Run temporal model
            temporal_score = self.temporal_model.predict(frame_confidences)
            
            # Use average face score
            face_score = sum(frame_confidences) / len(frame_confidences) if frame_confidences else 0.5
            
            # Run artifact model on sample frame
            face_img = face_region if face_region is not None else sample_frame
            artifact_score = self.artifact_model.predict(sample_frame)
            
            # Calculate ensemble score
            final_score = (
                face_score * self.weights['face'] +
                temporal_score * self.weights['temporal'] +
                artifact_score * self.weights['artifact']
            )
            
            verdict = "FAKE" if final_score > 0.5 else "REAL"
            confidence = abs(final_score - 0.5) * 2  # Convert to 0-1 confidence
            
            return {
                'final_score': float(final_score),
                'verdict': verdict,
                'confidence': float(confidence),
                'face_score': float(face_score),
                'temporal_score': float(temporal_score),
                'artifact_score': float(artifact_score),
                'frame_count': len(frame_confidences),
                'model_type': 'video'
            }
            
        except Exception as e:
            print(f"[Ensemble] Error in video prediction: {e}")
            return self._error_response("video")
    
    def _error_response(self, model_type: str) -> Dict:
        """Return safe error response."""
        return {
            'final_score': 0.5,
            'verdict': 'UNKNOWN',
            'confidence': 0.0,
            'face_score': 0.5,
            'temporal_score': 0.5,
            'artifact_score': 0.5,
            'model_type': model_type,
            'error': 'Prediction failed, using neutral scores'
        }
    
    def get_detailed_analysis(self, image, frame_confidences: Optional[List[float]] = None,
                             face_region=None) -> Dict:
        """
        Get detailed analysis with all component scores.
        
        Returns:
            Comprehensive dictionary with all model outputs
        """
        try:
            face_img = face_region if face_region is not None else image
            
            # Face model
            face_score = self.face_model.predict(face_img)
            
            # Artifact model (detailed)
            artifact_details = self.artifact_model.analyze_detailed(image)
            
            # Temporal model (if video)
            if frame_confidences and len(frame_confidences) > 0:
                temporal_details = self.temporal_model.analyze_frame_sequence(frame_confidences)
                temporal_score = temporal_details['temporal_score']
            else:
                temporal_details = {
                    'temporal_score': 0.0,
                    'variance': 0.0,
                    'stability': 0.0,
                    'trend': 0.0,
                    'consistency': 0.0,
                    'frame_count': 0
                }
                temporal_score = 0.0
            
            # Ensemble score
            if temporal_score > 0:
                final_score = (
                    face_score * self.weights['face'] +
                    temporal_score * self.weights['temporal'] +
                    artifact_details['artifact_score'] * self.weights['artifact']
                )
            else:
                face_weight = self.weights['face'] / (self.weights['face'] + self.weights['artifact'])
                artifact_weight = self.weights['artifact'] / (self.weights['face'] + self.weights['artifact'])
                final_score = face_score * face_weight + artifact_details['artifact_score'] * artifact_weight
            
            verdict = "FAKE" if final_score > 0.5 else "REAL"
            confidence = abs(final_score - 0.5) * 2
            
            return {
                'final_score': float(final_score),
                'verdict': verdict,
                'confidence': float(confidence),
                'face': {
                    'score': float(face_score)
                },
                'temporal': temporal_details,
                'artifact': artifact_details,
                'weights': self.weights.copy()
            }
            
        except Exception as e:
            print(f"[Ensemble] Error in detailed analysis: {e}")
            return {
                'final_score': 0.5,
                'verdict': 'UNKNOWN',
                'confidence': 0.0,
                'error': str(e)
            }
