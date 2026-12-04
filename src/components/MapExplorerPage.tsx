import { useMemo, useState } from 'react';
import { Clock, MapPin, Navigation, User } from 'lucide-react';
import type { ActivePage, Farmer, Product } from '../types/marketplace';
import { FarmMap } from './FarmMap';
import { SafeImage } from './SafeImage';

interface MapExplorerPageProps {
  farmers: Farmer[];
  products: Product[];
  initialFarmerId?: string;
  onNavigate: (page: ActivePage) => void;
}

export function MapExplorerPage({
  farmers,
  products,
  initialFarmerId,
  onNavigate,
}: MapExplorerPageProps) {
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>(
    initialFarmerId || farmers[0]?.id || ''
  );

  const selectedFarmer = useMemo(
    () => farmers.find((f) => f.id === selectedFarmerId) || farmers[0],
    [farmers, selectedFarmerId]
  );

  const selectedFarmerProducts = useMemo(
    () => products.filter((p) => p.farmerId === selectedFarmer?.id),
    [products, selectedFarmer]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-20">
      <div>
        <p className="text-xs font-medium text-[#5C4033]">
          Interactive OpenStreetMap Farm Locator
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1B4332] tracking-tight">
          Find Local Farms Near You
        </h1>
        <p className="mt-2 text-sm text-[#4A554E] max-w-2xl">
          Select any farm pin on the map or from the directory to view exact coordinates, driving
          directions, nearby landmarks, and freshly harvested produce.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Farm List + Selected Farm Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2.5">
            {farmers.map((farmer) => {
              const isSelected = farmer.id === selectedFarmer?.id;
              return (
                <button
                  key={farmer.id}
                  type="button"
                  onClick={() => setSelectedFarmerId(farmer.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-center gap-4 ${
                    isSelected
                      ? 'bg-[#F2F4EF] border-[#2D6A4F]'
                      : 'bg-white border-[#E2E7DD] hover:bg-[#FAFAF7]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#E6ECE1] shrink-0">
                    <SafeImage
                      src={farmer.profileImageUrl}
                      alt={farmer.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={farmer.name}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-base font-semibold text-[#1B4332] truncate">
                      {farmer.farmName}
                    </div>
                    <div className="text-xs text-[#4A554E] truncate">
                      {farmer.name} · {farmer.region}
                    </div>
                    <div className="text-xs text-[#5C4033] tabular-nums mt-0.5">
                      {farmer.latitude.toFixed(4)}, {farmer.longitude.toFixed(4)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedFarmer && (
            <div className="bg-white border border-[#E2E7DD] rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-[#5C4033]">
                    {selectedFarmer.region}
                    {selectedFarmer.isDemo ? ' · Demo Content' : ''}
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#1B4332]">
                    {selectedFarmer.farmName}
                  </h2>
                </div>
              </div>

              <div className="space-y-2 text-sm text-[#1A241E]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#2D6A4F] mt-0.5 shrink-0" />
                  <span>{selectedFarmer.addressLabel}</span>
                </div>
                {selectedFarmer.farmStandHours && (
                  <div className="flex items-start gap-2 text-xs text-[#4A554E]">
                    <Clock className="w-4 h-4 text-[#2D6A4F] mt-0.5 shrink-0" />
                    <span>{selectedFarmer.farmStandHours}</span>
                  </div>
                )}
              </div>

              {selectedFarmer.directionsNote && (
                <div className="pt-3 border-t border-[#E2E7DD]">
                  <div className="text-xs font-semibold text-[#5C4033]">Driving Directions</div>
                  <p className="mt-1 text-xs text-[#4A554E] leading-relaxed">
                    {selectedFarmer.directionsNote}
                  </p>
                </div>
              )}

              {selectedFarmer.nearbyLandmarks.length > 0 && (
                <div className="pt-3 border-t border-[#E2E7DD]">
                  <div className="text-xs font-semibold text-[#5C4033] mb-1.5">
                    Nearby Landmarks
                  </div>
                  <ul className="space-y-1 text-xs text-[#4A554E]">
                    {selectedFarmer.nearbyLandmarks.map((l) => (
                      <li key={l}>· {l}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedFarmerProducts.length > 0 && (
                <div className="pt-3 border-t border-[#E2E7DD]">
                  <div className="text-xs font-semibold text-[#5C4033] mb-2">
                    Available at This Farm
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedFarmerProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onNavigate({ view: 'product', productId: p.id })}
                        className="text-xs text-[#2D6A4F] hover:underline font-medium cursor-pointer"
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 flex flex-wrap gap-3">
                <a
                  href={`https://www.openstreetmap.org/directions?to=${selectedFarmer.latitude}%2C${selectedFarmer.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Directions (OSM)
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'farmer', farmerId: selectedFarmer.id })}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F2F4EF] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#E2E7DD] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  Farmer Profile
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive OpenStreetMap Canvas */}
        <div className="lg:col-span-7">
          <FarmMap
            farmers={farmers}
            selectedFarmerId={selectedFarmer?.id}
            onSelectFarmer={(id) => setSelectedFarmerId(id)}
            heightClass="h-[580px]"
          />
        </div>
      </div>
    </div>
  );
}
