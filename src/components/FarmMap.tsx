import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Farmer } from '../types/marketplace';

interface FarmMapProps {
  farmers: Farmer[];
  selectedFarmerId?: string;
  onSelectFarmer?: (farmerId: string) => void;
  heightClass?: string;
  interactivePicker?: {
    latitude: number;
    longitude: number;
    onPickCoordinates: (lat: number, lng: number) => void;
  };
}

function createPinIcon(isSelected: boolean) {
  return L.divIcon({
    className: 'custom-farm-pin',
    html: `<div style="
      width: ${isSelected ? '32px' : '24px'};
      height: ${isSelected ? '32px' : '24px'};
      background: ${isSelected ? '#1B4332' : '#2D6A4F'};
      border: 3px solid #FFFFFF;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 10px rgba(27,67,50,0.35);
      display: flex;
      align-items: center;
      justify-content: center;
    "><div style="
      width: ${isSelected ? '8px' : '6px'};
      height: ${isSelected ? '8px' : '6px'};
      background: #FAFAF7;
      border-radius: 9999px;
      transform: rotate(45deg);
    "></div></div>`,
    iconSize: isSelected ? [32, 32] : [24, 24],
    iconAnchor: isSelected ? [16, 32] : [12, 24],
    popupAnchor: [0, -28],
  });
}

export function FarmMap({
  farmers,
  selectedFarmerId,
  onSelectFarmer,
  heightClass = 'h-[420px]',
  interactivePicker,
}: FarmMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = interactivePicker
      ? [interactivePicker.latitude, interactivePicker.longitude]
      : farmers[0]
      ? [farmers[0].latitude, farmers[0].longitude]
      : [38.4404, -122.7141];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: interactivePicker ? 13 : 10,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (interactivePicker) {
      const marker = L.marker([interactivePicker.latitude, interactivePicker.longitude], {
        icon: createPinIcon(true),
        draggable: true,
      }).addTo(group);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        interactivePicker.onPickCoordinates(
          Number(pos.lat.toFixed(5)),
          Number(pos.lng.toFixed(5))
        );
      });

      const handleMapClick = (e: L.LeafletMouseEvent) => {
        interactivePicker.onPickCoordinates(
          Number(e.latlng.lat.toFixed(5)),
          Number(e.latlng.lng.toFixed(5))
        );
      };
      map.on('click', handleMapClick);
      map.setView([interactivePicker.latitude, interactivePicker.longitude], map.getZoom(), {
        animate: true,
      });

      return () => {
        map.off('click', handleMapClick);
      };
    }

    const bounds: [number, number][] = [];
    farmers.forEach((farmer) => {
      const isSelected = farmer.id === selectedFarmerId;
      const marker = L.marker([farmer.latitude, farmer.longitude], {
        icon: createPinIcon(isSelected),
      }).addTo(group);

      const safeTitle = farmer.farmName.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeFarmer = farmer.name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeAddress = farmer.addressLabel.replace(/</g, '&lt;').replace(/>/g, '&gt;');

      marker.bindPopup(
        `<div style="min-width:180px;padding:2px 0;">
          <div style="font-weight:600;color:#1B4332;font-size:14px;">${safeTitle}</div>
          <div style="color:#5C4033;font-size:12px;margin-top:2px;">Grown by ${safeFarmer}</div>
          <div style="color:#4A554E;font-size:11px;margin-top:4px;">${safeAddress}</div>
        </div>`
      );

      marker.on('click', () => {
        onSelectFarmer?.(farmer.id);
      });

      if (isSelected) {
        marker.openPopup();
      }
      bounds.push([farmer.latitude, farmer.longitude]);
    });

    const selected = farmers.find((f) => f.id === selectedFarmerId);
    if (selected) {
      map.setView([selected.latitude, selected.longitude], 13, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 12 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    }
  }, [farmers, selectedFarmerId, onSelectFarmer, interactivePicker]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-[#E2E7DD] bg-[#F2F4EF]`}
      aria-label="Interactive OpenStreetMap showing local farm locations"
    />
  );
}
