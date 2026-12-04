import { ArrowLeft, Calendar, MapPin, Navigation, Sprout, User } from 'lucide-react';
import type { ActivePage, Farmer, HarvestVideo, Product } from '../types/marketplace';
import { FarmMap } from './FarmMap';
import { SafeImage } from './SafeImage';

interface ProductDetailPageProps {
  product: Product;
  farmer?: Farmer;
  videos: HarvestVideo[];
  relatedProducts: Product[];
  onNavigate: (page: ActivePage) => void;
}

export function ProductDetailPage({
  product,
  farmer,
  videos,
  relatedProducts,
  onNavigate,
}: ProductDetailPageProps) {
  const matchedVideo =
    videos.find((v) => v.productId === product.id) ||
    videos.find((v) => v.farmerId === product.farmerId);

  const osmDirectionsUrl = farmer
    ? `https://www.openstreetmap.org/directions?to=${farmer.latitude}%2C${farmer.longitude}`
    : '#';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 pb-20">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4A554E] hover:text-[#1B4332] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Produce Gallery
      </button>

      {/* Main Contiguous Produce + Farmer Story Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Product Photograph + Linked Cultivation Video */}
        <div className="lg:col-span-7 space-y-8">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E2E7DD] bg-[#F2F4EF]">
            <SafeImage
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              fallbackLabel={product.name}
            />
          </div>

          {matchedVideo && (
            <div className="bg-white border border-[#E2E7DD] rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <p className="text-xs font-medium text-[#5C4033]">
                    Meet the Farmer · Cultivation &amp; Harvest Video
                    {matchedVideo.isDemo ? ' · Demo Content' : ''}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#1B4332]">
                    {matchedVideo.title}
                  </h2>
                </div>
                <span className="text-xs text-[#4A554E] tabular-nums">
                  {matchedVideo.durationLabel}
                </span>
              </div>

              <div className="aspect-video rounded-xl overflow-hidden bg-[#1A241E] border border-[#E2E7DD]">
                <video
                  src={matchedVideo.videoUrl}
                  poster={matchedVideo.posterUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                >
                  Your browser does not support video playback.
                </video>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E2E7DD]">
                <div>
                  <div className="text-xs font-semibold text-[#5C4033]">
                    From {matchedVideo.farmerName}
                  </div>
                  <p className="mt-1 text-sm text-[#1A241E] leading-relaxed">
                    “{matchedVideo.farmerIntro}”
                  </p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#5C4033]">
                    Cultivation &amp; Harvest Notes
                  </div>
                  <p className="mt-1 text-sm text-[#4A554E] leading-relaxed">
                    {matchedVideo.cultivationNotes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Produce Details & Producer Link */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="bg-white border border-[#E2E7DD] rounded-2xl p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C4033]">
              <span>{product.category}</span>
              {product.isOrganic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Organic Practices</span>
                </>
              )}
              {product.isSeasonal && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>In Season</span>
                </>
              )}
              {product.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Demo Content</span>
                </>
              )}
            </div>

            <h1 className="mt-2 font-display text-3xl font-semibold text-[#1B4332] leading-tight text-balance">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-[#1B4332] tabular-nums">
                ₹{product.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
              <span className="text-sm text-[#4A554E]">per {product.unit}</span>
            </div>

            <p className="mt-4 text-sm text-[#1A241E] leading-relaxed">
              {product.shortDescription}
            </p>

            <div className="mt-5 pt-5 border-t border-[#E2E7DD] space-y-2 text-xs text-[#4A554E]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2D6A4F]" />
                <span>
                  Harvested: <strong className="text-[#1B4332] tabular-nums">{product.harvestDate}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2D6A4F]" />
                <span>Origin: {product.farmLocationLabel}</span>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E2E7DD]">
              <h2 className="text-xs font-semibold text-[#5C4033] uppercase tracking-wider">
                How It&apos;s Grown
              </h2>
              <p className="mt-2 text-sm text-[#4A554E] leading-relaxed">
                {product.growingStory}
              </p>
            </div>
          </div>

          {/* Connected Producer Card */}
          <div className="bg-[#F2F4EF] border border-[#E2E7DD] rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E2E7DD] bg-white shrink-0">
                <SafeImage
                  src={farmer?.profileImageUrl}
                  alt={product.farmerName}
                  className="w-full h-full object-cover"
                  fallbackLabel={product.farmerName}
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#5C4033]">Grown &amp; Harvested By</div>
                <div className="font-display text-lg font-semibold text-[#1B4332] truncate">
                  {product.farmerName}
                </div>
                <div className="text-xs text-[#4A554E] truncate">{product.farmName}</div>
              </div>
            </div>

            {farmer && (
              <p className="mt-4 text-xs text-[#4A554E] leading-relaxed line-clamp-3">
                {farmer.bio}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'farmer', farmerId: product.farmerId })}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors whitespace-nowrap cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                Farmer Profile
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'map', focusFarmerId: product.farmerId })}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#D4DDD0] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#FAFAF7] transition-colors whitespace-nowrap cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#2D6A4F]" />
                View Farm Location
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Farm Location & Directions Section */}
      {farmer && (
        <section className="bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-medium text-[#5C4033]">Farm Coordinates &amp; Directions</p>
              <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
                Visit {farmer.farmName}
              </h2>
              <p className="text-sm text-[#4A554E]">{farmer.addressLabel}</p>
              <div className="text-xs text-[#5C4033] tabular-nums">
                GPS: {farmer.latitude.toFixed(4)}, {farmer.longitude.toFixed(4)}
              </div>
              {farmer.directionsNote && (
                <p className="text-sm text-[#1A241E] leading-relaxed">{farmer.directionsNote}</p>
              )}
              {farmer.nearbyLandmarks.length > 0 && (
                <div className="pt-3 border-t border-[#E2E7DD]">
                  <div className="text-xs font-semibold text-[#5C4033] mb-2">Nearby Landmarks</div>
                  <ul className="space-y-1 text-xs text-[#4A554E]">
                    {farmer.nearbyLandmarks.map((landmark) => (
                      <li key={landmark}>· {landmark}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={osmDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Get Directions
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'map', focusFarmerId: farmer.id })}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2F4EF] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#E2E7DD] transition-colors cursor-pointer"
                >
                  Open Full Farm Map
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <FarmMap
                farmers={[farmer]}
                selectedFarmerId={farmer.id}
                heightClass="h-[340px]"
              />
            </div>
          </div>
        </section>
      )}

      {/* More from this grower */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
            More Produce from {product.farmName}
          </h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate({ view: 'product', productId: item.id })}
                className="text-left bg-white border border-[#E2E7DD] rounded-2xl overflow-hidden hover:border-[#2D6A4F]/50 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] bg-[#F2F4EF] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={item.name}
                  />
                </div>
                <div className="p-5">
                  <div className="text-xs text-[#5C4033]">{item.category}</div>
                  <div className="mt-1 font-display text-lg font-semibold text-[#1B4332]">
                    {item.name}
                  </div>
                  <div className="mt-1 text-xs text-[#4A554E] tabular-nums">
                    ₹{item.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })} / {item.unit}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
