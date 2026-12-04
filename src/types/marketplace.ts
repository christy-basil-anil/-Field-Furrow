export type ProduceCategory =
  | 'Fruits'
  | 'Vegetables'
  | 'Organic Produce'
  | 'Seasonal Produce';

export type UserRole = 'farmer' | 'customer';

export interface UserAccount {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
}

export interface Farmer {
  id: string;
  ownerUid: string;
  name: string;
  farmName: string;
  region: string;
  bio: string;
  harvestPractices: string;
  publicContact: string;
  farmStandHours: string;
  profileImageUrl: string;
  farmPhotos: string[];
  specialties: string[];
  addressLabel: string;
  latitude: number;
  longitude: number;
  directionsNote: string;
  nearbyLandmarks: string[];
  isDemo: boolean;
}

export interface Product {
  id: string;
  farmerId: string;
  ownerUid: string;
  farmerName: string;
  farmName: string;
  farmLocationLabel: string;
  name: string;
  category: ProduceCategory;
  isSeasonal: boolean;
  isFreshHarvest: boolean;
  isOrganic: boolean;
  price: number;
  unit: string;
  harvestDate: string;
  shortDescription: string;
  growingStory: string;
  imageUrl: string;
  isDemo: boolean;
}

export interface HarvestVideo {
  id: string;
  farmerId: string;
  productId: string;
  ownerUid: string;
  farmerName: string;
  title: string;
  farmerIntro: string;
  cultivationNotes: string;
  videoUrl: string;
  posterUrl: string;
  durationLabel: string;
  isDemo: boolean;
}

export type ActivePage =
  | { view: 'home' }
  | { view: 'product'; productId: string }
  | { view: 'farmer'; farmerId: string }
  | { view: 'map'; focusFarmerId?: string }
  | { view: 'videos'; focusVideoId?: string }
  | { view: 'dashboard' };
