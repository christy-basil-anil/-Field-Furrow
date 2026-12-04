import { useEffect, useState } from 'react';
import { DashboardPage } from './components/DashboardPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmerProfilePage } from './components/FarmerProfilePage';
import { HomePage } from './components/HomePage';
import { MapExplorerPage } from './components/MapExplorerPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { TopBar } from './components/TopBar';
import { VideosPage } from './components/VideosPage';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import type { ActivePage } from './types/marketplace';

function MarketplaceApp() {
  const { farmers, products, videos, usingLocalDemoFallback, loadingData } = useMarketplace();
  const [activePage, setActivePage] = useState<ActivePage>({ view: 'home' });

  const navigate = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // Keep title descriptive when switching sections
    if (activePage.view === 'home') {
      document.title = 'Field & Furrow — Know Your Farmer. Taste the Freshness.';
    }
  }, [activePage]);

  const renderPage = () => {
    if (activePage.view === 'product') {
      const product = products.find((p) => p.id === activePage.productId) || products[0];
      if (!product) {
        return (
          <HomePage
            products={products}
            farmers={farmers}
            videos={videos}
            usingLocalDemoFallback={usingLocalDemoFallback}
            loadingData={loadingData}
            onNavigate={navigate}
          />
        );
      }
      const farmer = farmers.find((f) => f.id === product.farmerId);
      const relatedProducts = products.filter(
        (p) => p.farmerId === product.farmerId && p.id !== product.id
      );
      return (
        <ProductDetailPage
          product={product}
          farmer={farmer}
          videos={videos}
          relatedProducts={relatedProducts}
          onNavigate={navigate}
        />
      );
    }

    if (activePage.view === 'farmer') {
      const farmer =
        activePage.farmerId === 'first'
          ? farmers[0]
          : farmers.find((f) => f.id === activePage.farmerId) || farmers[0];
      if (!farmer) {
        return (
          <HomePage
            products={products}
            farmers={farmers}
            videos={videos}
            usingLocalDemoFallback={usingLocalDemoFallback}
            loadingData={loadingData}
            onNavigate={navigate}
          />
        );
      }
      const farmerProducts = products.filter((p) => p.farmerId === farmer.id);
      const farmerVideos = videos.filter((v) => v.farmerId === farmer.id);
      return (
        <FarmerProfilePage
          farmer={farmer}
          allFarmers={farmers}
          farmerProducts={farmerProducts}
          farmerVideos={farmerVideos}
          onNavigate={navigate}
        />
      );
    }

    if (activePage.view === 'map') {
      return (
        <MapExplorerPage
          farmers={farmers}
          products={products}
          initialFarmerId={activePage.focusFarmerId}
          onNavigate={navigate}
        />
      );
    }

    if (activePage.view === 'videos') {
      return (
        <VideosPage
          videos={videos}
          farmers={farmers}
          products={products}
          onNavigate={navigate}
        />
      );
    }

    if (activePage.view === 'dashboard') {
      return <DashboardPage />;
    }

    return (
      <HomePage
        products={products}
        farmers={farmers}
        videos={videos}
        usingLocalDemoFallback={usingLocalDemoFallback}
        loadingData={loadingData}
        onNavigate={navigate}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#1A241E]">
      <TopBar activePage={activePage} onNavigate={navigate} />

      <main className="flex-1">{renderPage()}</main>

      <footer className="border-t border-[#E2E7DD] bg-[#F2F4EF]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="font-display text-lg font-semibold text-[#1B4332]">
              Field &amp; Furrow
            </div>
            <p className="mt-1 text-xs text-[#4A554E]">
              Know Your Farmer. Taste the Freshness. Direct local produce, grower profiles, and farm
              locations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4A554E]">
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="hover:text-[#1B4332] cursor-pointer"
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'farmer', farmerId: 'first' })}
              className="hover:text-[#1B4332] cursor-pointer"
            >
              Farmers
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'videos' })}
              className="hover:text-[#1B4332] cursor-pointer"
            >
              Harvest Videos
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'map' })}
              className="hover:text-[#1B4332] cursor-pointer"
            >
              Farm Map
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'dashboard' })}
              className="hover:text-[#1B4332] cursor-pointer"
            >
              Farmer Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MarketplaceProvider>
        <MarketplaceApp />
      </MarketplaceProvider>
    </ErrorBoundary>
  );
}
