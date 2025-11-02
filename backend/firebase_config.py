"""
Firebase Configuration & Services
Handles Authentication, Firestore, and Cloud Storage
"""
import os
import firebase_admin
from firebase_admin import credentials, auth, firestore, storage
from datetime import datetime
import json
import logging

logger = logging.getLogger(__name__)

# Initialize Firebase Admin SDK
def initialize_firebase():
    """Initialize Firebase with service account"""
    try:
        # Check if already initialized
        if len(firebase_admin._apps) > 0:
            logger.info("✅ Firebase already initialized")
            return True
            
        # Use service account key from environment or file
        cred_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_KEY', 'firebase-service-account.json')
        
        if os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred, {
                'storageBucket': os.getenv('FIREBASE_STORAGE_BUCKET', 'your-project-id.appspot.com')
            })
            logger.info("✅ Firebase initialized with service account")
            return True
        else:
            # Try default credentials (for Cloud Run/GCP environment)
            cred = credentials.ApplicationDefault()
            firebase_admin.initialize_app(cred)
            logger.info("✅ Firebase initialized with default credentials")
            return True
            
    except Exception as e:
        logger.error(f"❌ Firebase initialization error: {e}")
        return False


# Firestore Database Operations
class FirestoreDB:
    """Firestore database operations"""
    
    def __init__(self):
        self.db = firestore.client()
    
    def save_trip(self, user_id: str, trip_data: dict) -> str:
        """Save trip booking to Firestore"""
        try:
            trip_ref = self.db.collection('trips').document()
            trip_data.update({
                'user_id': user_id,
                'created_at': firestore.SERVER_TIMESTAMP,
                'status': 'confirmed'
            })
            trip_ref.set(trip_data)
            logger.info(f"✅ Trip saved: {trip_ref.id}")
            return trip_ref.id
        except Exception as e:
            logger.error(f"❌ Error saving trip: {e}")
            return None
    
    def get_user_trips(self, user_id: str) -> list:
        """Get all trips for a user"""
        try:
            trips_ref = self.db.collection('trips').where('user_id', '==', user_id).order_by('created_at', direction=firestore.Query.DESCENDING)
            trips = []
            for doc in trips_ref.stream():
                trip = doc.to_dict()
                trip['id'] = doc.id
                trips.append(trip)
            return trips
        except Exception as e:
            logger.error(f"❌ Error fetching trips: {e}")
            return []
    
    def save_user_preferences(self, user_id: str, preferences: dict) -> bool:
        """Save user preferences"""
        try:
            user_ref = self.db.collection('users').document(user_id)
            user_ref.set({
                'preferences': preferences,
                'updated_at': firestore.SERVER_TIMESTAMP
            }, merge=True)
            return True
        except Exception as e:
            logger.error(f"❌ Error saving preferences: {e}")
            return False
    
    def get_user_preferences(self, user_id: str) -> dict:
        """Get user preferences"""
        try:
            user_ref = self.db.collection('users').document(user_id)
            doc = user_ref.get()
            if doc.exists:
                return doc.to_dict().get('preferences', {})
            return {}
        except Exception as e:
            logger.error(f"❌ Error fetching preferences: {e}")
            return {}
    
    def log_search(self, search_data: dict) -> bool:
        """Log search query for analytics"""
        try:
            search_ref = self.db.collection('search_logs').document()
            search_data.update({
                'timestamp': firestore.SERVER_TIMESTAMP
            })
            search_ref.set(search_data)
            return True
        except Exception as e:
            logger.error(f"❌ Error logging search: {e}")
            return False


# Cloud Storage Operations
class FirebaseStorage:
    """Firebase Cloud Storage operations"""
    
    def __init__(self):
        try:
            # Try to get bucket, handle if not configured
            bucket_name = os.getenv('FIREBASE_STORAGE_BUCKET')
            if bucket_name:
                self.bucket = storage.bucket(bucket_name)
            else:
                self.bucket = storage.bucket()
        except Exception as e:
            logger.warning(f"Storage bucket not configured: {e}")
            self.bucket = None
    
    def upload_itinerary(self, user_id: str, trip_id: str, file_content: bytes, filename: str) -> str:
        """Upload itinerary PDF to Cloud Storage"""
        try:
            blob_path = f"itineraries/{user_id}/{trip_id}/{filename}"
            blob = self.bucket.blob(blob_path)
            blob.upload_from_string(file_content, content_type='application/pdf')
            
            # Make it publicly accessible (optional)
            blob.make_public()
            
            logger.info(f"✅ Itinerary uploaded: {blob_path}")
            return blob.public_url
        except Exception as e:
            logger.error(f"❌ Error uploading itinerary: {e}")
            return None
    
    def get_itinerary_url(self, user_id: str, trip_id: str, filename: str) -> str:
        """Get signed URL for itinerary"""
        try:
            blob_path = f"itineraries/{user_id}/{trip_id}/{filename}"
            blob = self.bucket.blob(blob_path)
            
            # Generate signed URL (valid for 1 hour)
            from datetime import timedelta
            url = blob.generate_signed_url(expiration=timedelta(hours=1))
            return url
        except Exception as e:
            logger.error(f"❌ Error generating URL: {e}")
            return None


# Authentication Helper
class FirebaseAuth:
    """Firebase Authentication operations"""
    
    @staticmethod
    def verify_token(id_token: str) -> dict:
        """Verify Firebase ID token"""
        try:
            decoded_token = auth.verify_id_token(id_token)
            return decoded_token
        except Exception as e:
            logger.error(f"❌ Token verification failed: {e}")
            return None
    
    @staticmethod
    def create_custom_token(uid: str) -> str:
        """Create custom token for user"""
        try:
            custom_token = auth.create_custom_token(uid)
            return custom_token.decode('utf-8')
        except Exception as e:
            logger.error(f"❌ Error creating token: {e}")
            return None
