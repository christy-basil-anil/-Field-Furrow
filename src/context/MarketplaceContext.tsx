import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEMO_FARMERS, DEMO_PRODUCTS, DEMO_VIDEOS } from '../data/demoData';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { clampString, clampStringList, slugifyId, validateCoordinates } from '../lib/validation';
import type { Farmer, HarvestVideo, Product, UserAccount } from '../types/marketplace';

interface MarketplaceContextValue {
  user: User | null;
  userAccount: UserAccount | null;
  authReady: boolean;
  isAdmin: boolean;
  farmers: Farmer[];
  products: Product[];
  videos: HarvestVideo[];
  usingLocalDemoFallback: boolean;
  loadingData: boolean;
  dataError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  uploadMediaFile: (file: File) => Promise<{ url: string; kind: 'image' | 'video' }>;
  seedDemoDataToFirestore: () => Promise<void>;
  saveFarmer: (farmerInput: Omit<Farmer, 'id' | 'ownerUid'> & { id?: string }) => Promise<string>;
  saveProduct: (productInput: Omit<Product, 'id' | 'ownerUid'> & { id?: string }) => Promise<string>;
  deleteProduct: (productId: string) => Promise<void>;
  saveVideo: (videoInput: Omit<HarvestVideo, 'id' | 'ownerUid'> & { id?: string }) => Promise<string>;
  deleteVideo: (videoId: string) => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [dbFarmers, setDbFarmers] = useState<Farmer[]>([]);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbVideos, setDbVideos] = useState<HarvestVideo[]>([]);
  const [loadedCollections, setLoadedCollections] = useState({
    farmers: false,
    products: false,
    videos: false,
  });
  const [dataError, setDataError] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    return Boolean(user?.email && user.emailVerified && user.email === ADMIN_EMAIL);
  }, [user]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const newAccount = {
              uid: currentUser.uid,
              displayName: clampString(currentUser.displayName || 'Local Grower', 100),
              email: clampString(currentUser.email || '', 200),
              role: 'farmer' as const,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, newAccount);
            setUserAccount({
              uid: newAccount.uid,
              displayName: newAccount.displayName,
              email: newAccount.email,
              role: newAccount.role,
            });
          } else {
            const data = snap.data() as UserAccount;
            setUserAccount({
              uid: data.uid,
              displayName: data.displayName,
              email: data.email,
              role: data.role,
            });
          }
        } catch (err) {
          console.error('Failed to sync user account:', err);
        }
      } else {
        setUserAccount(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsubFarmers = onSnapshot(
      collection(db, 'farmers'),
      (snap) => {
        const list: Farmer[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Farmer, 'id'>),
          id: d.id,
        }));
        setDbFarmers(list);
        setLoadedCollections((prev) => ({ ...prev, farmers: true }));
      },
      (error) => {
        setDataError('Unable to load farmers from database.');
        setLoadedCollections((prev) => ({ ...prev, farmers: true }));
        handleFirestoreError(error, OperationType.LIST, 'farmers');
      }
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list: Product[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setDbProducts(list);
        setLoadedCollections((prev) => ({ ...prev, products: true }));
      },
      (error) => {
        setDataError('Unable to load produce catalog from database.');
        setLoadedCollections((prev) => ({ ...prev, products: true }));
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    const unsubVideos = onSnapshot(
      collection(db, 'videos'),
      (snap) => {
        const list: HarvestVideo[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<HarvestVideo, 'id'>),
          id: d.id,
        }));
        setDbVideos(list);
        setLoadedCollections((prev) => ({ ...prev, videos: true }));
      },
      (error) => {
        setDataError('Unable to load harvest videos from database.');
        setLoadedCollections((prev) => ({ ...prev, videos: true }));
        handleFirestoreError(error, OperationType.LIST, 'videos');
      }
    );

    return () => {
      unsubFarmers();
      unsubProducts();
      unsubVideos();
    };
  }, []);

  const loadingData = !(
    loadedCollections.farmers &&
    loadedCollections.products &&
    loadedCollections.videos
  );

  // Use live Firestore records whenever present; fall back seamlessly to clearly labeled demo content before seeding
  const usingLocalDemoFallback = !loadingData && dbFarmers.length === 0 && dbProducts.length === 0;

  const farmers = usingLocalDemoFallback ? DEMO_FARMERS : dbFarmers;
  const products = usingLocalDemoFallback ? DEMO_PRODUCTS : dbProducts;
  const videos = usingLocalDemoFallback ? DEMO_VIDEOS : dbVideos;

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const uploadMediaFile = useCallback(async (file: File) => {
    if (!auth.currentUser) {
      throw new Error('Please sign in first to upload photos or videos.');
    }
    const token = await auth.currentUser.getIdToken();
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${import.meta.env.BASE_URL}api/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(
        'Direct file upload requires the Node server. On static hosting (such as GitHub Pages), paste an image or video URL directly.'
      );
    }

    const data = (await response.json()) as { url?: string; kind?: 'image' | 'video'; error?: string };
    if (!response.ok || !data.url || !data.kind) {
      throw new Error(data.error || 'Media upload failed.');
    }
    return { url: data.url, kind: data.kind };
  }, []);

  const seedDemoDataToFirestore = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('Please sign in as an administrator to publish demo data.');
    }
    const uid = auth.currentUser.uid;

    // Step 1: Commit farmers first so exists(/farmers/{farmerId}) passes on products/videos
    const farmerBatch = writeBatch(db);
    for (const f of DEMO_FARMERS) {
      farmerBatch.set(doc(db, 'farmers', f.id), {
        ownerUid: uid,
        name: clampString(f.name, 80),
        farmName: clampString(f.farmName, 100),
        region: clampString(f.region, 80),
        bio: clampString(f.bio, 1500),
        harvestPractices: clampString(f.harvestPractices, 600),
        publicContact: clampString(f.publicContact, 160),
        farmStandHours: clampString(f.farmStandHours, 120),
        profileImageUrl: clampString(f.profileImageUrl, 1000),
        farmPhotos: clampStringList(f.farmPhotos, 6),
        specialties: clampStringList(f.specialties, 8, 80),
        addressLabel: clampString(f.addressLabel, 200),
        latitude: f.latitude,
        longitude: f.longitude,
        directionsNote: clampString(f.directionsNote, 400),
        nearbyLandmarks: clampStringList(f.nearbyLandmarks, 6, 160),
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await farmerBatch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'farmers');
    }

    // Step 2: Commit products & harvest videos linked to those farmers
    const itemsBatch = writeBatch(db);
    for (const p of DEMO_PRODUCTS) {
      itemsBatch.set(doc(db, 'products', p.id), {
        farmerId: p.farmerId,
        ownerUid: uid,
        farmerName: clampString(p.farmerName, 80),
        farmName: clampString(p.farmName, 100),
        farmLocationLabel: clampString(p.farmLocationLabel, 200),
        name: clampString(p.name, 100),
        category: p.category,
        isSeasonal: p.isSeasonal,
        isFreshHarvest: p.isFreshHarvest,
        isOrganic: p.isOrganic,
        price: Number(p.price),
        unit: clampString(p.unit, 30),
        harvestDate: clampString(p.harvestDate, 30),
        shortDescription: clampString(p.shortDescription, 240),
        growingStory: clampString(p.growingStory, 2000),
        imageUrl: clampString(p.imageUrl, 1000),
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const v of DEMO_VIDEOS) {
      itemsBatch.set(doc(db, 'videos', v.id), {
        farmerId: v.farmerId,
        productId: v.productId,
        ownerUid: uid,
        farmerName: clampString(v.farmerName, 80),
        title: clampString(v.title, 120),
        farmerIntro: clampString(v.farmerIntro, 500),
        cultivationNotes: clampString(v.cultivationNotes, 800),
        videoUrl: clampString(v.videoUrl, 1000),
        posterUrl: clampString(v.posterUrl, 1000),
        durationLabel: clampString(v.durationLabel, 20),
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await itemsBatch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, []);

  const saveFarmer = useCallback(
    async (farmerInput: Omit<Farmer, 'id' | 'ownerUid'> & { id?: string }) => {
      if (!auth.currentUser) {
        throw new Error('Please sign in to save farmer profiles.');
      }
      const coordErr = validateCoordinates(farmerInput.latitude, farmerInput.longitude);
      if (coordErr) throw new Error(coordErr);

      const id = farmerInput.id || slugifyId('farm', farmerInput.farmName);
      const ref = doc(db, 'farmers', id);
      const existingSnap = await getDoc(ref);

      const basePayload = {
        name: clampString(farmerInput.name, 80),
        farmName: clampString(farmerInput.farmName, 100),
        region: clampString(farmerInput.region, 80),
        bio: clampString(farmerInput.bio, 1500),
        harvestPractices: clampString(farmerInput.harvestPractices, 600),
        publicContact: clampString(farmerInput.publicContact, 160),
        farmStandHours: clampString(farmerInput.farmStandHours, 120),
        profileImageUrl: clampString(farmerInput.profileImageUrl, 1000),
        farmPhotos: clampStringList(farmerInput.farmPhotos, 6),
        specialties: clampStringList(farmerInput.specialties, 8, 80),
        addressLabel: clampString(farmerInput.addressLabel, 200),
        latitude: Number(farmerInput.latitude),
        longitude: Number(farmerInput.longitude),
        directionsNote: clampString(farmerInput.directionsNote, 400),
        nearbyLandmarks: clampStringList(farmerInput.nearbyLandmarks, 6, 160),
        isDemo: Boolean(farmerInput.isDemo),
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingSnap.exists()) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, {
            ...basePayload,
            ownerUid: auth.currentUser.uid,
            createdAt: serverTimestamp(),
          });
        }
        return id;
      } catch (err) {
        handleFirestoreError(
          err,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          `farmers/${id}`
        );
      }
    },
    []
  );

  const saveProduct = useCallback(
    async (productInput: Omit<Product, 'id' | 'ownerUid'> & { id?: string }) => {
      if (!auth.currentUser) {
        throw new Error('Please sign in to save products.');
      }
      const id = productInput.id || slugifyId('prod', productInput.name);
      const ref = doc(db, 'products', id);
      const existingSnap = await getDoc(ref);

      const basePayload = {
        farmerName: clampString(productInput.farmerName, 80),
        farmName: clampString(productInput.farmName, 100),
        farmLocationLabel: clampString(productInput.farmLocationLabel, 200),
        name: clampString(productInput.name, 100),
        category: productInput.category,
        isSeasonal: Boolean(productInput.isSeasonal),
        isFreshHarvest: Boolean(productInput.isFreshHarvest),
        isOrganic: Boolean(productInput.isOrganic),
        price: Math.max(0.01, Math.min(10000, Number(productInput.price))),
        unit: clampString(productInput.unit, 30),
        harvestDate: clampString(productInput.harvestDate, 30),
        shortDescription: clampString(productInput.shortDescription, 240),
        growingStory: clampString(productInput.growingStory, 2000),
        imageUrl: clampString(productInput.imageUrl, 1000),
        isDemo: Boolean(productInput.isDemo),
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingSnap.exists()) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, {
            ...basePayload,
            farmerId: productInput.farmerId,
            ownerUid: auth.currentUser.uid,
            createdAt: serverTimestamp(),
          });
        }
        return id;
      } catch (err) {
        handleFirestoreError(
          err,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          `products/${id}`
        );
      }
    },
    []
  );

  const deleteProduct = useCallback(async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  }, []);

  const saveVideo = useCallback(
    async (videoInput: Omit<HarvestVideo, 'id' | 'ownerUid'> & { id?: string }) => {
      if (!auth.currentUser) {
        throw new Error('Please sign in to upload or save videos.');
      }
      const id = videoInput.id || slugifyId('vid', videoInput.title);
      const ref = doc(db, 'videos', id);
      const existingSnap = await getDoc(ref);

      const basePayload = {
        productId: clampString(videoInput.productId || '', 128),
        farmerName: clampString(videoInput.farmerName, 80),
        title: clampString(videoInput.title, 120),
        farmerIntro: clampString(videoInput.farmerIntro, 500),
        cultivationNotes: clampString(videoInput.cultivationNotes, 800),
        videoUrl: clampString(videoInput.videoUrl, 1000),
        posterUrl: clampString(videoInput.posterUrl, 1000),
        durationLabel: clampString(videoInput.durationLabel, 20),
        isDemo: Boolean(videoInput.isDemo),
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingSnap.exists()) {
          await updateDoc(ref, basePayload);
        } else {
          await setDoc(ref, {
            ...basePayload,
            farmerId: videoInput.farmerId,
            ownerUid: auth.currentUser.uid,
            createdAt: serverTimestamp(),
          });
        }
        return id;
      } catch (err) {
        handleFirestoreError(
          err,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          `videos/${id}`
        );
      }
    },
    []
  );

  const deleteVideo = useCallback(async (videoId: string) => {
    try {
      await deleteDoc(doc(db, 'videos', videoId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `videos/${videoId}`);
    }
  }, []);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      user,
      userAccount,
      authReady,
      isAdmin,
      farmers,
      products,
      videos,
      usingLocalDemoFallback,
      loadingData,
      dataError,
      signInWithGoogle,
      logout,
      uploadMediaFile,
      seedDemoDataToFirestore,
      saveFarmer,
      saveProduct,
      deleteProduct,
      saveVideo,
      deleteVideo,
    }),
    [
      user,
      userAccount,
      authReady,
      isAdmin,
      farmers,
      products,
      videos,
      usingLocalDemoFallback,
      loadingData,
      dataError,
      signInWithGoogle,
      logout,
      uploadMediaFile,
      seedDemoDataToFirestore,
      saveFarmer,
      saveProduct,
      deleteProduct,
      saveVideo,
      deleteVideo,
    ]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
