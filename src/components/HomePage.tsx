import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Play, Search, Sprout } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/demoData';
import type { ActivePage, Farmer, HarvestVideo, ProduceCategory, Product } from '../types/marketplace';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  products: Product[];
  farmers: Farmer[];
  videos: HarvestVideo[];
  usingLocalDemoFallback: boolean;
  loadingData: boolean;
  onNavigate: (page: ActivePage) => void;
}

type CategoryFilter = 'All' | ProduceCategory;
type SpotlightFilter = 'all' | 'seasonal' | 'fresh';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Fruits',
  'Vegetables',
  'Organic Produce',
  'Seasonal Produce',
];

export function HomePage({
  products,
  farmers,
  videos,
  usingLocalDemoFallback,
  loadingData,
  onNavigate,
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [spotlightFilter, setSpotlightFilter] = useState<SpotlightFilter>('all');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const farmerById = useMemo(() => {
    const map = new Map<string, Farmer>();
    farmers.forEach((f) => map.set(f.id, f));
    return map;
  }, [farmers]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'All') {
        if (selectedCategory === 'Organic Produce' && !p.isOrganic && p.category !== 'Organic Produce') {
          return false;
        }
        if (selectedCategory === 'Seasonal Produce' && !p.isSeasonal && p.category !== 'Seasonal Produce') {
          return false;
        }
        if (
          (selectedCategory === 'Fruits' || selectedCategory === 'Vegetables') &&
          p.category !== selectedCategory
        ) {
          return false;
        }
      }

      if (spotlightFilter === 'seasonal' && !p.isSeasonal) return false;
      if (spotlightFilter === 'fresh' && !p.isFreshHarvest) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.farmerName.toLowerCase().includes(q) ||
        p.farmName.toLowerCase().includes(q) ||
        p.farmLocationLabel.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, spotlightFilter, searchQuery]);

  const seasonalHighlightProducts = useMemo(
    () => products.filter((p) => p.isSeasonal || p.isFreshHarvest).slice(0, 3),
    [products]
  );

  const activeVideo = useMemo(() => {
    if (videos.length === 0) return null;
    return videos.find((v) => v.id === activeVideoId) || videos[0];
  }, [videos, activeVideoId]);

  const activeVideoFarmer = activeVideo ? farmerById.get(activeVideo.farmerId) : undefined;

  return (
    <div className="space-y-16 pb-20">
      {/* Section 1: Storefront Hero */}
      <section className="border-b border-[#E2E7DD] bg-[#F2F4EF]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Hero Editorial Copy + Search */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#5C4033] tracking-wide">
                Direct Farm-to-Table Marketplace
                {usingLocalDemoFallback ? ' · Sample Demo Harvest' : ''}
              </p>

              <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#1B4332] text-balance">
                Know Your Farmer. Taste the Freshness.
              </h1>

              <p className="mt-5 text-base text-[#4A554E] leading-relaxed max-w-xl">
                Explore seasonal fruits and vegetables harvested within hours, watch growers walk you
                through their fields, and locate every nearby farm stand on an interactive map.
              </p>

              {/* Search Bar */}
              <div className="mt-7 max-w-xl">
                <label htmlFor="marketplace-search" className="sr-only">
                  Search fruits, vegetables, or farmers
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 text-[#5C4033] absolute left-4 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="marketplace-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tomatoes, apples, carrots, or farmer names..."
                    className="w-full pl-11 pr-4 py-3.5 bg-white border border-[#D4DDD0] rounded-xl text-sm text-[#1A241E] placeholder:text-[#6B776F] focus:outline-none focus:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/15 transition-shadow"
                  />
                </div>
              </div>

              {/* Primary CTA + Quick Map Link */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#produce-gallery"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] text-white text-sm font-semibold rounded-lg hover:bg-[#1B4332] transition-colors whitespace-nowrap shrink-0"
                >
                  Browse Fresh Produce
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'map' })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#D4DDD0] text-[#1B4332] text-sm font-medium rounded-lg hover:bg-[#F2F4EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-[#2D6A4F]" />
                  Explore Farm Map
                </button>
              </div>
            </div>

            {/* Hero 16:9 Harvest Photograph */}
            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#E2E7DD] bg-[#E6ECE1]">
                <SafeImage
                  src={HERO_BANNER_IMAGE}
                  alt="Freshly harvested heirloom tomatoes, rainbow carrots, figs, and leafy greens in wooden crates at sunrise"
                  className="w-full h-full object-cover"
                  fallbackLabel="Morning Farm Harvest"
                />
              </div>
            </div>
          </div>

          {/* Seasonal & Freshly Harvested Summary Strip */}
          <div className="mt-10 pt-8 border-t border-[#E2E7DD] grid grid-cols-1 sm:grid-cols-3 gap-6">
            {seasonalHighlightProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate({ view: 'product', productId: item.id })}
                className="text-left group flex items-center gap-4 p-3 rounded-xl bg-white/80 border border-[#E2E7DD] hover:border-[#2D6A4F]/50 transition-colors cursor-pointer"
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#F2F4EF]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    fallbackLabel={item.name}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[#5C4033] truncate">
                    {item.isFreshHarvest ? 'Freshly Harvested' : 'Seasonal Highlight'} · {item.harvestDate}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#1B4332] truncate">
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[#4A554E] truncate">
                    {item.farmerName} · <span className="tabular-nums">₹{item.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span> / {item.unit}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Fruits and Vegetables Gallery */}
      <section id="produce-gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#1B4332] tracking-tight text-balance">
              Seasonal Harvest &amp; Produce Gallery
            </h2>
            <p className="mt-2 text-sm text-[#4A554E] max-w-2xl">
              Every fruit and vegetable links directly to the grower, their harvesting video, and
              verified farm coordinates.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4EF] rounded-xl border border-[#E2E7DD]"
              role="tablist"
              aria-label="Produce categories"
            >
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-white text-[#1B4332] shadow-xs'
                      : 'text-[#4A554E] hover:text-[#1B4332]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F2F4EF] rounded-xl border border-[#E2E7DD]">
              {(
                [
                  { id: 'all', label: 'All Harvests' },
                  { id: 'fresh', label: 'Freshly Harvested' },
                  { id: 'seasonal', label: 'Seasonal' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSpotlightFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    spotlightFilter === tab.id
                      ? 'bg-[#2D6A4F] text-white'
                      : 'text-[#4A554E] hover:text-[#1B4332]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loadingData ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-2xl bg-[#F2F4EF] border border-[#E2E7DD] animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-10 p-12 text-center bg-white rounded-2xl border border-[#E2E7DD]">
            <Sprout className="w-8 h-8 text-[#2D6A4F] mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="font-display text-xl font-semibold text-[#1B4332]">
              No matching produce found
            </h3>
            <p className="mt-2 text-sm text-[#4A554E]">
              Try clearing your search filter or switching to another produce category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSpotlightFilter('all');
              }}
              className="mt-5 px-4 py-2 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group bg-white rounded-2xl border border-[#E2E7DD] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'product', productId: product.id })}
                  className="block w-full aspect-[4/3] overflow-hidden bg-[#F2F4EF] cursor-pointer text-left"
                >
                  <SafeImage
                    src={product.imageUrl}
                    alt={`${product.name} grown by ${product.farmerName}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackLabel={product.name}
                  />
                </button>

                <div className="p-6 flex-1 flex flex-col">
                  {/* Unboxed metadata line */}
                  <div className="flex items-center gap-2 text-xs text-[#5C4033]">
                    <span>{product.category}</span>
                    {product.isOrganic && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Organic</span>
                      </>
                    )}
                    {product.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Demo Content</span>
                      </>
                    )}
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'product', productId: product.id })}
                      className="text-left font-display text-xl font-semibold text-[#1B4332] hover:text-[#2D6A4F] transition-colors cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <span className="text-sm font-semibold text-[#1B4332] tabular-nums whitespace-nowrap shrink-0">
                      ₹{product.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}/{product.unit}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm text-[#4A554E] leading-relaxed line-clamp-2">
                    {product.shortDescription}
                  </p>

                  {/* Farmer & Farm Location Connection */}
                  <div className="mt-auto pt-5 mt-5 border-t border-[#E2E7DD] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'farmer', farmerId: product.farmerId })}
                        className="text-xs font-semibold text-[#1B4332] hover:underline truncate block cursor-pointer"
                      >
                        {product.farmerName} · {product.farmName}
                      </button>
                      <div className="text-xs text-[#5C4033] truncate mt-0.5">
                        {product.farmLocationLabel}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'map', focusFarmerId: product.farmerId })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2D6A4F] bg-[#F2F4EF] rounded-lg hover:bg-[#E2E7DD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title="View Farm Location"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Location
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Meet the Farmers — Video Walkthroughs */}
      {activeVideo && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E7DD]">
              <div>
                <p className="text-xs font-medium text-[#5C4033]">
                  Meet the Farmers · Field &amp; Harvest Videos
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1B4332] tracking-tight">
                  From Soil to Crate: Watch How It&apos;s Grown
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'videos' })}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D6A4F] hover:text-[#1B4332] whitespace-nowrap shrink-0 cursor-pointer"
              >
                All Harvest Videos
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Playable Video Container */}
              <div className="lg:col-span-7">
                <div className="aspect-video rounded-xl overflow-hidden bg-[#1A241E] border border-[#E2E7DD]">
                  <video
                    key={activeVideo.videoUrl}
                    src={activeVideo.videoUrl}
                    poster={activeVideo.posterUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  >
                    Your browser does not support embedded video playback.
                  </video>
                </div>

                {/* Video Switcher Strip */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {videos.slice(0, 3).map((vid) => {
                    const isCurrent = vid.id === activeVideo.id;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => setActiveVideoId(vid.id)}
                        className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#F2F4EF] border-[#2D6A4F]'
                            : 'bg-white border-[#E2E7DD] hover:bg-[#FAFAF7]'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#1B4332] truncate">
                          <Play className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0" />
                          <span className="truncate">{vid.farmerName}</span>
                        </div>
                        <div className="mt-1 text-xs text-[#4A554E] line-clamp-1">{vid.title}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Farmer Introduction & Cultivation Notes */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
                <div>
                  <div className="text-xs text-[#5C4033]">
                    {activeVideo.farmerName}
                    {activeVideoFarmer ? ` · ${activeVideoFarmer.farmName}` : ''}
                    {activeVideo.isDemo ? ' · Demo Content (Sample Walkthrough)' : ' · Authentic Farmer Upload'}
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#1B4332]">
                    {activeVideo.title}
                  </h3>

                  <p className="mt-4 text-sm text-[#1A241E] leading-relaxed">
                    “{activeVideo.farmerIntro}”
                  </p>

                  <div className="mt-5 pt-5 border-t border-[#E2E7DD]">
                    <div className="text-xs font-semibold text-[#5C4033]">
                      Growing &amp; Harvesting Process
                    </div>
                    <p className="mt-1.5 text-sm text-[#4A554E] leading-relaxed">
                      {activeVideo.cultivationNotes}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'farmer', farmerId: activeVideo.farmerId })}
                    className="px-4 py-2.5 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] transition-colors cursor-pointer"
                  >
                    Visit {activeVideo.farmerName}&apos;s Farm Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'map', focusFarmerId: activeVideo.farmerId })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F2F4EF] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#E2E7DD] transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#2D6A4F]" />
                    View Farm Location
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
