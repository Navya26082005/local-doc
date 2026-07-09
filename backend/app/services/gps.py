import math
from sqlalchemy import func
from app.models import Doctor

class GPSService:
    @staticmethod
    def haversine_distance(lat1, lon1, lat2, lon2):
        """
        Calculate the great circle distance in kilometers between two points 
        on the earth (specified in decimal degrees).
        """
        if None in (lat1, lon1, lat2, lon2):
            return float('inf')
            
        # Convert decimal degrees to radians 
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

        # Haversine formula 
        dlat = lat2 - lat1 
        dlon = lon2 - lon1 
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.asin(math.sqrt(a)) 
        r = 6371.0 # Radius of earth in kilometers
        return c * r

    @classmethod
    def get_nearby_doctors(cls, patient_lat, patient_lng, max_distance_km=25.0):
        """
        Fetches all active/verified doctors and returns them sorted by distance.
        Includes computed distance in the result dictionary.
        """
        if None in (patient_lat, patient_lng):
            # Fallback to returning all approved doctors without distance
            approved_docs = Doctor.query.filter_by(verification_status='approved').all()
            return [doc.to_dict() for doc in approved_docs]
            
        approved_docs = Doctor.query.filter_by(verification_status='approved').all()
        nearby_doctors_list = []
        
        for doc in approved_docs:
            if doc.latitude is not None and doc.longitude is not None:
                dist = cls.haversine_distance(patient_lat, patient_lng, doc.latitude, doc.longitude)
                if dist <= max_distance_km:
                    doc_dict = doc.to_dict()
                    doc_dict['distance_km'] = round(dist, 2)
                    nearby_doctors_list.append(doc_dict)
            else:
                # If doctor has no coordinates, don't include in nearby GPS search, 
                # but they are still visible in standard specialty searches.
                pass
                
        # Sort by distance
        nearby_doctors_list.sort(key=lambda x: x.get('distance_km', float('inf')))
        return nearby_doctors_list
