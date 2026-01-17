"""
Model-3: Artifact Detection Model
Uses OpenCV to detect compression artifacts and inconsistencies
Returns artifact_score (0-1) indicating fake probability
"""

import cv2
import numpy as np
from typing import Optional


class ArtifactDetectionModel:
    """
    Artifact-based deepfake detection.
    Detects compression artifacts, blur inconsistencies, and edge anomalies.
    """
    
    def __init__(self):
        print("[Model-3] Artifact Detection Model initialized")
    
    def predict(self, image: np.ndarray) -> float:
        """
        Detect artifacts in image that indicate manipulation.
        
        Args:
            image: numpy array image (BGR or RGB)
        
        Returns:
            artifact_score: float between 0 (no artifacts/real) and 1 (artifacts/fake)
        """
        try:
            # Convert to grayscale if needed
            if len(image.shape) == 3:
                gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            else:
                gray = image.copy()
            
            # 1. Blur Detection (Laplacian Variance)
            # Real images: consistent sharpness
            # Fake images: may have inconsistent blur
            laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
            blur_score = self._analyze_blur(gray, laplacian_var)
            
            # 2. Edge Consistency
            # Real images: natural edge patterns
            # Fake images: artificial edges or inconsistencies
            edge_score = self._analyze_edges(gray)
            
            # 3. Compression Artifacts
            # Detect JPEG/compression artifacts
            compression_score = self._detect_compression_artifacts(gray)
            
            # 4. Frequency Domain Analysis
            # Fakes often show anomalies in frequency domain
            frequency_score = self._analyze_frequency_domain(gray)
            
            # Combine scores with weights
            artifact_score = (
                blur_score * 0.3 +
                edge_score * 0.3 +
                compression_score * 0.2 +
                frequency_score * 0.2
            )
            
            return float(max(0, min(1, artifact_score)))
            
        except Exception as e:
            print(f"[Model-3] Error in artifact detection: {e}")
            return 0.5  # Neutral score
    
    def _analyze_blur(self, gray: np.ndarray, laplacian_var: float) -> float:
        """Analyze blur consistency across image regions."""
        try:
            h, w = gray.shape
            # Divide into regions and check blur consistency
            regions = [
                gray[0:h//2, 0:w//2],      # Top-left
                gray[0:h//2, w//2:w],     # Top-right
                gray[h//2:h, 0:w//2],      # Bottom-left
                gray[h//2:h, w//2:w]       # Bottom-right
            ]
            
            region_vars = []
            for region in regions:
                if region.size > 0:
                    var = cv2.Laplacian(region, cv2.CV_64F).var()
                    region_vars.append(var)
            
            if len(region_vars) > 1:
                # High variance in blur = inconsistent = potential fake
                blur_variance = np.var(region_vars)
                # Normalize: higher variance = higher fake probability
                score = min(1.0, blur_variance / 100)
            else:
                score = 0.3
            
            # Also check overall blur level
            if laplacian_var < 100:  # Very blurry
                score = max(score, 0.6)
            
            return float(score)
            
        except Exception as e:
            print(f"[Model-3] Blur analysis error: {e}")
            return 0.3
    
    def _analyze_edges(self, gray: np.ndarray) -> float:
        """Analyze edge patterns for inconsistencies."""
        try:
            # Detect edges
            edges = cv2.Canny(gray, 50, 150)
            
            # Calculate edge density
            edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
            
            # Real images: natural edge distribution
            # Fake images: may have unnatural edge patterns
            # Check edge distribution uniformity
            h, w = edges.shape
            regions = [
                edges[0:h//2, 0:w//2],
                edges[0:h//2, w//2:w],
                edges[h//2:h, 0:w//2],
                edges[h//2:h, w//2:w]
            ]
            
            region_densities = []
            for region in regions:
                if region.size > 0:
                    density = np.sum(region > 0) / region.size
                    region_densities.append(density)
            
            if len(region_densities) > 1:
                # High variance in edge density = inconsistent = potential fake
                density_variance = np.var(region_densities)
                score = min(1.0, density_variance * 10)
            else:
                score = 0.3
            
            # Check for unnatural edge patterns (too uniform or too scattered)
            if edge_density < 0.05 or edge_density > 0.3:
                score = max(score, 0.5)
            
            return float(score)
            
        except Exception as e:
            print(f"[Model-3] Edge analysis error: {e}")
            return 0.3
    
    def _detect_compression_artifacts(self, gray: np.ndarray) -> float:
        """Detect JPEG/compression artifacts."""
        try:
            # High-frequency noise analysis
            # Compression artifacts create block patterns
            h, w = gray.shape
            
            # Divide into 8x8 blocks (JPEG block size)
            block_size = 8
            blocks_h = h // block_size
            blocks_w = w // block_size
            
            if blocks_h > 0 and blocks_w > 0:
                block_variances = []
                for i in range(blocks_h):
                    for j in range(blocks_w):
                        block = gray[i*block_size:(i+1)*block_size,
                                   j*block_size:(j+1)*block_size]
                        if block.size > 0:
                            var = np.var(block)
                            block_variances.append(var)
                
                if len(block_variances) > 1:
                    # High variance in block variances = compression artifacts
                    variance_of_variances = np.var(block_variances)
                    score = min(1.0, variance_of_variances / 1000)
                else:
                    score = 0.3
            else:
                score = 0.3
            
            return float(score)
            
        except Exception as e:
            print(f"[Model-3] Compression detection error: {e}")
            return 0.3
    
    def _analyze_frequency_domain(self, gray: np.ndarray) -> float:
        """Analyze frequency domain for anomalies."""
        try:
            # FFT analysis
            f_transform = np.fft.fft2(gray)
            f_shift = np.fft.fftshift(f_transform)
            magnitude_spectrum = np.abs(f_shift)
            
            # Real images: natural frequency distribution
            # Fake images: may show artificial frequency patterns
            
            # Analyze frequency distribution
            # Check for unusual peaks or patterns
            h, w = magnitude_spectrum.shape
            center_h, center_w = h // 2, w // 2
            
            # Check high-frequency content
            high_freq_region = magnitude_spectrum[
                center_h-h//4:center_h+h//4,
                center_w-w//4:center_w+w//4
            ]
            
            # Real images: smooth frequency distribution
            # Fake images: may have sharp frequency transitions
            freq_variance = np.var(high_freq_region)
            
            # Normalize: very high or very low variance = potential fake
            if freq_variance > 1e6:
                score = 0.6
            elif freq_variance < 1e4:
                score = 0.5
            else:
                score = 0.3
            
            return float(score)
            
        except Exception as e:
            print(f"[Model-3] Frequency analysis error: {e}")
            return 0.3
    
    def analyze_detailed(self, image: np.ndarray) -> dict:
        """
        Detailed artifact analysis with component scores.
        
        Returns:
            Dictionary with artifact_score and component scores
        """
        try:
            if len(image.shape) == 3:
                gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            else:
                gray = image.copy()
            
            laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
            
            blur_score = self._analyze_blur(gray, laplacian_var)
            edge_score = self._analyze_edges(gray)
            compression_score = self._detect_compression_artifacts(gray)
            frequency_score = self._analyze_frequency_domain(gray)
            
            artifact_score = (
                blur_score * 0.3 +
                edge_score * 0.3 +
                compression_score * 0.2 +
                frequency_score * 0.2
            )
            
            return {
                'artifact_score': float(artifact_score),
                'blur_score': float(blur_score),
                'edge_score': float(edge_score),
                'compression_score': float(compression_score),
                'frequency_score': float(frequency_score),
                'laplacian_variance': float(laplacian_var)
            }
            
        except Exception as e:
            print(f"[Model-3] Detailed analysis error: {e}")
            return {
                'artifact_score': 0.5,
                'blur_score': 0.3,
                'edge_score': 0.3,
                'compression_score': 0.3,
                'frequency_score': 0.3,
                'laplacian_variance': 0.0
            }
