"""
Comprehensive Indian Airport Codes Database
Maps cities/states to their IATA codes and full names
"""

INDIAN_AIRPORTS = {
    # Major Metro Cities
    "mumbai": {"code": "BOM", "city": "Mumbai", "airport": "Chhatrapati Shivaji International Airport"},
    "delhi": {"code": "DEL", "city": "Delhi", "airport": "Indira Gandhi International Airport"},
    "bangalore": {"code": "BLR", "city": "Bangalore", "airport": "Kempegowda International Airport"},
    "bengaluru": {"code": "BLR", "city": "Bengaluru", "airport": "Kempegowda International Airport"},
    "chennai": {"code": "MAA", "city": "Chennai", "airport": "Chennai International Airport"},
    "kolkata": {"code": "CCU", "city": "Kolkata", "airport": "Netaji Subhas Chandra Bose International Airport"},
    "hyderabad": {"code": "HYD", "city": "Hyderabad", "airport": "Rajiv Gandhi International Airport"},
    
    # North India
    "agra": {"code": "AGR", "city": "Agra", "airport": "Agra Airport"},
    "amritsar": {"code": "ATQ", "city": "Amritsar", "airport": "Sri Guru Ram Dass Jee International Airport"},
    "chandigarh": {"code": "IXC", "city": "Chandigarh", "airport": "Chandigarh International Airport"},
    "dehradun": {"code": "DED", "city": "Dehradun", "airport": "Jolly Grant Airport"},
    "jammu": {"code": "IXJ", "city": "Jammu", "airport": "Jammu Airport"},
    "lucknow": {"code": "LKO", "city": "Lucknow", "airport": "Chaudhary Charan Singh International Airport"},
    "srinagar": {"code": "SXR", "city": "Srinagar", "airport": "Sheikh ul-Alam International Airport"},
    "varanasi": {"code": "VNS", "city": "Varanasi", "airport": "Lal Bahadur Shastri International Airport"},
    
    # Rajasthan
    "jaipur": {"code": "JAI", "city": "Jaipur", "airport": "Jaipur International Airport"},
    "jodhpur": {"code": "JDH", "city": "Jodhpur", "airport": "Jodhpur Airport"},
    "udaipur": {"code": "UDR", "city": "Udaipur", "airport": "Maharana Pratap Airport"},
    "rajasthan": {"code": "JAI", "city": "Jaipur", "airport": "Jaipur International Airport"},  # Default for state
    
    # West India
    "ahmedabad": {"code": "AMD", "city": "Ahmedabad", "airport": "Sardar Vallabhbhai Patel International Airport"},
    "goa": {"code": "GOI", "city": "Goa", "airport": "Goa International Airport"},
    "pune": {"code": "PNQ", "city": "Pune", "airport": "Pune Airport"},
    "surat": {"code": "STV", "city": "Surat", "airport": "Surat Airport"},
    
    # South India
    "coimbatore": {"code": "CJB", "city": "Coimbatore", "airport": "Coimbatore International Airport"},
    "kochi": {"code": "COK", "city": "Kochi", "airport": "Cochin International Airport"},
    "cochin": {"code": "COK", "city": "Kochi", "airport": "Cochin International Airport"},
    "kerala": {"code": "COK", "city": "Kochi", "airport": "Cochin International Airport"},  # Default for state
    "madurai": {"code": "IXM", "city": "Madurai", "airport": "Madurai Airport"},
    "thiruvananthapuram": {"code": "TRV", "city": "Thiruvananthapuram", "airport": "Trivandrum International Airport"},
    "trivandrum": {"code": "TRV", "city": "Trivandrum", "airport": "Trivandrum International Airport"},
    "vijayawada": {"code": "VGA", "city": "Vijayawada", "airport": "Vijayawada Airport"},
    "visakhapatnam": {"code": "VTZ", "city": "Visakhapatnam", "airport": "Visakhapatnam Airport"},
    "vizag": {"code": "VTZ", "city": "Visakhapatnam", "airport": "Visakhapatnam Airport"},
    
    # Karnataka
    "mangalore": {"code": "IXE", "city": "Mangalore", "airport": "Mangalore International Airport"},
    "karnataka": {"code": "BLR", "city": "Bangalore", "airport": "Kempegowda International Airport"},  # Default for state
    
    # Tamil Nadu
    "tamilnadu": {"code": "MAA", "city": "Chennai", "airport": "Chennai International Airport"},  # Default for state
    "tamil nadu": {"code": "MAA", "city": "Chennai", "airport": "Chennai International Airport"},
    
    # East India
    "bhubaneswar": {"code": "BBI", "city": "Bhubaneswar", "airport": "Biju Patnaik International Airport"},
    "guwahati": {"code": "GAU", "city": "Guwahati", "airport": "Lokpriya Gopinath Bordoloi International Airport"},
    "imphal": {"code": "IMF", "city": "Imphal", "airport": "Imphal Airport"},
    "patna": {"code": "PAT", "city": "Patna", "airport": "Jay Prakash Narayan International Airport"},
    "ranchi": {"code": "IXR", "city": "Ranchi", "airport": "Birsa Munda Airport"},
    
    # Northeast
    "bagdogra": {"code": "IXB", "city": "Bagdogra", "airport": "Bagdogra Airport"},
    
    # Union Territories
    "port blair": {"code": "IXZ", "city": "Port Blair", "airport": "Veer Savarkar International Airport"},
    "portblair": {"code": "IXZ", "city": "Port Blair", "airport": "Veer Savarkar International Airport"},
    
    # Hill Stations & Tourist Places
    "leh": {"code": "IXL", "city": "Leh", "airport": "Kushok Bakula Rimpochee Airport"},
    "ladakh": {"code": "IXL", "city": "Leh", "airport": "Kushok Bakula Rimpochee Airport"},
    "shimla": {"code": "SLV", "city": "Shimla", "airport": "Shimla Airport"},
}


def get_airport_info(location: str) -> dict:
    """
    Get airport information for a location
    Returns dict with code, city, and airport name
    """
    location_lower = location.lower().strip()
    
    if location_lower in INDIAN_AIRPORTS:
        return INDIAN_AIRPORTS[location_lower]
    
    # If not found, try to find partial match
    for key, value in INDIAN_AIRPORTS.items():
        if location_lower in key or key in location_lower:
            return value
    
    # Default fallback
    return {
        "code": location[:3].upper(),
        "city": location.title(),
        "airport": f"{location.title()} Airport"
    }


def get_iata_code(location: str) -> str:
    """Get IATA code for a location"""
    info = get_airport_info(location)
    return info["code"]


def get_city_name(location: str) -> str:
    """Get proper city name for a location"""
    info = get_airport_info(location)
    return info["city"]


def get_all_airports() -> list:
    """Get list of all airports for autocomplete"""
    airports = []
    seen = set()
    
    for key, value in INDIAN_AIRPORTS.items():
        if value["code"] not in seen:
            airports.append({
                "code": value["code"],
                "city": value["city"],
                "airport": value["airport"],
                "search_key": key
            })
            seen.add(value["code"])
    
    return sorted(airports, key=lambda x: x["city"])
