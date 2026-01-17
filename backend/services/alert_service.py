"""
Alert Service
Handles alert generation and SMS simulation
"""

from typing import Dict, Optional
from datetime import datetime


class AlertService:
    """
    Alert service for deepfake detection alerts.
    Simulates SMS sending for demo purposes.
    """
    
    def __init__(self):
        self.alert_history = []
        print("[Alert Service] Initialized")
    
    def check_and_alert(self, detection_result: Dict) -> Dict:
        """
        Check detection result and trigger alert if needed.
        
        Alert conditions:
        - verdict == "FAKE"
        - confidence > 0.7
        
        Args:
            detection_result: Detection result from inference service
        
        Returns:
            Dictionary with alert status
        """
        try:
            verdict = detection_result.get('verdict', 'UNKNOWN')
            confidence = detection_result.get('confidence', 0.0)
            final_score = detection_result.get('final_score', 0.5)
            
            # Check alert conditions
            should_alert = (
                verdict == "FAKE" and 
                confidence > 0.7 and
                final_score > 0.7
            )
            
            if should_alert:
                alert = self._create_alert(detection_result)
                self.alert_history.append(alert)
                
                # Simulate SMS send
                sms_status = self._simulate_sms(alert)
                
                return {
                    'alert_triggered': True,
                    'alert_id': alert['alert_id'],
                    'severity': alert['severity'],
                    'sms_sent': sms_status['sent'],
                    'sms_status': sms_status['status'],
                    'timestamp': alert['timestamp']
                }
            else:
                return {
                    'alert_triggered': False,
                    'reason': f"Verdict: {verdict}, Confidence: {confidence:.2f} (threshold: 0.7)"
                }
                
        except Exception as e:
            print(f"[Alert Service] Error: {e}")
            return {
                'alert_triggered': False,
                'error': str(e)
            }
    
    def _create_alert(self, detection_result: Dict) -> Dict:
        """Create alert object."""
        alert_id = f"ALERT-{len(self.alert_history) + 1:04d}"
        timestamp = datetime.now().isoformat()
        
        confidence = detection_result.get('confidence', 0.0)
        final_score = detection_result.get('final_score', 0.5)
        
        # Determine severity
        if final_score > 0.9:
            severity = "CRITICAL"
        elif final_score > 0.8:
            severity = "HIGH"
        else:
            severity = "MEDIUM"
        
        alert = {
            'alert_id': alert_id,
            'timestamp': timestamp,
            'severity': severity,
            'verdict': detection_result.get('verdict', 'FAKE'),
            'confidence': confidence,
            'final_score': final_score,
            'face_score': detection_result.get('face_score', 0.5),
            'temporal_score': detection_result.get('temporal_score', 0.0),
            'artifact_score': detection_result.get('artifact_score', 0.5),
            'model_type': detection_result.get('model_type', 'unknown')
        }
        
        return alert
    
    def _simulate_sms(self, alert: Dict) -> Dict:
        """
        Simulate SMS alert sending.
        In production, this would call actual SMS API.
        
        Args:
            alert: Alert dictionary
        
        Returns:
            SMS status dictionary
        """
        try:
            # Simulate SMS sending
            message = (
                f"SATYA NETRA ALERT: {alert['severity']} - "
                f"Deepfake detected (Confidence: {alert['confidence']:.1%}). "
                f"Alert ID: {alert['alert_id']}"
            )
            
            # Print to console (simulation)
            print(f"\n[SMS SIMULATION]")
            print(f"To: +1-XXX-XXX-XXXX (Operator)")
            print(f"Message: {message}")
            print(f"Status: SENT\n")
            
            return {
                'sent': True,
                'status': 'DELIVERED',
                'message': message,
                'recipient': '+1-XXX-XXX-XXXX'
            }
            
        except Exception as e:
            print(f"[Alert Service] SMS simulation error: {e}")
            return {
                'sent': False,
                'status': 'FAILED',
                'error': str(e)
            }
    
    def get_alert_history(self, limit: int = 10) -> list:
        """
        Get recent alert history.
        
        Args:
            limit: Maximum number of alerts to return
        
        Returns:
            List of recent alerts
        """
        return self.alert_history[-limit:]
    
    def acknowledge_alert(self, alert_id: str) -> Dict:
        """
        Acknowledge an alert.
        
        Args:
            alert_id: Alert ID to acknowledge
        
        Returns:
            Acknowledgment status
        """
        for alert in self.alert_history:
            if alert['alert_id'] == alert_id:
                alert['acknowledged'] = True
                alert['acknowledged_at'] = datetime.now().isoformat()
                return {
                    'success': True,
                    'alert_id': alert_id,
                    'message': 'Alert acknowledged'
                }
        
        return {
            'success': False,
            'error': f'Alert {alert_id} not found'
        }
