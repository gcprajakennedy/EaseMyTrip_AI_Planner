#!/bin/bash

# Firebase & BigQuery Setup Script
# Run this after downloading firebase-service-account.json

echo "🔥 Firebase & BigQuery Setup Script"
echo "===================================="
echo ""

# Check if service account key exists
if [ ! -f "firebase-service-account.json" ]; then
    echo "❌ Error: firebase-service-account.json not found!"
    echo ""
    echo "Please download it from:"
    echo "https://console.firebase.google.com/ → Project Settings → Service Accounts"
    echo ""
    exit 1
fi

echo "✅ Service account key found"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
pip install firebase-admin google-cloud-firestore google-cloud-bigquery google-cloud-storage
echo ""

# Enable BigQuery API
echo "🔧 Enabling BigQuery API..."
gcloud services enable bigquery.googleapis.com --project=integral-accord-472414-t0
echo ""

# Set environment variable
export GOOGLE_APPLICATION_CREDENTIALS="firebase-service-account.json"
echo "✅ Environment variable set"
echo ""

# Test Firebase connection
echo "🧪 Testing Firebase connection..."
python3 -c "from firebase_config import initialize_firebase; result = initialize_firebase(); print('✅ Firebase Connected' if result else '❌ Firebase Failed')"
echo ""

# Test BigQuery connection
echo "🧪 Testing BigQuery connection..."
python3 -c "from bigquery_analytics import TravelAnalytics; ta = TravelAnalytics(); print('✅ BigQuery Connected')"
echo ""

echo "🎉 Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Start backend: python REALTIME_HYBRID_SOLUTION.py"
echo "2. Test endpoints in FIREBASE_BIGQUERY_SETUP.md"
echo "3. Build frontend analytics dashboard"
echo ""
