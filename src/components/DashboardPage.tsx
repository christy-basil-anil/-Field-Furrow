import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  LogIn,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Sprout,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { FIELD_LIMITS } from '../lib/validation';
import type { Farmer, HarvestVideo, ProduceCategory, Product } from '../types/marketplace';
import { FarmMap } from './FarmMap';
import { SafeImage } from './SafeImage';

type DashboardTab = 'produce' | 'farmers' | 'videos';

const CATEGORIES: ProduceCategory[] = [
  'Fruits',
  'Vegetables',
  'Organic Produce',
  'Seasonal Produce',
];

export function DashboardPage() {
  const {
    user,
    authReady,
    isAdmin,
    farmers,
    products,
    videos,
    usingLocalDemoFallback,
    signInWithGoogle,
    logout,
    uploadMediaFile,
    seedDemoDataToFirestore,
    saveFarmer,
    saveProduct,
    deleteProduct,
    saveVideo,
    deleteVideo,
  } = useMarketplace();

  const [tab, setTab] = useState<DashboardTab>('produce');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Farmers manageable by the signed-in user (all if Admin; own farms otherwise)
  const manageableFarmers = useMemo(() => {
    if (!user) return [];
    if (usingLocalDemoFallback) return [];
    return isAdmin ? farmers : farmers.filter((f) => f.ownerUid === user.uid);
  }, [user, isAdmin, farmers, usingLocalDemoFallback]);

  const manageableProducts = useMemo(() => {
    if (!user || usingLocalDemoFallback) return [];
    return isAdmin ? products : products.filter((p) => p.ownerUid === user.uid);
  }, [user, isAdmin, products, usingLocalDemoFallback]);

  const manageableVideos = useMemo(() => {
    if (!user || usingLocalDemoFallback) return [];
    return isAdmin ? videos : videos.filter((v) => v.ownerUid === user.uid);
  }, [user, isAdmin, videos, usingLocalDemoFallback]);

  // --- Farmer Form State ---
  const [editingFarmerId, setEditingFarmerId] = useState<string | null>(null);
  const [farmerForm, setFarmerForm] = useState({
    name: '',
    farmName: '',
    region: '',
    bio: '',
    harvestPractices: '',
    publicContact: '',
    farmStandHours: '',
    profileImageUrl: '',
    farmPhotosText: '',
    specialtiesText: '',
    addressLabel: '',
    latitude: 38.4404,
    longitude: -122.7141,
    directionsNote: '',
    nearbyLandmarksText: '',
  });

  // --- Product Form State ---
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    farmerId: '',
    name: '',
    category: 'Vegetables' as ProduceCategory,
    isSeasonal: true,
    isFreshHarvest: true,
    isOrganic: true,
    price: '120',
    unit: 'kg',
    harvestDate: new Date().toISOString().slice(0, 10),
    shortDescription: '',
    growingStory: '',
    imageUrl: '',
  });

  // --- Video Form State ---
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [videoForm, setVideoForm] = useState({
    farmerId: '',
    productId: '',
    title: '',
    farmerIntro: '',
    cultivationNotes: '',
    videoUrl: '',
    posterUrl: '',
    durationLabel: '0:45',
  });

  // Keep selected farmerId synced to first manageable farm when empty
  useEffect(() => {
    if (manageableFarmers.length > 0) {
      setProductForm((prev) =>
        prev.farmerId && manageableFarmers.some((f) => f.id === prev.farmerId)
          ? prev
          : { ...prev, farmerId: manageableFarmers[0].id }
      );
      setVideoForm((prev) =>
        prev.farmerId && manageableFarmers.some((f) => f.id === prev.farmerId)
          ? prev
          : { ...prev, farmerId: manageableFarmers[0].id }
      );
    }
  }, [manageableFarmers]);

  const showSuccess = (text: string) => setNotice({ type: 'success', text });
  const showError = (err: unknown) =>
    setNotice({
      type: 'error',
      text: err instanceof Error ? err.message : 'Something went wrong.',
    });

  const handleSeedDemo = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await seedDemoDataToFirestore();
      showSuccess('Demo farmers, produce items, and walkthrough videos are now saved in Firestore.');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    onUrl: (url: string) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setNotice(null);
    try {
      const result = await uploadMediaFile(file);
      onUrl(result.url);
      showSuccess(`Uploaded ${result.kind} (${file.name}) successfully.`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  const loadFarmerIntoForm = (f: Farmer) => {
    setEditingFarmerId(f.id);
    setFarmerForm({
      name: f.name,
      farmName: f.farmName,
      region: f.region,
      bio: f.bio,
      harvestPractices: f.harvestPractices,
      publicContact: f.publicContact,
      farmStandHours: f.farmStandHours,
      profileImageUrl: f.profileImageUrl,
      farmPhotosText: f.farmPhotos.join(', '),
      specialtiesText: f.specialties.join(', '),
      addressLabel: f.addressLabel,
      latitude: f.latitude,
      longitude: f.longitude,
      directionsNote: f.directionsNote,
      nearbyLandmarksText: f.nearbyLandmarks.join(', '),
    });
    setTab('farmers');
  };

  const resetFarmerForm = () => {
    setEditingFarmerId(null);
    setFarmerForm({
      name: user?.displayName || '',
      farmName: '',
      region: '',
      bio: '',
      harvestPractices: '',
      publicContact: '',
      farmStandHours: '',
      profileImageUrl: '',
      farmPhotosText: '',
      specialtiesText: '',
      addressLabel: '',
      latitude: 38.4404,
      longitude: -122.7141,
      directionsNote: '',
      nearbyLandmarksText: '',
    });
  };

  const handleSaveFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const splitList = (raw: string) =>
        raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      const savedId = await saveFarmer({
        id: editingFarmerId || undefined,
        name: farmerForm.name,
        farmName: farmerForm.farmName,
        region: farmerForm.region,
        bio: farmerForm.bio,
        harvestPractices: farmerForm.harvestPractices,
        publicContact: farmerForm.publicContact,
        farmStandHours: farmerForm.farmStandHours,
        profileImageUrl: farmerForm.profileImageUrl,
        farmPhotos: splitList(farmerForm.farmPhotosText),
        specialties: splitList(farmerForm.specialtiesText),
        addressLabel: farmerForm.addressLabel,
        latitude: Number(farmerForm.latitude),
        longitude: Number(farmerForm.longitude),
        directionsNote: farmerForm.directionsNote,
        nearbyLandmarks: splitList(farmerForm.nearbyLandmarksText),
        isDemo: false,
      });
      showSuccess(editingFarmerId ? 'Farmer profile updated.' : 'New farmer profile published.');
      setEditingFarmerId(savedId);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const loadProductIntoForm = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      farmerId: p.farmerId,
      name: p.name,
      category: p.category,
      isSeasonal: p.isSeasonal,
      isFreshHarvest: p.isFreshHarvest,
      isOrganic: p.isOrganic,
      price: String(p.price),
      unit: p.unit,
      harvestDate: p.harvestDate,
      shortDescription: p.shortDescription,
      growingStory: p.growingStory,
      imageUrl: p.imageUrl,
    });
    setTab('produce');
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProductForm({
      farmerId: manageableFarmers[0]?.id || '',
      name: '',
      category: 'Vegetables',
      isSeasonal: true,
      isFreshHarvest: true,
      isOrganic: true,
      price: '120',
      unit: 'kg',
      harvestDate: new Date().toISOString().slice(0, 10),
      shortDescription: '',
      growingStory: '',
      imageUrl: '',
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const parentFarmer = manageableFarmers.find((f) => f.id === productForm.farmerId);
      if (!parentFarmer) {
        throw new Error('Please create or select a farmer profile before adding produce.');
      }
      await saveProduct({
        id: editingProductId || undefined,
        farmerId: parentFarmer.id,
        farmerName: parentFarmer.name,
        farmName: parentFarmer.farmName,
        farmLocationLabel: parentFarmer.region || parentFarmer.addressLabel,
        name: productForm.name,
        category: productForm.category,
        isSeasonal: productForm.isSeasonal,
        isFreshHarvest: productForm.isFreshHarvest,
        isOrganic: productForm.isOrganic,
        price: Number(productForm.price),
        unit: productForm.unit,
        harvestDate: productForm.harvestDate,
        shortDescription: productForm.shortDescription,
        growingStory: productForm.growingStory,
        imageUrl: productForm.imageUrl,
        isDemo: false,
      });
      showSuccess(editingProductId ? 'Produce item updated.' : 'New produce item added to marketplace.');
      resetProductForm();
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const loadVideoIntoForm = (v: HarvestVideo) => {
    setEditingVideoId(v.id);
    setVideoForm({
      farmerId: v.farmerId,
      productId: v.productId,
      title: v.title,
      farmerIntro: v.farmerIntro,
      cultivationNotes: v.cultivationNotes,
      videoUrl: v.videoUrl,
      posterUrl: v.posterUrl,
      durationLabel: v.durationLabel,
    });
    setTab('videos');
  };

  const resetVideoForm = () => {
    setEditingVideoId(null);
    setVideoForm({
      farmerId: manageableFarmers[0]?.id || '',
      productId: '',
      title: '',
      farmerIntro: '',
      cultivationNotes: '',
      videoUrl: '',
      posterUrl: '',
      durationLabel: '0:45',
    });
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const parentFarmer = manageableFarmers.find((f) => f.id === videoForm.farmerId);
      if (!parentFarmer) {
        throw new Error('Please create or select a farmer profile first.');
      }
      await saveVideo({
        id: editingVideoId || undefined,
        farmerId: parentFarmer.id,
        productId: videoForm.productId,
        farmerName: parentFarmer.name,
        title: videoForm.title,
        farmerIntro: videoForm.farmerIntro,
        cultivationNotes: videoForm.cultivationNotes,
        videoUrl: videoForm.videoUrl,
        posterUrl: videoForm.posterUrl || parentFarmer.profileImageUrl,
        durationLabel: videoForm.durationLabel,
        isDemo: false,
      });
      showSuccess(editingVideoId ? 'Harvest video updated.' : 'Authentic farmer video published.');
      resetVideoForm();
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#4A554E]">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#E2E7DD] rounded-2xl p-8 sm:p-10 text-center space-y-5">
          <Sprout className="w-10 h-10 text-[#2D6A4F] mx-auto" strokeWidth={1.5} />
          <h1 className="font-display text-3xl font-semibold text-[#1B4332]">
            Farmer &amp; Admin Dashboard
          </h1>
          <p className="text-sm text-[#4A554E] leading-relaxed">
            Sign in with your verified Google account to register your farm profile, publish fresh
            fruits and vegetables, upload authentic harvesting videos, and set exact OpenStreetMap
            coordinates.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#2D6A4F] text-white text-sm font-semibold rounded-xl hover:bg-[#1B4332] transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-20">
      {/* Header Bar */}
      <div className="bg-white border border-[#E2E7DD] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[#5C4033]">
            {isAdmin ? 'Administrator Access' : 'Grower Account'} · {user.email}
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B4332]">
            Farmer &amp; Marketplace Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {usingLocalDemoFallback && isAdmin && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeedDemo}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#5C4033] text-white text-xs font-semibold rounded-lg hover:bg-[#463026] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              Publish Demo Data to Database
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2F4EF] text-[#1B4332] text-xs font-semibold rounded-lg hover:bg-[#E2E7DD] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {notice && (
        <div
          role="status"
          className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
            notice.type === 'success'
              ? 'bg-[#F2F4EF] border-[#2D6A4F]/40 text-[#1B4332]'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      {usingLocalDemoFallback && (
        <div className="p-5 rounded-2xl bg-[#F2F4EF] border border-[#E2E7DD] text-sm text-[#1A241E]">
          {isAdmin
            ? 'The Firestore database is currently empty—visitors are seeing the sample demo showcase. Click "Publish Demo Data to Database" above to save the demo farms and produce into Firestore, or create a new farm below.'
            : 'Create your farm profile in the "Farmer Profiles & Locations" tab below to start adding your produce and harvesting videos.'}
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#F2F4EF] rounded-xl border border-[#E2E7DD] w-fit">
        {(
          [
            { id: 'produce', label: `Produce (${manageableProducts.length})` },
            { id: 'farmers', label: `Farmer Profiles & Map (${manageableFarmers.length})` },
            { id: 'videos', label: `Harvest Videos (${manageableVideos.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-white text-[#1B4332] shadow-xs'
                : 'text-[#4A554E] hover:text-[#1B4332]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCE MANAGEMENT */}
      {tab === 'produce' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Produce Form */}
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-7 bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E7DD]">
              <h2 className="font-display text-xl font-semibold text-[#1B4332]">
                {editingProductId ? 'Edit Produce Item' : 'Add Fruit or Vegetable'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs font-medium text-[#2D6A4F] hover:underline cursor-pointer"
                >
                  Create New Instead
                </button>
              )}
            </div>

            {manageableFarmers.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#F2F4EF] text-sm text-[#4A554E]">
                You need a farmer profile before adding produce.{' '}
                <button
                  type="button"
                  onClick={() => setTab('farmers')}
                  className="font-semibold text-[#2D6A4F] underline cursor-pointer"
                >
                  Create a Farmer Profile
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Producing Farm
                    </label>
                    <select
                      required
                      disabled={Boolean(editingProductId)}
                      value={productForm.farmerId}
                      onChange={(e) => setProductForm({ ...productForm, farmerId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm text-[#1A241E]"
                    >
                      {manageableFarmers.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} — {f.farmName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Category
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          category: e.target.value as ProduceCategory,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm text-[#1A241E]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Produce Name
                  </label>
                  <input
                    required
                    minLength={FIELD_LIMITS.productNameMin}
                    maxLength={FIELD_LIMITS.productNameMax}
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. Dry-Farmed Early Girl Tomatoes"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Price (INR ₹)
                    </label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="10000"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">Unit</label>
                    <input
                      required
                      minLength={FIELD_LIMITS.unitMin}
                      maxLength={FIELD_LIMITS.unitMax}
                      value={productForm.unit}
                      onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                      placeholder="kg / bunch / basket"
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Harvest Date
                    </label>
                    <input
                      required
                      type="date"
                      value={productForm.harvestDate}
                      onChange={(e) =>
                        setProductForm({ ...productForm, harvestDate: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 text-xs text-[#1A241E]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.isOrganic}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isOrganic: e.target.checked })
                      }
                      className="rounded border-[#D4DDD0] text-[#2D6A4F]"
                    />
                    Organic Produce
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.isSeasonal}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isSeasonal: e.target.checked })
                      }
                      className="rounded border-[#D4DDD0] text-[#2D6A4F]"
                    />
                    Seasonal Highlight
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.isFreshHarvest}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isFreshHarvest: e.target.checked })
                      }
                      className="rounded border-[#D4DDD0] text-[#2D6A4F]"
                    />
                    Freshly Harvested
                  </label>
                </div>

                {/* Product Photograph Upload */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#4A554E]">
                    Product Photograph
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2F4EF] border border-[#D4DDD0] text-xs font-semibold text-[#1B4332] rounded-lg hover:bg-[#E2E7DD] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        onChange={(e) =>
                          handleFileUpload(e, (url) =>
                            setProductForm((prev) => ({ ...prev, imageUrl: url }))
                          )
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={productForm.imageUrl}
                      onChange={(e) =>
                        setProductForm({ ...productForm, imageUrl: e.target.value })
                      }
                      placeholder="Or paste uploaded / image URL"
                      className="flex-1 min-w-[200px] px-3.5 py-2 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-xs"
                    />
                  </div>
                  {productForm.imageUrl && (
                    <div className="w-40 aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E7DD]">
                      <SafeImage
                        src={productForm.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Short Description
                  </label>
                  <input
                    required
                    minLength={FIELD_LIMITS.shortDescriptionMin}
                    maxLength={FIELD_LIMITS.shortDescriptionMax}
                    value={productForm.shortDescription}
                    onChange={(e) =>
                      setProductForm({ ...productForm, shortDescription: e.target.value })
                    }
                    placeholder="Concise description shown on product cards"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Cultivation &amp; Harvest Story
                  </label>
                  <textarea
                    required
                    rows={4}
                    minLength={FIELD_LIMITS.growingStoryMin}
                    maxLength={FIELD_LIMITS.growingStoryMax}
                    value={productForm.growingStory}
                    onChange={(e) =>
                      setProductForm({ ...productForm, growingStory: e.target.value })
                    }
                    placeholder="Share soil practices, seed variety, and how it was harvested..."
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] text-white text-sm font-semibold rounded-lg hover:bg-[#1B4332] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {editingProductId ? 'Save Produce Changes' : 'Publish Produce Item'}
                </button>
              </>
            )}
          </form>

          {/* Existing Produce List */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#1B4332]">
              Published Produce
            </h3>
            {manageableProducts.length === 0 ? (
              <div className="p-6 bg-white border border-[#E2E7DD] rounded-2xl text-sm text-[#4A554E]">
                No database produce items yet.
              </div>
            ) : (
              manageableProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-[#E2E7DD] rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#F2F4EF] shrink-0">
                    <SafeImage
                      src={p.imageUrl}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#1B4332] truncate">{p.name}</div>
                    <div className="text-xs text-[#4A554E] truncate">
                      {p.farmName} · <span className="tabular-nums">₹{p.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}/{p.unit}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadProductIntoForm(p)}
                      className="p-2 text-[#2D6A4F] hover:bg-[#F2F4EF] rounded-lg cursor-pointer"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === p.id ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteProduct(p.id);
                          setConfirmDeleteId(null);
                          showSuccess(`Removed ${p.name}.`);
                        }}
                        className="px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="p-2 text-[#5C4033] hover:bg-red-50 hover:text-red-700 rounded-lg cursor-pointer"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FARMER PROFILES & MAP COORDINATES */}
      {tab === 'farmers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveFarmer}
            className="lg:col-span-7 bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E7DD]">
              <h2 className="font-display text-xl font-semibold text-[#1B4332]">
                {editingFarmerId ? 'Edit Farmer Profile & Location' : 'Register Farm Profile'}
              </h2>
              {editingFarmerId && (
                <button
                  type="button"
                  onClick={resetFarmerForm}
                  className="text-xs font-medium text-[#2D6A4F] hover:underline cursor-pointer"
                >
                  Create New Farm
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Farmer Name
                </label>
                <input
                  required
                  minLength={FIELD_LIMITS.farmerNameMin}
                  maxLength={FIELD_LIMITS.farmerNameMax}
                  value={farmerForm.name}
                  onChange={(e) => setFarmerForm({ ...farmerForm, name: e.target.value })}
                  placeholder="Clara Vance"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Farm Name
                </label>
                <input
                  required
                  minLength={FIELD_LIMITS.farmNameMin}
                  maxLength={FIELD_LIMITS.farmNameMax}
                  value={farmerForm.farmName}
                  onChange={(e) => setFarmerForm({ ...farmerForm, farmName: e.target.value })}
                  placeholder="Suncrest Heritage Farm"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Growing Region
                </label>
                <input
                  required
                  minLength={FIELD_LIMITS.regionMin}
                  maxLength={FIELD_LIMITS.regionMax}
                  value={farmerForm.region}
                  onChange={(e) => setFarmerForm({ ...farmerForm, region: e.target.value })}
                  placeholder="Sebastopol, Sonoma County"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Farm Stand Hours
                </label>
                <input
                  maxLength={FIELD_LIMITS.farmStandHoursMax}
                  value={farmerForm.farmStandHours}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, farmStandHours: e.target.value })
                  }
                  placeholder="Thu–Sun · 8:00 AM – 2:00 PM"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                Farmer Biography
              </label>
              <textarea
                required
                rows={3}
                minLength={FIELD_LIMITS.bioMin}
                maxLength={FIELD_LIMITS.bioMax}
                value={farmerForm.bio}
                onChange={(e) => setFarmerForm({ ...farmerForm, bio: e.target.value })}
                placeholder="Tell consumers about your farm's history and philosophy..."
                className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                Cultivation &amp; Harvest Practices
              </label>
              <textarea
                required
                rows={2}
                minLength={FIELD_LIMITS.harvestPracticesMin}
                maxLength={FIELD_LIMITS.harvestPracticesMax}
                value={farmerForm.harvestPractices}
                onChange={(e) =>
                  setFarmerForm({ ...farmerForm, harvestPractices: e.target.value })
                }
                placeholder="No-till beds, organic compost, dawn harvesting..."
                className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Public Farm Stand Contact (Optional)
                </label>
                <input
                  maxLength={FIELD_LIMITS.publicContactMax}
                  value={farmerForm.publicContact}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, publicContact: e.target.value })
                  }
                  placeholder="stand@farm.example · (707) 555-0100"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Primary Crops (comma-separated)
                </label>
                <input
                  value={farmerForm.specialtiesText}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, specialtiesText: e.target.value })
                  }
                  placeholder="Heirloom Tomatoes, Kale, Figs"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Profile Photo Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#4A554E]">
                Farmer Portrait Photograph
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F2F4EF] border border-[#D4DDD0] text-xs font-semibold text-[#1B4332] rounded-lg hover:bg-[#E2E7DD] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Portrait
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    onChange={(e) =>
                      handleFileUpload(e, (url) =>
                        setFarmerForm((prev) => ({ ...prev, profileImageUrl: url }))
                      )
                    }
                  />
                </label>
                <input
                  type="text"
                  value={farmerForm.profileImageUrl}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, profileImageUrl: e.target.value })
                  }
                  placeholder="Uploaded image URL"
                  className="flex-1 min-w-[200px] px-3.5 py-2 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-xs"
                />
              </div>
            </div>

            {/* Exact Farm Location & Interactive Coordinate Picker */}
            <div className="pt-4 border-t border-[#E2E7DD] space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1B4332]">
                <MapPin className="w-4 h-4 text-[#2D6A4F]" />
                Exact Farm Location (Click or drag pin on map)
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Farm Street Address or Road
                </label>
                <input
                  required
                  minLength={FIELD_LIMITS.addressLabelMin}
                  maxLength={FIELD_LIMITS.addressLabelMax}
                  value={farmerForm.addressLabel}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, addressLabel: e.target.value })
                  }
                  placeholder="4820 Gravenstein Hwy N, Sebastopol, CA"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Latitude
                  </label>
                  <input
                    required
                    type="number"
                    step="0.00001"
                    value={farmerForm.latitude}
                    onChange={(e) =>
                      setFarmerForm({ ...farmerForm, latitude: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Longitude
                  </label>
                  <input
                    required
                    type="number"
                    step="0.00001"
                    value={farmerForm.longitude}
                    onChange={(e) =>
                      setFarmerForm({ ...farmerForm, longitude: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm tabular-nums"
                  />
                </div>
              </div>

              <FarmMap
                farmers={[]}
                heightClass="h-[260px]"
                interactivePicker={{
                  latitude: farmerForm.latitude,
                  longitude: farmerForm.longitude,
                  onPickCoordinates: (lat, lng) =>
                    setFarmerForm((prev) => ({ ...prev, latitude: lat, longitude: lng })),
                }}
              />

              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Directions Note
                </label>
                <input
                  maxLength={FIELD_LIMITS.directionsNoteMax}
                  value={farmerForm.directionsNote}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, directionsNote: e.target.value })
                  }
                  placeholder="Turn left at the redwood barn sign..."
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                  Nearby Landmarks (comma-separated)
                </label>
                <input
                  value={farmerForm.nearbyLandmarksText}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, nearbyLandmarksText: e.target.value })
                  }
                  placeholder="Barlow Market District, Old Stone Mill"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] text-white text-sm font-semibold rounded-lg hover:bg-[#1B4332] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {editingFarmerId ? 'Update Farmer Profile' : 'Publish Farmer Profile'}
            </button>
          </form>

          {/* Manageable Farms List */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#1B4332]">
              Your Farm Profiles
            </h3>
            {manageableFarmers.length === 0 ? (
              <div className="p-6 bg-white border border-[#E2E7DD] rounded-2xl text-sm text-[#4A554E]">
                No database farm profiles yet. Use the form to create yours.
              </div>
            ) : (
              manageableFarmers.map((f) => (
                <div
                  key={f.id}
                  className="bg-white border border-[#E2E7DD] rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#F2F4EF] shrink-0">
                    <SafeImage
                      src={f.profileImageUrl}
                      alt={f.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#1B4332] truncate">
                      {f.farmName}
                    </div>
                    <div className="text-xs text-[#4A554E] truncate">
                      {f.name} · {f.region}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadFarmerIntoForm(f)}
                    className="p-2 text-[#2D6A4F] hover:bg-[#F2F4EF] rounded-lg cursor-pointer"
                    aria-label={`Edit ${f.farmName}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FARMER HARVESTING VIDEO UPLOADS */}
      {tab === 'videos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveVideo}
            className="lg:col-span-7 bg-white border border-[#E2E7DD] rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E7DD]">
              <h2 className="font-display text-xl font-semibold text-[#1B4332]">
                {editingVideoId ? 'Edit Harvest Video' : 'Upload Authentic Farming & Harvest Video'}
              </h2>
              {editingVideoId && (
                <button
                  type="button"
                  onClick={resetVideoForm}
                  className="text-xs font-medium text-[#2D6A4F] hover:underline cursor-pointer"
                >
                  Upload New Video
                </button>
              )}
            </div>

            {manageableFarmers.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#F2F4EF] text-sm text-[#4A554E]">
                Register a farmer profile first before uploading harvest videos.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Farm Profile
                    </label>
                    <select
                      required
                      disabled={Boolean(editingVideoId)}
                      value={videoForm.farmerId}
                      onChange={(e) => setVideoForm({ ...videoForm, farmerId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                    >
                      {manageableFarmers.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} — {f.farmName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Featured Produce (Optional)
                    </label>
                    <select
                      value={videoForm.productId}
                      onChange={(e) => setVideoForm({ ...videoForm, productId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                    >
                      <option value="">General Farm Tour</option>
                      {manageableProducts
                        .filter((p) => p.farmerId === videoForm.farmerId)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Video Title
                    </label>
                    <input
                      required
                      minLength={FIELD_LIMITS.videoTitleMin}
                      maxLength={FIELD_LIMITS.videoTitleMax}
                      value={videoForm.title}
                      onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                      placeholder="Morning Carrot Harvest & Soil Prep"
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                      Duration Label
                    </label>
                    <input
                      maxLength={FIELD_LIMITS.durationLabelMax}
                      value={videoForm.durationLabel}
                      onChange={(e) =>
                        setVideoForm({ ...videoForm, durationLabel: e.target.value })
                      }
                      placeholder="1:25"
                      className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm tabular-nums"
                    />
                  </div>
                </div>

                {/* Authentic Video File Upload */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#4A554E]">
                    Upload Video File (MP4, WebM, MOV — max 80MB)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2D6A4F] text-white text-xs font-semibold rounded-lg hover:bg-[#1B4332] cursor-pointer">
                      <Video className="w-4 h-4" />
                      Select Video File
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/ogg"
                        className="sr-only"
                        onChange={(e) =>
                          handleFileUpload(e, (url) =>
                            setVideoForm((prev) => ({ ...prev, videoUrl: url }))
                          )
                        }
                      />
                    </label>
                    <input
                      required
                      value={videoForm.videoUrl}
                      onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                      placeholder="Uploaded /uploads/... video URL"
                      className="flex-1 min-w-[200px] px-3.5 py-2 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-xs"
                    />
                  </div>
                  {videoForm.videoUrl && (
                    <div className="aspect-video max-w-md rounded-xl overflow-hidden bg-[#1A241E] border border-[#E2E7DD] mt-2">
                      <video src={videoForm.videoUrl} controls className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Farmer Short Introduction
                  </label>
                  <textarea
                    required
                    rows={2}
                    minLength={FIELD_LIMITS.farmerIntroMin}
                    maxLength={FIELD_LIMITS.farmerIntroMax}
                    value={videoForm.farmerIntro}
                    onChange={(e) => setVideoForm({ ...videoForm, farmerIntro: e.target.value })}
                    placeholder="Introduce yourself and your farm to visitors watching this video..."
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A554E] mb-1.5">
                    Growing &amp; Harvesting Notes
                  </label>
                  <textarea
                    required
                    rows={3}
                    minLength={FIELD_LIMITS.cultivationNotesMin}
                    maxLength={FIELD_LIMITS.cultivationNotesMax}
                    value={videoForm.cultivationNotes}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, cultivationNotes: e.target.value })
                    }
                    placeholder="Describe the cultivation techniques and harvesting process shown..."
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF7] border border-[#D4DDD0] rounded-lg text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D6A4F] text-white text-sm font-semibold rounded-lg hover:bg-[#1B4332] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {editingVideoId ? 'Save Video Changes' : 'Publish Farmer Video'}
                </button>
              </>
            )}
          </form>

          {/* Existing Videos List */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#1B4332]">
              Published Harvest Videos
            </h3>
            {manageableVideos.length === 0 ? (
              <div className="p-6 bg-white border border-[#E2E7DD] rounded-2xl text-sm text-[#4A554E]">
                No database videos yet. Upload an authentic farm video using the form.
              </div>
            ) : (
              manageableVideos.map((v) => (
                <div
                  key={v.id}
                  className="bg-white border border-[#E2E7DD] rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#1A241E] shrink-0 flex items-center justify-center text-white">
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#1B4332] truncate">{v.title}</div>
                    <div className="text-xs text-[#4A554E] truncate">
                      {v.farmerName} · {v.durationLabel}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadVideoIntoForm(v)}
                      className="p-2 text-[#2D6A4F] hover:bg-[#F2F4EF] rounded-lg cursor-pointer"
                      aria-label={`Edit ${v.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === v.id ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteVideo(v.id);
                          setConfirmDeleteId(null);
                          showSuccess(`Removed ${v.title}.`);
                        }}
                        className="px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(v.id)}
                        className="p-2 text-[#5C4033] hover:bg-red-50 hover:text-red-700 rounded-lg cursor-pointer"
                        aria-label={`Delete ${v.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
