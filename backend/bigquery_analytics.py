"""
BigQuery Analytics for Travel Insights
Provides analytics on bookings, price trends, and popular destinations
"""
import os
from google.cloud import bigquery
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class TravelAnalytics:
    """BigQuery analytics for travel data"""
    
    def __init__(self):
        self.client = bigquery.Client()
        # Use BigQuery project ID (same as Firebase project)
        self.project_id = os.getenv('BIGQUERY_PROJECT_ID', os.getenv('FIREBASE_PROJECT_ID', 'easemytrip-ai'))
        self.dataset_id = os.getenv('BIGQUERY_DATASET', 'travel_analytics')
        self.ensure_dataset_exists()
    
    def ensure_dataset_exists(self):
        """Create dataset if it doesn't exist"""
        try:
            dataset_ref = f"{self.project_id}.{self.dataset_id}"
            self.client.get_dataset(dataset_ref)
            logger.info(f"✅ Dataset exists: {dataset_ref}")
        except Exception:
            dataset = bigquery.Dataset(f"{self.project_id}.{self.dataset_id}")
            dataset.location = "US"
            self.client.create_dataset(dataset)
            logger.info(f"✅ Created dataset: {dataset_ref}")
            self.create_tables()
    
    def create_tables(self):
        """Create BigQuery tables for analytics"""
        
        # Bookings table schema
        bookings_schema = [
            bigquery.SchemaField("booking_id", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("user_id", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("origin", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("destination", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("departure_date", "DATE", mode="REQUIRED"),
            bigquery.SchemaField("return_date", "DATE", mode="REQUIRED"),
            bigquery.SchemaField("travelers", "INTEGER", mode="REQUIRED"),
            bigquery.SchemaField("flight_price", "FLOAT", mode="REQUIRED"),
            bigquery.SchemaField("hotel_price", "FLOAT", mode="REQUIRED"),
            bigquery.SchemaField("total_price", "FLOAT", mode="REQUIRED"),
            bigquery.SchemaField("booking_timestamp", "TIMESTAMP", mode="REQUIRED"),
            bigquery.SchemaField("currency", "STRING", mode="REQUIRED"),
        ]
        
        # Search logs table schema
        search_schema = [
            bigquery.SchemaField("search_id", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("user_id", "STRING"),
            bigquery.SchemaField("origin", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("destination", "STRING", mode="REQUIRED"),
            bigquery.SchemaField("search_date", "DATE", mode="REQUIRED"),
            bigquery.SchemaField("travelers", "INTEGER"),
            bigquery.SchemaField("budget", "STRING"),
            bigquery.SchemaField("timestamp", "TIMESTAMP", mode="REQUIRED"),
        ]
        
        # Create tables
        tables = {
            'bookings': bookings_schema,
            'search_logs': search_schema
        }
        
        for table_name, schema in tables.items():
            table_ref = f"{self.project_id}.{self.dataset_id}.{table_name}"
            try:
                table = bigquery.Table(table_ref, schema=schema)
                self.client.create_table(table)
                logger.info(f"✅ Created table: {table_name}")
            except Exception as e:
                logger.info(f"ℹ️ Table {table_name} may already exist: {e}")
    
    def log_booking(self, booking_data: dict) -> bool:
        """Insert booking record into BigQuery"""
        try:
            table_ref = f"{self.project_id}.{self.dataset_id}.bookings"
            rows_to_insert = [{
                "booking_id": booking_data.get('booking_id'),
                "user_id": booking_data.get('user_id', 'anonymous'),
                "origin": booking_data.get('origin'),
                "destination": booking_data.get('destination'),
                "departure_date": booking_data.get('departure_date'),
                "return_date": booking_data.get('return_date'),
                "travelers": booking_data.get('travelers', 1),
                "flight_price": float(booking_data.get('flight_price', 0)),
                "hotel_price": float(booking_data.get('hotel_price', 0)),
                "total_price": float(booking_data.get('total_price', 0)),
                "booking_timestamp": datetime.now().isoformat(),
                "currency": booking_data.get('currency', 'INR')
            }]
            
            errors = self.client.insert_rows_json(table_ref, rows_to_insert)
            if errors:
                logger.error(f"❌ BigQuery insert errors: {errors}")
                return False
            
            logger.info(f"✅ Booking logged to BigQuery: {booking_data.get('booking_id')}")
            return True
        except Exception as e:
            logger.error(f"❌ Error logging booking: {e}")
            return False
    
    def log_search(self, search_data: dict) -> bool:
        """Insert search log into BigQuery"""
        try:
            table_ref = f"{self.project_id}.{self.dataset_id}.search_logs"
            rows_to_insert = [{
                "search_id": search_data.get('search_id'),
                "user_id": search_data.get('user_id', 'anonymous'),
                "origin": search_data.get('origin'),
                "destination": search_data.get('destination'),
                "search_date": search_data.get('search_date'),
                "travelers": search_data.get('travelers'),
                "budget": search_data.get('budget'),
                "timestamp": datetime.now().isoformat()
            }]
            
            errors = self.client.insert_rows_json(table_ref, rows_to_insert)
            if not errors:
                logger.info(f"✅ Search logged to BigQuery")
                return True
            return False
        except Exception as e:
            logger.error(f"❌ Error logging search: {e}")
            return False
    
    def get_popular_destinations(self, limit: int = 10) -> list:
        """Get most popular destinations from BigQuery"""
        try:
            query = f"""
            SELECT 
                destination,
                COUNT(*) as search_count,
                AVG(travelers) as avg_travelers
            FROM `{self.project_id}.{self.dataset_id}.search_logs`
            WHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
            GROUP BY destination
            ORDER BY search_count DESC
            LIMIT {limit}
            """
            
            query_job = self.client.query(query)
            results = []
            for row in query_job:
                results.append({
                    'destination': row.destination,
                    'search_count': row.search_count,
                    'avg_travelers': float(row.avg_travelers) if row.avg_travelers else 0
                })
            
            logger.info(f"✅ Retrieved {len(results)} popular destinations")
            return results
        except Exception as e:
            logger.error(f"❌ Error querying popular destinations: {e}")
            return []
    
    def get_price_trends(self, origin: str, destination: str, days: int = 90) -> dict:
        """Get price trends for a route"""
        try:
            query = f"""
            SELECT 
                DATE(booking_timestamp) as date,
                AVG(flight_price) as avg_flight_price,
                AVG(hotel_price) as avg_hotel_price,
                AVG(total_price) as avg_total_price,
                COUNT(*) as booking_count
            FROM `{self.project_id}.{self.dataset_id}.bookings`
            WHERE origin = @origin 
                AND destination = @destination
                AND booking_timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL {days} DAY)
            GROUP BY date
            ORDER BY date DESC
            """
            
            job_config = bigquery.QueryJobConfig(
                query_parameters=[
                    bigquery.ScalarQueryParameter("origin", "STRING", origin),
                    bigquery.ScalarQueryParameter("destination", "STRING", destination),
                ]
            )
            
            query_job = self.client.query(query, job_config=job_config)
            trends = []
            for row in query_job:
                trends.append({
                    'date': row.date.isoformat(),
                    'avg_flight_price': float(row.avg_flight_price) if row.avg_flight_price else 0,
                    'avg_hotel_price': float(row.avg_hotel_price) if row.avg_hotel_price else 0,
                    'avg_total_price': float(row.avg_total_price) if row.avg_total_price else 0,
                    'booking_count': row.booking_count
                })
            
            logger.info(f"✅ Retrieved price trends: {len(trends)} data points")
            return {
                'origin': origin,
                'destination': destination,
                'trends': trends
            }
        except Exception as e:
            logger.error(f"❌ Error querying price trends: {e}")
            return {'origin': origin, 'destination': destination, 'trends': []}
    
    def get_user_analytics(self, user_id: str) -> dict:
        """Get analytics for specific user"""
        try:
            query = f"""
            SELECT 
                COUNT(*) as total_bookings,
                SUM(total_price) as total_spent,
                AVG(total_price) as avg_booking_value,
                COUNT(DISTINCT destination) as destinations_visited
            FROM `{self.project_id}.{self.dataset_id}.bookings`
            WHERE user_id = @user_id
            """
            
            job_config = bigquery.QueryJobConfig(
                query_parameters=[
                    bigquery.ScalarQueryParameter("user_id", "STRING", user_id),
                ]
            )
            
            query_job = self.client.query(query, job_config=job_config)
            for row in query_job:
                return {
                    'total_bookings': row.total_bookings,
                    'total_spent': float(row.total_spent) if row.total_spent else 0,
                    'avg_booking_value': float(row.avg_booking_value) if row.avg_booking_value else 0,
                    'destinations_visited': row.destinations_visited
                }
            
            return {}
        except Exception as e:
            logger.error(f"❌ Error querying user analytics: {e}")
            return {}
    
    def get_best_time_to_book(self, destination: str) -> dict:
        """Analyze best time to book for a destination"""
        try:
            query = f"""
            SELECT 
                EXTRACT(MONTH FROM departure_date) as month,
                AVG(total_price) as avg_price,
                COUNT(*) as booking_count
            FROM `{self.project_id}.{self.dataset_id}.bookings`
            WHERE destination = @destination
            GROUP BY month
            ORDER BY avg_price ASC
            """
            
            job_config = bigquery.QueryJobConfig(
                query_parameters=[
                    bigquery.ScalarQueryParameter("destination", "STRING", destination),
                ]
            )
            
            query_job = self.client.query(query, job_config=job_config)
            monthly_data = []
            for row in query_job:
                monthly_data.append({
                    'month': int(row.month),
                    'avg_price': float(row.avg_price) if row.avg_price else 0,
                    'booking_count': row.booking_count
                })
            
            # Find cheapest month
            if monthly_data:
                cheapest = min(monthly_data, key=lambda x: x['avg_price'])
                return {
                    'destination': destination,
                    'best_month': cheapest['month'],
                    'avg_price': cheapest['avg_price'],
                    'monthly_breakdown': monthly_data
                }
            
            return {'destination': destination, 'monthly_breakdown': []}
        except Exception as e:
            logger.error(f"❌ Error analyzing best time to book: {e}")
            return {'destination': destination, 'monthly_breakdown': []}
