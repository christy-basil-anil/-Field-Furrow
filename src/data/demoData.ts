import type { Farmer, HarvestVideo, Product } from '../types/marketplace';
import heroHarvestImg from '../assets/images/hero_farmers_harvest_1796401803605.jpg';
import heirloomTomatoesImg from '../assets/images/produce_heirloom_tomatoes_1796401803292.jpg';
import honeycrispApplesImg from '../assets/images/produce_honeycrisp_apples_1796401804476.jpg';
import rainbowCarrotsImg from '../assets/images/produce_rainbow_carrots_1796401804027.jpg';
import strawberriesBerriesImg from '../assets/images/produce_strawberries_berries_1796401804748.jpg';
import farmerPortraitImg from '../assets/images/farmer_portrait_orchard_1796401805460.jpg';

const BASE = import.meta.env.BASE_URL;

export const HERO_BANNER_IMAGE = heroHarvestImg;

export const DEMO_FARMERS: Farmer[] = [
  {
    id: 'farm_suncrest_heritage',
    ownerUid: 'demo_seed_admin',
    name: 'Clara Vance',
    farmName: 'Suncrest Heritage Farm',
    region: 'Sebastopol, Sonoma County',
    bio: 'Clara began cultivating twelve terraced acres of volcanic loam in Sebastopol fifteen years ago, focusing on dry-farmed heirloom tomatoes and winter brassicas. Every bed is hand-tended with estate compost and cover-cropped with crimson clover to lock moisture into the coastal soil.',
    harvestPractices:
      'Picked at first light when sugars peak; zero synthetic sprays, drip-fed spring irrigation, and same-morning crate sorting.',
    publicContact: 'stand@suncrestheritage.example · (707) 555-0148',
    farmStandHours: 'Thu–Sun · 8:00 AM – 2:00 PM',
    profileImageUrl: farmerPortraitImg,
    farmPhotos: [heroHarvestImg, farmerPortraitImg],
    specialties: ['Heirloom Tomatoes', 'Lacinato Kale', 'Early Girl Dry-Farmed', 'Sweet Basil'],
    addressLabel: '4820 Gravenstein Hwy N, Sebastopol, CA 95472',
    latitude: 38.4192,
    longitude: -122.8414,
    directionsNote:
      'Take Hwy 116 North two miles past downtown Sebastopol; turn left at the weathered redwood barn sign just before Occidental Rd.',
    nearbyLandmarks: [
      '0.4 mi south of Barlow Market District',
      'Across from Laguna de Santa Rosa Trailhead',
      'Next to Sebastopol Old Stone Mill',
    ],
    isDemo: true,
  },
  {
    id: 'farm_redwood_creek',
    ownerUid: 'demo_seed_admin',
    name: 'Mateo Alvarez',
    farmName: 'Redwood Creek Orchards',
    region: 'Healdsburg, Dry Creek Valley',
    bio: 'Third-generation orchardist Mateo Alvarez stewards 22 acres of heritage apple, pear, and stone-fruit trees along Redwood Creek. By keeping wildflower corridors between every orchard row, native pollinators thrive year-round without outside hives.',
    harvestPractices:
      'Tree-ripened hand harvesting using padded canvas buckets, cold-cellar storage at 36°F, and organic mineral soil amendments.',
    publicContact: 'orchard@redwoodcreek.example · (707) 555-0192',
    farmStandHours: 'Fri–Mon · 9:00 AM – 4:00 PM',
    profileImageUrl: honeycrispApplesImg,
    farmPhotos: [honeycrispApplesImg],
    specialties: ['Honeycrisp Apples', 'Gravenstein Apples', 'Mission Figs', 'Bartlett Pears'],
    addressLabel: '1945 Dry Creek Rd, Healdsburg, CA 95448',
    latitude: 38.6274,
    longitude: -122.8938,
    directionsNote:
      'Exit US-101 at Dry Creek Rd and head west 2.6 miles; the orchard gravel drive is on the right after the creek bridge.',
    nearbyLandmarks: [
      '0.3 mi west of Dry Creek General Store',
      '1.8 mi from Healdsburg Plaza',
      'Adjacent to Redwood Creek Footbridge',
    ],
    isDemo: true,
  },
  {
    id: 'farm_meadowbrook_root',
    ownerUid: 'demo_seed_admin',
    name: 'Hannah Lindqvist',
    farmName: 'Meadowbrook Root & Berry',
    region: 'Petaluma Valley, CA',
    bio: 'Hannah converted a former dairy pasture in Petaluma into a low-till market garden specializing in sweet winter root crops and coastal cane berries. Morning marine fog cools the valley floor, giving carrots and strawberries intense natural sweetness.',
    harvestPractices:
      'Broadforked permanent raised beds, solar-powered wash station, and biodegradable pulp berry punnets packed within two hours of picking.',
    publicContact: 'hello@meadowbrookfarm.example · (707) 555-0163',
    farmStandHours: 'Wed–Sun · 8:30 AM – 3:00 PM',
    profileImageUrl: rainbowCarrotsImg,
    farmPhotos: [rainbowCarrotsImg, strawberriesBerriesImg],
    specialties: ['Rainbow Carrots', 'Albion Strawberries', 'Triple Crown Blackberries', 'French Radishes'],
    addressLabel: '7120 Bodega Ave, Petaluma, CA 94952',
    latitude: 38.2489,
    longitude: -122.6812,
    directionsNote:
      'Follow Bodega Ave west out of Petaluma for 3.2 miles; look for the sage-green farm stand beside the cypress windbreak.',
    nearbyLandmarks: [
      '0.6 mi east of Two Rock Grange Hall',
      'Near Helen Putnam Regional Park Entrance',
      '3.0 mi west of Petaluma River Turning Basin',
    ],
    isDemo: true,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'prod_striped_heirloom_tomatoes',
    farmerId: 'farm_suncrest_heritage',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Clara Vance',
    farmName: 'Suncrest Heritage Farm',
    farmLocationLabel: 'Sebastopol, Sonoma County',
    name: 'Vine-Ripened Striped Heirloom Tomatoes',
    category: 'Organic Produce',
    isSeasonal: true,
    isFreshHarvest: true,
    isOrganic: true,
    price: 140,
    unit: 'kg',
    harvestDate: '2026-12-03',
    shortDescription:
      'Green Zebra, Brandywine, and Marvel Stripe tomatoes dry-farmed for deep umami sweetness.',
    growingStory:
      'Started in unheated glasshouses in early spring and transplanted into compost-rich volcanic loam. Once established, irrigation is tapered off so roots dive deep, concentrating flavor and natural acids.',
    imageUrl: heirloomTomatoesImg,
    isDemo: true,
  },
  {
    id: 'prod_crisp_orchard_apples',
    farmerId: 'farm_redwood_creek',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Mateo Alvarez',
    farmName: 'Redwood Creek Orchards',
    farmLocationLabel: 'Healdsburg, Dry Creek Valley',
    name: 'High-Crunch Orchard Honeycrisp Apples',
    category: 'Fruits',
    isSeasonal: true,
    isFreshHarvest: true,
    isOrganic: true,
    price: 180,
    unit: 'kg',
    harvestDate: '2026-12-02',
    shortDescription:
      'Snappy, honey-sweet crimson apples cooled overnight in our creekside cellar.',
    growingStory:
      'Grown on 18-year-old semi-dwarf trees pruned for full sun exposure. Cool Dry Creek nights paint the blush skin while locking in crisp cellular snap.',
    imageUrl: honeycrispApplesImg,
    isDemo: true,
  },
  {
    id: 'prod_rainbow_carrots',
    farmerId: 'farm_meadowbrook_root',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Hannah Lindqvist',
    farmName: 'Meadowbrook Root & Berry',
    farmLocationLabel: 'Petaluma Valley, CA',
    name: 'Sweet Frost-Kissed Rainbow Carrots',
    category: 'Vegetables',
    isSeasonal: true,
    isFreshHarvest: true,
    isOrganic: true,
    price: 90,
    unit: 'bunch',
    harvestDate: '2026-12-04',
    shortDescription:
      'Purple Haze, Solar Yellow, and Nantes carrots pulled with feathery tops intact.',
    growingStory:
      'Direct-seeded into deep broadforked sandy loam. Late autumn valley chills convert root starches into natural sugars, making them crisp straight from the field.',
    imageUrl: rainbowCarrotsImg,
    isDemo: true,
  },
  {
    id: 'prod_albion_berries',
    farmerId: 'farm_meadowbrook_root',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Hannah Lindqvist',
    farmName: 'Meadowbrook Root & Berry',
    farmLocationLabel: 'Petaluma Valley, CA',
    name: 'Coastal Albion Strawberries & Blackberries',
    category: 'Seasonal Produce',
    isSeasonal: true,
    isFreshHarvest: true,
    isOrganic: true,
    price: 220,
    unit: 'pint',
    harvestDate: '2026-12-04',
    shortDescription:
      'Sun-ripened everbearing coastal strawberries paired with glossy thornless blackberries.',
    growingStory:
      'Mulched with clean oat straw to keep fruit off damp soil and pollinated by native mason bees nesting along our hedgerow.',
    imageUrl: strawberriesBerriesImg,
    isDemo: true,
  },
  {
    id: 'prod_lacinato_kale',
    farmerId: 'farm_suncrest_heritage',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Clara Vance',
    farmName: 'Suncrest Heritage Farm',
    farmLocationLabel: 'Sebastopol, Sonoma County',
    name: 'Tuscan Lacinato Kale & Baby Arugula',
    category: 'Vegetables',
    isSeasonal: false,
    isFreshHarvest: true,
    isOrganic: true,
    price: 75,
    unit: 'bunch',
    harvestDate: '2026-12-04',
    shortDescription:
      'Tender dark blue-green dinosaur kale leaves and peppery field arugula cut at dawn.',
    growingStory:
      'Grown under breathable insect netting with zero pesticides. Leaves are triple-rinsed in cold well water and bunched with natural twine.',
    imageUrl: heroHarvestImg,
    isDemo: true,
  },
  {
    id: 'prod_black_mission_figs',
    farmerId: 'farm_redwood_creek',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Mateo Alvarez',
    farmName: 'Redwood Creek Orchards',
    farmLocationLabel: 'Healdsburg, Dry Creek Valley',
    name: 'Orchard-Picked Black Mission Figs',
    category: 'Fruits',
    isSeasonal: true,
    isFreshHarvest: false,
    isOrganic: false,
    price: 260,
    unit: 'basket',
    harvestDate: '2026-12-01',
    shortDescription:
      'Jammy, honey-throated purple figs harvested by hand into shallow wooden crates.',
    growingStory:
      'Dry-land orchard trees planted along our south-facing hillside receive winter rain only, producing dense, syrupy late-season fruit.',
    imageUrl: heroHarvestImg,
    isDemo: true,
  },
];

export const DEMO_VIDEOS: HarvestVideo[] = [
  {
    id: 'vid_clara_tomatoes',
    farmerId: 'farm_suncrest_heritage',
    productId: 'prod_striped_heirloom_tomatoes',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Clara Vance',
    title: 'Dry-Farming Heirloom Tomatoes & Morning Harvest',
    farmerIntro:
      'Hi, I am Clara Vance at Suncrest Heritage Farm in Sebastopol. We grow flavor-first heirloom varieties by training roots deep into volcanic soil.',
    cultivationNotes:
      'Walkthrough covers compost bedding, trellis pruning for airflow, tapering irrigation for sugar concentration, and dawn harvesting into wooden crates.',
    videoUrl: `${BASE}demo-videos/demo_tomato_harvest.mp4`,
    posterUrl: heirloomTomatoesImg,
    durationLabel: '0:08 Demo Reel',
    isDemo: true,
  },
  {
    id: 'vid_mateo_orchard',
    farmerId: 'farm_redwood_creek',
    productId: 'prod_crisp_orchard_apples',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Mateo Alvarez',
    title: 'Wildflower Corridors & Autumn Apple Picking',
    farmerIntro:
      'Welcome to Redwood Creek Orchards in Healdsburg. Our family has tended these orchard rows for three generations alongside native pollinators.',
    cultivationNotes:
      'See how we thin fruit clusters by hand in summer, maintain cover-crop alleys for beneficial insects, and cool apples within an hour of picking.',
    videoUrl: `${BASE}demo-videos/demo_orchard_walkthrough.mp4`,
    posterUrl: farmerPortraitImg,
    durationLabel: '0:08 Demo Reel',
    isDemo: true,
  },
  {
    id: 'vid_hannah_roots',
    farmerId: 'farm_meadowbrook_root',
    productId: 'prod_rainbow_carrots',
    ownerUid: 'demo_seed_admin',
    farmerName: 'Hannah Lindqvist',
    title: 'Low-Till Root Beds & Bunching Rainbow Carrots',
    farmerIntro:
      'I am Hannah Lindqvist at Meadowbrook Root & Berry in Petaluma. Healthy living soil is everything when it comes to sweet winter roots.',
    cultivationNotes:
      'Demonstrates broadfork aeration without inverting soil layers, flame weeding pre-emergence, and gentle hand pulling after morning fog.',
    videoUrl: `${BASE}demo-videos/demo_root_harvest.mp4`,
    posterUrl: rainbowCarrotsImg,
    durationLabel: '0:08 Demo Reel',
    isDemo: true,
  },
];
