"""
Model-2: Temporal Analysis Model
Analyzes frame-to-frame consistency in video sequences
Returns temporal_score (0-1) indicating fake probability
"""

import numpy as np
from typing import List


class TemporalAnalysisModel:
    """
    Temporal analysis for video deepfake detection.
    Detects inconsistencies across frames that indicate manipulation.
    """
    
    def __init__(self):
        self.min_frames = 5  # Minimum frames needed for temporal analysis
        print("[Model-2] Temporal Analysis Model initialized")
    
    def predict(self, frame_confidences: List[float]) -> float:
        """
        Analyze temporal consistency of frame predictions.
        
        Args:
            frame_confidences: List of fake probabilities from face model for each frame
        
        Returns:
            temporal_score: float between 0 (consistent/real) and 1 (inconsistent/fake)
        """
        try:
            if len(frame_confidences) < self.min_frames:
                # Not enough frames for temporal analysis
                return 0.3  # Neutral score
            
            frame_confidences = np.array(frame_confidences)
            
            # 1. Variance Analysis
            # High variance = inconsistent predictions = potential fake
            variance = np.var(frame_confidences)
            variance_score = min(1.0, variance * 2)  # Normalize variance
            
            # 2. Stability Analysis
            # Real videos should have stable predictions
            # Calculate rolling mean difference
            if len(frame_confidences) > 1:
                diffs = np.abs(np.diff(frame_confidences))
                avg_diff = np.mean(diffs)
                stability_score = min(1.0, avg_diff * 3)  # Higher diff = less stable
            else:
                stability_score = 0.5
            
            # 3. Trend Analysis
            # Sudden jumps in confidence indicate manipulation
            if len(frame_confidences) > 2:
                # Detect sudden spikes or drops
                rolling_mean = np.convolve(frame_confidences, 
                                         np.ones(3)/3, mode='valid')
                trend_changes = np.abs(np.diff(rolling_mean))
                max_trend_change = np.max(trend_changes) if len(trend_changes) > 0 else 0
                trend_score = min(1.0, max_trend_change * 2)
            else:
                trend_score = 0.3
            
            # 4. Consistency Check
            # Real videos: predictions should cluster around a value
            # Fake videos: predictions scatter
            mean_conf = np.mean(frame_confidences)
            distances_from_mean = np.abs(frame_confidences - mean_conf)
            consistency_score = min(1.0, np.mean(distances_from_mean) * 2)
            
            # Combine scores with weights
            temporal_score = (
                variance_score * 0.3 +
                stability_score * 0.3 +
                trend_score * 0.2 +
                consistency_score * 0.2
            )
            
            return float(max(0, min(1, temporal_score)))
            
        except Exception as e:
            print(f"[Model-2] Error in temporal analysis: {e}")
            return 0.5  # Neutral score
    
    def analyze_frame_sequence(self, frame_confidences: List[float]) -> dict:
        """
        Detailed temporal analysis with breakdown.
        
        Returns:
            Dictionary with temporal_score and component scores
        """
        try:
            if len(frame_confidences) < self.min_frames:
                return {
                    'temporal_score': 0.3,
                    'variance': 0.0,
                    'stability': 0.5,
                    'trend': 0.3,
                    'consistency': 0.5,
                    'frame_count': len(frame_confidences)
                }
            
            frame_confidences = np.array(frame_confidences)
            
            variance = np.var(frame_confidences)
            diffs = np.abs(np.diff(frame_confidences)) if len(frame_confidences) > 1 else [0]
            avg_diff = np.mean(diffs)
            
            if len(frame_confidences) > 2:
                rolling_mean = np.convolve(frame_confidences, 
                                         np.ones(3)/3, mode='valid')
                trend_changes = np.abs(np.diff(rolling_mean))
                max_trend_change = np.max(trend_changes) if len(trend_changes) > 0 else 0
            else:
                max_trend_change = 0
            
            mean_conf = np.mean(frame_confidences)
            distances_from_mean = np.abs(frame_confidences - mean_conf)
            consistency = np.mean(distances_from_mean)
            
            temporal_score = self.predict(frame_confidences)
            
            return {
                'temporal_score': float(temporal_score),
                'variance': float(variance),
                'stability': float(avg_diff),
                'trend': float(max_trend_change),
                'consistency': float(consistency),
                'frame_count': len(frame_confidences)
            }
            
        except Exception as e:
            print(f"[Model-2] Error in detailed analysis: {e}")
            return {
                'temporal_score': 0.5,
                'variance': 0.0,
                'stability': 0.5,
                'trend': 0.3,
                'consistency': 0.5,
                'frame_count': len(frame_confidences)
            }
