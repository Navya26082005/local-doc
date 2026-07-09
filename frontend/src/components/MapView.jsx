import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Resolve Leaflet marker assets issue in Vite
import markerIconUrl from 'leaflet/dist/images/marker-icon.png';
import markerRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerRetinaUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Patient Marker (Blue Pulse)
const PatientIcon = L.divIcon({
  html: `<div class="relative flex items-center justify-center w-6 h-6">
           <span class="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75 animate-ping"></span>
           <span class="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
         </div>`,
  className: 'custom-patient-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

// Doctor Marker (Green/Red depends on status)
const createDoctorIcon = (status) => {
  const color = status === 'available' ? 'bg-emerald-500' : status === 'busy' ? 'bg-amber-500' : 'bg-slate-400';
  return L.divIcon({
    html: `<div class="relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg bg-white">
             <span class="w-3 h-3 rounded-full ${color}"></span>
             <span class="absolute top-0 right-0 w-2.5 h-2.5 rounded-full ${color} animate-pulse"></span>
           </div>`,
    className: 'custom-doctor-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32]
  });
};

// Component to dynamically recenter map when inputs change
function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 13);
    }
  }, [center, map]);
  return null;
}

export default function MapView({ doctors = [], patientLocation = null, onSelectDoctor = null }) {
  // Center coordinates (default: Hyderabad)
  const defaultCenter = [17.3850, 78.4867];
  const mapCenter = patientLocation 
    ? [patientLocation.lat, patientLocation.lng] 
    : (doctors.length > 0 && doctors[0].latitude ? [doctors[0].latitude, doctors[0].longitude] : defaultCenter);

  return (
    <div className="h-[350px] w-full overflow-hidden rounded-2xl border border-slate-100 shadow-inner md:h-[450px]">
      <MapContainer
        center={mapCenter}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <RecenterMap center={mapCenter} />

        {/* Patient Marker */}
        {patientLocation && (
          <Marker position={[patientLocation.lat, patientLocation.lng]} icon={PatientIcon}>
            <Popup>
              <div className="font-semibold text-slate-800">Your Location</div>
            </Popup>
          </Marker>
        )}

        {/* Doctor Markers */}
        {doctors.map((doc) => {
          if (!doc.latitude || !doc.longitude) return null;
          
          return (
            <Marker
              key={doc.id}
              position={[doc.latitude, doc.longitude]}
              icon={createDoctorIcon(doc.availability_status)}
            >
              <Popup>
                <div className="p-1">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                    {doc.user_details?.name}
                    {doc.is_verified && (
                      <span className="inline-flex rounded bg-blue-50 px-1 py-0.5 text-[10px] font-bold text-blue-600">✓</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">{doc.specialty}</div>
                  <div className="mt-1 text-xs font-semibold text-slate-700">
                    Fee: ₹{doc.consultation_fee}
                  </div>
                  <div className="mt-1 text-[11px] capitalize text-slate-500">
                    Status: <span className={doc.availability_status === 'available' ? 'text-emerald-600 font-semibold' : 'text-slate-600'}>{doc.availability_status}</span>
                  </div>
                  {onSelectDoctor && (
                    <button
                      onClick={() => onSelectDoctor(doc.id)}
                      className="mt-2 block w-full rounded bg-medical-600 py-1 text-center text-xs font-medium text-white hover:bg-medical-700"
                    >
                      View Profile
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
 L.Marker.prototype.options.icon = DefaultIcon;
