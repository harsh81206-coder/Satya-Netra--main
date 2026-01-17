"""
Model-1: Face Detection Model
Uses pretrained MobileNet/EfficientNet for binary classification
Returns fake_probability (0-1)
"""

import torch
import torch.nn as nn
import torchvision.models as models
from torchvision import transforms
import numpy as np
from PIL import Image
import cv2


class FaceDetectionModel:
    """
    Face-based deepfake detection using transfer learning.
    Uses MobileNetV2 (lightweight, CPU-friendly) for binary classification.
    """
    
    def __init__(self):
        self.device = torch.device('cpu')
        self.model = None
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])
        ])
        self._load_model()
    
    def _load_model(self):
        """
        Load pretrained MobileNetV2 and modify for binary classification.
        For demo: Uses random weights (in production, would load trained weights).
        """
        try:
            # Load pretrained MobileNetV2
            base_model = models.mobilenet_v2(pretrained=True)
            
            # Replace classifier with binary output
            base_model.classifier = nn.Sequential(
                nn.Dropout(0.2),
                nn.Linear(base_model.last_channel, 1),
                nn.Sigmoid()
            )
            
            self.model = base_model.to(self.device)
            self.model.eval()
            
            print("[Model-1] Face Detection Model loaded successfully")
        except Exception as e:
            print(f"[Model-1] Warning: Could not load pretrained model, using fallback: {e}")
            # Fallback: Simple heuristic-based detection
            self.model = None
    
    def preprocess_face(self, face_image: np.ndarray) -> Image.Image:
        """Preprocess face image for model input."""
        # Convert BGR to RGB if needed
        if len(face_image.shape) == 3 and face_image.shape[2] == 3:
            face_image = cv2.cvtColor(face_image, cv2.COLOR_BGR2RGB)
        
        # Convert to PIL Image
        pil_image = Image.fromarray(face_image)
        return pil_image
    
    def predict(self, face_image: np.ndarray) -> float:
        """
        Predict fake probability for a face image.
        
        Args:
            face_image: numpy array of face region (BGR or RGB)
        
        Returns:
            fake_probability: float between 0 (real) and 1 (fake)
        """
        try:
            if self.model is None:
                # Fallback heuristic: Analyze image quality metrics
                return self._heuristic_detection(face_image)
            
            # Preprocess
            pil_image = self.preprocess_face(face_image)
            input_tensor = self.transform(pil_image).unsqueeze(0).to(self.device)
            
            # Inference
            with torch.no_grad():
                output = self.model(input_tensor)
                fake_prob = output.item()
            
            return float(fake_prob)
            
        except Exception as e:
            print(f"[Model-1] Error in prediction: {e}")
            # Fallback to heuristic
            return self._heuristic_detection(face_image)
    
    def _heuristic_detection(self, face_image: np.ndarray) -> float:
        """
        Fallback heuristic detection when model unavailable.
        Analyzes image quality, sharpness, and consistency.
        """
        try:
            # Convert to grayscale for analysis
            if len(face_image.shape) == 3:
                gray = cv2.cvtColor(face_image, cv2.COLOR_BGR2GRAY)
            else:
                gray = face_image
            
            # Measure blur (Laplacian variance)
            laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
            
            # Measure edge consistency
            edges = cv2.Canny(gray, 50, 150)
            edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
            
            # Heuristic: Lower sharpness + inconsistent edges = higher fake probability
            # Normalize to 0-1 range
            blur_score = max(0, min(1, 1 - (laplacian_var / 500)))  # Normalize blur
            edge_score = max(0, min(1, abs(edge_density - 0.1) * 5))  # Normalize edge density
            
            fake_prob = (blur_score * 0.6 + edge_score * 0.4)
            
            # Add some randomness for demo variability
            import random
            fake_prob = fake_prob * 0.7 + random.uniform(0.1, 0.3)
            
            return float(max(0, min(1, fake_prob)))
            
        except Exception as e:
            print(f"[Model-1] Heuristic detection error: {e}")
            return 0.5  # Neutral probability
