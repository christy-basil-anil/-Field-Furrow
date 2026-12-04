import { MapPin, User } from 'lucide-react';
import type { ActivePage, Farmer, HarvestVideo, Product } from '../types/marketplace';

interface VideosPageProps {
  videos: HarvestVideo[];
  farmers: Farmer[];
  products: Product[];
  onNavigate: (page: ActivePage) => void;
}

export function VideosPage({ videos, farmers, products, onNavigate }: VideosPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-20">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#5C4033]">
          Meet the Farmers · Cultivation &amp; Harvest Stories
        </p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1B4332] tracking-tight">
          Watch How Local Growers Cultivate Your Food
        </h1>
        <p className="mt-2 text-sm text-[#4A554E] leading-relaxed">
          Farmers upload their own field tours, planting walkthroughs, and morning harvest clips.
          Sample demonstration clips are clearly labelled as demo content until replaced by real
          farmer uploads in the Dashboard.
        </p>
      </div>

      <div className="space-y-8">
        {videos.map((video) => {
          const farmer = farmers.find((f) => f.id === video.farmerId);
          const product = products.find((p) => p.id === video.productId);

          return (
            <article
              key={video.id}
              className="bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-7">
                <div className="aspect-video rounded-xl overflow-hidden bg-[#1A241E] border border-[#E2E7DD]">
                  <video
                    src={video.videoUrl}
                    poster={video.posterUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  >
                    Your browser does not support embedded video playback.
                  </video>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="text-xs text-[#5C4033]">
                  {video.farmerName}
                  {farmer ? ` · ${farmer.farmName}` : ''}
                  {video.durationLabel ? ` · ${video.durationLabel}` : ''}
                  {video.isDemo ? ' · Demo Content' : ' · Farmer Upload'}
                </div>

                <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
                  {video.title}
                </h2>

                <p className="text-sm text-[#1A241E] leading-relaxed">“{video.farmerIntro}”</p>

                <div className="pt-3 border-t border-[#E2E7DD]">
                  <div className="text-xs font-semibold text-[#5C4033]">
                    Growing &amp; Harvesting Methods
                  </div>
                  <p className="mt-1 text-sm text-[#4A554E] leading-relaxed">
                    {video.cultivationNotes}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'farmer', farmerId: video.farmerId })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    Farmer Profile
                  </button>
                  {product && (
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'product', productId: product.id })}
                      className="px-4 py-2 bg-[#F2F4EF] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#E2E7DD] transition-colors cursor-pointer"
                    >
                      View {product.name}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'map', focusFarmerId: video.farmerId })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D4DDD0] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#FAFAF7] transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#2D6A4F]" />
                    Farm Map
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
