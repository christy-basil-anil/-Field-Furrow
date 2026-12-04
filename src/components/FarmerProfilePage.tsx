import { Clock, Mail, MapPin, Navigation, Sprout } from 'lucide-react';
import type { ActivePage, Farmer, HarvestVideo, Product } from '../types/marketplace';
import { FarmMap } from './FarmMap';
import { SafeImage } from './SafeImage';

interface FarmerProfilePageProps {
  farmer: Farmer;
  allFarmers: Farmer[];
  farmerProducts: Product[];
  farmerVideos: HarvestVideo[];
  onNavigate: (page: ActivePage) => void;
}

export function FarmerProfilePage({
  farmer,
  allFarmers,
  farmerProducts,
  farmerVideos,
  onNavigate,
}: FarmerProfilePageProps) {
  const osmDirectionsUrl = `https://www.openstreetmap.org/directions?to=${farmer.latitude}%2C${farmer.longitude}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 pb-20">
      {/* Farmer Switcher Bar */}
      {allFarmers.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#E2E7DD]">
          <span className="text-xs font-medium text-[#5C4033] mr-2">Local Growers:</span>
          {allFarmers.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate({ view: 'farmer', farmerId: item.id })}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                item.id === farmer.id
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-[#F2F4EF] text-[#1B4332] hover:bg-[#E2E7DD]'
              }`}
            >
              {item.name} · {item.farmName}
            </button>
          ))}
        </div>
      )}

      {/* Farmer Hero Header */}
      <section className="bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E2E7DD] bg-[#F2F4EF]">
              <SafeImage
                src={farmer.profileImageUrl}
                alt={`${farmer.name} at ${farmer.farmName}`}
                className="w-full h-full object-cover"
                fallbackLabel={farmer.name}
              />
            </div>

            {farmer.farmPhotos.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                {farmer.farmPhotos.slice(0, 2).map((photoUrl, idx) => (
                  <div
                    key={`${photoUrl}-${idx}`}
                    className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E7DD] bg-[#F2F4EF]"
                  >
                    <SafeImage
                      src={photoUrl}
                      alt={`${farmer.farmName} field view ${idx + 1}`}
                      className="w-full h-full object-cover"
                      fallbackLabel={farmer.farmName}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="text-xs text-[#5C4033]">
              {farmer.region}
              {farmer.isDemo ? ' · Demo Content' : ''}
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B4332] tracking-tight">
                {farmer.name}
              </h1>
              <p className="mt-1 font-display text-xl text-[#2D6A4F]">{farmer.farmName}</p>
            </div>

            <p className="text-base text-[#1A241E] leading-relaxed">{farmer.bio}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#E2E7DD]">
              <div>
                <h2 className="text-xs font-semibold text-[#5C4033] uppercase tracking-wider">
                  Farming &amp; Harvest Practices
                </h2>
                <p className="mt-2 text-sm text-[#4A554E] leading-relaxed">
                  {farmer.harvestPractices}
                </p>
              </div>

              <div className="space-y-3">
                <h2 className="text-xs font-semibold text-[#5C4033] uppercase tracking-wider">
                  Farm Stand &amp; Contact
                </h2>
                {farmer.farmStandHours && (
                  <div className="flex items-start gap-2 text-sm text-[#1A241E]">
                    <Clock className="w-4 h-4 text-[#2D6A4F] mt-0.5 shrink-0" />
                    <span>{farmer.farmStandHours}</span>
                  </div>
                )}
                {farmer.publicContact && (
                  <div className="flex items-start gap-2 text-sm text-[#1A241E]">
                    <Mail className="w-4 h-4 text-[#2D6A4F] mt-0.5 shrink-0" />
                    <span>{farmer.publicContact}</span>
                  </div>
                )}
                <div className="flex items-start gap-2 text-sm text-[#1A241E]">
                  <MapPin className="w-4 h-4 text-[#2D6A4F] mt-0.5 shrink-0" />
                  <span>{farmer.addressLabel}</span>
                </div>
              </div>
            </div>

            {farmer.specialties.length > 0 && (
              <div className="pt-4 border-t border-[#E2E7DD] text-xs text-[#4A554E]">
                <span className="font-semibold text-[#5C4033]">Specialties: </span>
                {farmer.specialties.join(' · ')}
              </div>
            )}

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'map', focusFarmerId: farmer.id })}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                View Farm Location
              </button>
              <a
                href={osmDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F2F4EF] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#E2E7DD] transition-colors"
              >
                <Navigation className="w-4 h-4 text-[#2D6A4F]" />
                Open Driving Directions
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Fruits and Vegetables Cultivated */}
      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
            Fruits &amp; Vegetables Grown at {farmer.farmName}
          </h2>
          <span className="text-xs text-[#5C4033] tabular-nums">
            {farmerProducts.length} {farmerProducts.length === 1 ? 'crop' : 'crops'}
          </span>
        </div>

        {farmerProducts.length === 0 ? (
          <div className="mt-6 p-8 bg-white border border-[#E2E7DD] rounded-2xl text-center text-sm text-[#4A554E]">
            <Sprout className="w-6 h-6 text-[#2D6A4F] mx-auto mb-2" />
            No active crops listed yet for this farm.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {farmerProducts.map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => onNavigate({ view: 'product', productId: prod.id })}
                className="text-left bg-white border border-[#E2E7DD] rounded-2xl overflow-hidden hover:border-[#2D6A4F]/50 transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F2F4EF] overflow-hidden">
                  <SafeImage
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={prod.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-[#5C4033]">
                    {prod.category}
                    {prod.isDemo ? ' · Demo Content' : ''}
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <span className="font-display text-lg font-semibold text-[#1B4332]">
                      {prod.name}
                    </span>
                    <span className="text-sm font-semibold text-[#1B4332] tabular-nums shrink-0">
                      ₹{prod.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}/{prod.unit}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#4A554E] leading-relaxed line-clamp-2">
                    {prod.shortDescription}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Farmer Cultivation & Harvesting Videos */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
          Farming &amp; Harvesting Videos
        </h2>

        {farmerVideos.length === 0 ? (
          <div className="mt-6 p-8 bg-white border border-[#E2E7DD] rounded-2xl text-sm text-[#4A554E]">
            No field videos uploaded yet. Farmers can upload authentic harvesting clips from the
            Farmer Dashboard.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {farmerVideos.map((vid) => (
              <div
                key={vid.id}
                className="bg-white border border-[#E2E7DD] rounded-2xl p-6 space-y-4"
              >
                <div className="aspect-video rounded-xl overflow-hidden bg-[#1A241E] border border-[#E2E7DD]">
                  <video
                    src={vid.videoUrl}
                    poster={vid.posterUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs text-[#5C4033]">
                  {vid.farmerName} · {vid.durationLabel}
                  {vid.isDemo ? ' · Demo Content' : ' · Farmer Upload'}
                </div>
                <h3 className="font-display text-xl font-semibold text-[#1B4332]">{vid.title}</h3>
                <p className="text-sm text-[#1A241E] leading-relaxed">“{vid.farmerIntro}”</p>
                <p className="text-xs text-[#4A554E] leading-relaxed">{vid.cultivationNotes}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Farm Location Map */}
      <section className="bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
              Exact Farm Location
            </h2>
            <p className="text-sm text-[#4A554E]">{farmer.addressLabel}</p>
            <div className="text-xs text-[#5C4033] tabular-nums">
              Coordinates: {farmer.latitude.toFixed(5)}, {farmer.longitude.toFixed(5)}
            </div>
            {farmer.directionsNote && (
              <p className="text-sm text-[#1A241E] leading-relaxed">{farmer.directionsNote}</p>
            )}
            {farmer.nearbyLandmarks.length > 0 && (
              <div className="pt-3 border-t border-[#E2E7DD]">
                <div className="text-xs font-semibold text-[#5C4033] mb-1.5">Nearby Landmarks</div>
                <ul className="space-y-1 text-xs text-[#4A554E]">
                  {farmer.nearbyLandmarks.map((l) => (
                    <li key={l}>· {l}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <FarmMap farmers={[farmer]} selectedFarmerId={farmer.id} heightClass="h-[360px]" />
          </div>
        </div>
      </section>
    </div>
  );
}
