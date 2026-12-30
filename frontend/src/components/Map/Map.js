import { useEffect } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from 'react-leaflet';
import { toast } from 'react-toastify';
import Icon from '../Icon/Icon';
import classes from './map.module.css';

const INDIA = { center: [22, 79], zoom: 4 };
const CLOSE_ZOOM = 13;

const markerIcon = new L.Icon({
  iconUrl: '/marker-icon-2x.png',
  iconSize: [25, 41],
  iconAnchor: [12.5, 41],
  popupAnchor: [0, -41],
});

export default function Map({ readonly, location, onChange }) {
  return (
    <MapContainer
      className={classes.map}
      center={location ?? INDIA.center}
      zoom={location ? CLOSE_ZOOM : INDIA.zoom}
      scrollWheelZoom={!readonly}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <LocationMarker
        readonly={readonly}
        location={location}
        onChange={onChange}
      />
    </MapContainer>
  );
}

function LocationMarker({ readonly, location, onChange }) {
  const map = useMapEvents({
    click({ latlng }) {
      if (!readonly) onChange(latlng);
    },
    locationfound({ latlng }) {
      onChange(latlng);
      map.flyTo(latlng, CLOSE_ZOOM);
    },
    locationerror() {
      toast.error('Your location was not found. Tap the map instead');
    },
  });

  // Without this, a click on the button would also place the marker below it.
  const ignoreMapClicks = element =>
    element && L.DomEvent.disableClickPropagation(element);

  useEffect(() => {
    // The map measures itself before the page layout is ready.
    const timer = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(timer);
  }, [map]);

  return (
    <>
      {!readonly && (
        <button
          type="button"
          ref={ignoreMapClicks}
          className={classes.findLocation}
          onClick={() => map.locate()}
        >
          <Icon name="locate" />
          Find My Location
        </button>
      )}

      {location && (
        <Marker
          position={location}
          icon={markerIcon}
          draggable={!readonly}
          eventHandlers={{
            dragend: event => onChange(event.target.getLatLng()),
          }}
        >
          <Popup>Delivery location</Popup>
        </Marker>
      )}
    </>
  );
}
