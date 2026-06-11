import { Product } from '../types';

export interface ExtendedProduct extends Product {
  brand: string;
  category: string;
  originalPrice: number;
  discount: number;
  ratingHistory?: number[];
  priceHistory?: { date: string; price: number }[];
  pros?: string[];
  cons?: string[];
  specs?: Record<string, string>;
  reviews?: {
    id: string;
    userName: string;
    rating: number;
    comment: string;
    sentiment: 'Positive' | 'Neutral' | 'Negative';
    date: string;
  }[];
}

export const POPULAR_BRANDS = [
  { name: 'Apple', logo: '🍎' },
  { name: 'Samsung', logo: '📱' },
  { name: 'OnePlus', logo: '⚡' },
  { name: 'Dell', logo: '💻' },
  { name: 'HP', logo: '🔌' },
  { name: 'Lenovo', logo: '📐' },
  { name: 'Sony', logo: '🎧' },
  { name: 'Boat', logo: '⛵' }
];

export const CATEGORIES = [
  { id: 'Mobiles', name: 'Mobiles', count: 12, icon: 'Smartphone' },
  { id: 'Laptops', name: 'Laptops', count: 8, icon: 'Laptop' },
  { id: 'Fashion', name: 'Fashion', count: 15, icon: 'Shirt' },
  { id: 'Electronics', name: 'Electronics', count: 24, icon: 'Tv' },
  { id: 'Watches', name: 'Watches', count: 10, icon: 'Watch' },
  { id: 'Gaming', name: 'Gaming', count: 14, icon: 'Gamepad2' },
  { id: 'Home Appliances', name: 'Home Appliances', count: 9, icon: 'Refrigerator' }
];

export const MOCK_PRODUCTS: ExtendedProduct[] = [
  // --- MOBILES ---
  {
    id: 'phone-iphone15pro',
    name: "iPhone 15 Pro Max Titanium",
    description: "The ultimate Titanium powerhouse with Action Button, A17 Pro Chip set, and custom optical zoom features.",
    category: "Mobiles",
    brand: "Apple",
    price: 139900,
    originalPrice: 159900,
    discount: 12,
    ratings: 4.9,
    reviewsCount: 1420,
    images: ["https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Display": "6.7-inch Super Retina XDR OLED",
      "Processor": "A17 Pro Neural Engine",
      "Camera": "48MP Main + 12MP Ultra Wide + 12MP Telephoto",
      "Battery": "Up to 29 hours video playback",
      "OS": "iOS 17"
    },
    stock: 24,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 139900, coupon: "₹5,000 Coupon Applied" },
      { name: "Flipkart", price: 141200, coupon: "No Cost EMI" },
      { name: "Reliance Digital", price: 138500, coupon: "Card Instant Cashback" }
    ],
    priceHistory: [
      { date: "Jan", price: 154900 },
      { date: "Feb", price: 152000 },
      { date: "Mar", price: 149000 },
      { date: "Apr", price: 145000 },
      { date: "May", price: 139900 }
    ],
    pros: ["Incredibly premium titanium build", "Industry-leading A17 Pro chip specs", "Exceptional 5X optical portrait camera"],
    cons: ["Expensive price threshold", "No charger block included in packaging"],
    reviews: [
      { id: 'r1', userName: 'Ananth Mehta', rating: 5, comment: 'Exceptional build. The titanium feels robust yet significantly lighter. Battery life is stellar.', sentiment: 'Positive', date: '2026-05-20' },
      { id: 'r2', userName: 'Kriti Sharma', rating: 4, comment: 'Stellar photography quality. Price is on the premium side, but fully worth the performance.', sentiment: 'Positive', date: '2026-05-18' }
    ]
  },
  {
    id: 'phone-galaxy-s24',
    name: "Samsung Galaxy S24 Ultra 5G",
    description: "Unleash revolutionary AI-powered productivity with integrated S Pen, Snapdragon 8 Gen 3, and a 200MP camera grid.",
    category: "Mobiles",
    brand: "Samsung",
    price: 124999,
    originalPrice: 134999,
    discount: 7,
    ratings: 4.8,
    reviewsCount: 980,
    images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Display": "6.8-inch Dynamic AMOLED 2X, QHD+",
      "Processor": "Snapdragon 8 Gen 3 for Galaxy",
      "Camera": "200MP Quad Zoom System",
      "Battery": "5000 mAh Super Fast Charging 2.0",
      "OS": "Android 14 with One UI 6.1"
    },
    stock: 18,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 124999, coupon: "₹6,000 Exchange Bonus" },
      { name: "Flipkart", price: 125900, coupon: "Bank Credit Card discounts" },
      { name: "Samsung Store", price: 122999, coupon: "Direct Referral Voucher" }
    ],
    priceHistory: [
      { date: "Jan", price: 132000 },
      { date: "Feb", price: 129000 },
      { date: "Mar", price: 128500 },
      { date: "Apr", price: 126000 },
      { date: "May", price: 124999 }
    ],
    pros: ["Brilliant high-brightness display", "Integrated S-Pen stylus features", "Comprehensive Galaxy AI toolkit"],
    cons: ["Enormous footprint", "Slightly bulky to operate with one hand"],
    reviews: [
      { id: 'r3', userName: 'Vikas Roy', rating: 5, comment: 'The live voice translations and circle to search is absolute sci-fi. Speed is incredible.', sentiment: 'Positive', date: '2026-05-24' }
    ]
  },
  {
    id: 'phone-oneplus12',
    name: "OnePlus 12 Dual-SIM 5G",
    description: "The peak fluid experience fueled by Snapdragon 8 Gen 3, custom Hasselblad camera grid, and insane 100W SuperVOOC power system.",
    category: "Mobiles",
    brand: "OnePlus",
    price: 64999,
    originalPrice: 69999,
    discount: 7,
    ratings: 4.7,
    reviewsCount: 520,
    images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Display": "6.82-inch 120Hz ProXDR AMOLED",
      "Processor": "Snapdragon 8 Gen 3",
      "Camera": "50MP Main + 64MP Periscope + 48MP Ultrawide",
      "Battery": "5400 mAh with 100W Charging",
      "OS": "OxygenOS based on Android 14"
    },
    stock: 30,
    featured: false,
    trending: true,
    platforms: [
      { name: "OnePlus Store", price: 62999, coupon: "Early Bird Coupon Active" },
      { name: "Amazon", price: 64999 },
      { name: "Flipkart", price: 64500 }
    ],
    priceHistory: [
      { date: "Jan", price: 69999 },
      { date: "Feb", price: 68000 },
      { date: "Mar", price: 66900 },
      { date: "Apr", price: 65500 },
      { date: "May", price: 64999 }
    ],
    pros: ["Charge to 100% in under 26 minutes", "Superb peak color accuracy", "Outstanding build texture"],
    cons: ["Lacks IP68 rating", "Chunky camera module design"],
    reviews: [
      { id: 'r4', userName: 'Rohan Deshmukh', rating: 5, comment: 'Fastest charging phone I have ever owned. Smooth software without clutter.', sentiment: 'Positive', date: '2026-05-15' }
    ]
  },

  // --- LAPTOPS ---
  {
    id: 'laptop-macbookm3',
    name: "MacBook Air 13 M3 Space Grey",
    description: "The world's most popular ultra-portable laptop gets even more capable with the powerful M3 chip, liquid display, and 18-hour battery.",
    category: "Laptops",
    brand: "Apple",
    price: 104990,
    originalPrice: 114990,
    discount: 9,
    ratings: 4.8,
    reviewsCount: 860,
    images: ["https://images.unsplash.com/photo-1517336714460-4c504bccb1f3?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Display": "13.6-inch Liquid Retina Display",
      "Processor": "Apple M3 8-Core CPU",
      "Memory": "8GB Unified RAM",
      "Storage": "256GB Superfast SSD",
      "Battery": "Up to 18 hours duration"
    },
    stock: 12,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 103500, coupon: "₹1,500 Coupon applied" },
      { name: "Apple Store", price: 104900, coupon: "Student Discount Valid" },
      { name: "Croma", price: 102900, coupon: "Card Cashbacks" }
    ],
    priceHistory: [
      { date: "Jan", price: 114990 },
      { date: "Feb", price: 112000 },
      { date: "Mar", price: 109900 },
      { date: "Apr", price: 106000 },
      { date: "May", price: 104990 }
    ],
    pros: ["Sleek design, zero fan noise", "Outstanding daily battery runtime", "Fast CPU performance benchmarks"],
    cons: ["Lacks active fan cooling for heavy visual tasks", "Dual monitor output requires lid closed"],
    reviews: [
      { id: 'r5', userName: 'Nisha Pillai', rating: 5, comment: 'Incredibly light yet packs so much performance. Display is crisp.', sentiment: 'Positive', date: '2026-05-10' }
    ]
  },
  {
    id: 'laptop-dellxps13',
    name: "Dell XPS 13 Plus Core i7",
    description: "A gorgeous luxury business laptop designed to provide boundary-pushing performance with capacitive tactile rows and 3.5K OLED touch.",
    category: "Laptops",
    brand: "Dell",
    price: 164999,
    originalPrice: 189999,
    discount: 13,
    ratings: 4.6,
    reviewsCount: 220,
    images: ["https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Display": "13.4-inch 3.5K InfinityEdge OLED Touch",
      "Processor": "Intel Core i7-1360P 12-Core",
      "Memory": "16GB LPDDR5 Dual-Channel",
      "Storage": "1TB PCIe Gen4 SSD",
      "Graphics": "Intel Iris Xe Graphics"
    },
    stock: 6,
    featured: false,
    trending: false,
    platforms: [
      { name: "Dell Shop", price: 164000, coupon: "Free Laptop Sleeves bundle" },
      { name: "Amazon", price: 164999 }
    ],
    priceHistory: [
      { date: "Feb", price: 185000 },
      { date: "Mar", price: 179000 },
      { date: "Apr", price: 174000 },
      { date: "May", price: 164999 }
    ],
    pros: ["Ultra-minimal modern design", "Gorgeous high-pixel resolution screen", "Comfortable edge-to-edge layout"],
    cons: ["Battery metrics are middle-tier", "Limited connection interface ports"],
    reviews: [
      { id: 'r6', userName: 'Anshul Gupta', rating: 4, comment: 'The zero-lattice keyboard feels futuristic, looks superb. Battery is average.', sentiment: 'Neutral', date: '2026-05-12' }
    ]
  },
  {
    id: 'laptop-hpenvy',
    name: "HP Envy x360 Creator Edition",
    description: "Flexible, convertible 2-in-1 layout made for digital creators with pressure-sensitive stylus and AMD Ryzen 7 processor.",
    category: "Laptops",
    brand: "HP",
    price: 82990,
    originalPrice: 94990,
    discount: 12,
    ratings: 4.5,
    reviewsCount: 380,
    images: ["https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Display": "15.6-inch Full HD IPS Multitouch",
      "Processor": "AMD Ryzen 7 7730U",
      "Memory": "16GB RAM",
      "Storage": "512GB PCIe SSD",
      "Bonus": "HP Active Pen Stylus Included"
    },
    stock: 15,
    featured: false,
    trending: false,
    platforms: [
      { name: "HP Store", price: 81900 },
      { name: "Amazon", price: 82990 },
      { name: "Flipkart", price: 82500 }
    ],
    priceHistory: [
      { date: "Mar", price: 92000 },
      { date: "Apr", price: 89000 },
      { date: "May", price: 82990 }
    ],
    pros: ["Exceptional tablet stylus flexibility", "Smooth graphics benchmarks", "Aluminum robust finish"],
    cons: ["Oversized for standard single hand tablet usage", "Display yields mild glare"],
    reviews: [
      { id: 'r7', userName: 'Sneha Rao', rating: 4, comment: 'Brilliant laptop for drawing and annotating lectures. Solid keyboard.', sentiment: 'Positive', date: '2026-05-02' }
    ]
  },

  // --- AUDIO ---
  {
    id: 'audio-sony-xm5',
    name: "Sony WH-1000XM5 Wireless Headphones",
    description: "Industry-leading active noise cancellation with dual-processor control and smart ambient audio parameters.",
    category: "Electronics",
    brand: "Sony",
    price: 28990,
    originalPrice: 34990,
    discount: 17,
    ratings: 4.8,
    reviewsCount: 4120,
    images: ["https://images.unsplash.com/photo-1644730418445-e8c47b85d306?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Battery": "Up to 30 Hours active ANC",
      "Drivers": "30mm customized dome driver",
      "Bluetooth": "v5.2 with LDAC codec support",
      "Weight": "250 grams ultra-light",
      "Charge": "Quick Charge (10 mins = 5 hrs)"
    },
    stock: 45,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 27500, coupon: "₹1,490 Direct discount" },
      { name: "Sony Center", price: 28990, coupon: "Official Warranty Extension" },
      { name: "Tata Cliq", price: 27900 }
    ],
    priceHistory: [
      { date: "Jan", price: 34990 },
      { date: "Feb", price: 32000 },
      { date: "Mar", price: 29990 },
      { date: "Apr", price: 29500 },
      { date: "May", price: 28990 }
    ],
    pros: ["Finest voice-isolation microphones", "Top Tier ANC isolation performance", "Comfortable memory foam headband"],
    cons: ["Unable to lay completely flat inside travel case", "Sensors can occasionally be oversensitive"],
    reviews: [
      { id: 'r8', userName: 'Kartik Iyer', rating: 5, comment: 'Cuts out all AC and flight hum perfectly. Audio spectrum response is magnificent.', sentiment: 'Positive', date: '2026-05-22' }
    ]
  },
  {
    id: 'audio-boat-rockerz',
    name: "boAt Rockerz 450 Over-Ear",
    description: "Affordable powerhouse headphones designed with comfort, massive playback, and boAt Signature bass signature.",
    category: "Electronics",
    brand: "Boat",
    price: 1499,
    originalPrice: 3990,
    discount: 62,
    ratings: 4.3,
    reviewsCount: 15400,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Drivers": "40mm Deep Bass",
      "Battery": "Up to 15 Hours playtime",
      "Controls": "Integrated volume/media keys",
      "Aux Support": "Dual mode wire + wireless support"
    },
    stock: 120,
    featured: false,
    trending: true,
    platforms: [
      { name: "Amazon", price: 1499 },
      { name: "boAt Website", price: 1399, coupon: "BASSHEADS discount" }
    ],
    priceHistory: [
      { date: "Mar", price: 1999 },
      { date: "Apr", price: 1699 },
      { date: "May", price: 1499 }
    ],
    pros: ["Extremely cost-effective base", "Strong thumping low-frequency response", "Compact lightweight foldable headband"],
    cons: ["Plastic build lacks premium texture", "Tight clamping pressure on ears initially"],
    reviews: [
      { id: 'r9', userName: 'Sunil Jha', rating: 4, comment: 'Outstanding performance for this budget category. Highly recommended for study loops.', sentiment: 'Positive', date: '2026-05-14' }
    ]
  },

  // --- WATCHES ---
  {
    id: 'watch-applepro',
    name: "Apple Watch Ultra 2 GPS + Cellular",
    description: "The rugged multi-sport specialist smartwatch featuring bright always-on screen, custom titanium case, and up to 72 hours of battery life.",
    category: "Watches",
    brand: "Apple",
    price: 89900,
    originalPrice: 89900,
    discount: 0,
    ratings: 4.9,
    reviewsCount: 310,
    images: ["https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Case": "49mm Corrosion-Resistant Titanium",
      "Display": "3000 nits Always-On Retina screen",
      "Network": "Built-in dual band high frequency GPS",
      "Depth Rating": "100m premium water resistance",
      "Health Track": "ECG, Blood Oxygen, temperature indexes"
    },
    stock: 8,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 87500, coupon: "SBI Instant ₹2k discount" },
      { name: "Apple Store", price: 89900 }
    ],
    priceHistory: [
      { date: "Jan", price: 89900 },
      { date: "Mar", price: 89900 },
      { date: "May", price: 89900 }
    ],
    pros: ["Mindblowing outdoor high-brightness display", "Unmatched specialized fitness GPS tracking", "Heavy rugged shell protects from scratches"],
    cons: ["Huge dimensions sit poorly on small wrists", "Charging takes longer than average standard wearable"],
    reviews: [
      { id: 'r10', userName: 'Capt. Sandeep', rating: 5, comment: 'Built for extreme sports. Hiking tracking path index is precise.', sentiment: 'Positive', date: '2026-05-19' }
    ]
  },

  // --- GAMING ---
  {
    id: 'game-ps5',
    name: "PlayStation 5 Console Slim Digital",
    description: "Unleash phenomenal next-gen speed bounds with lightning fast Custom SSD load, ultra realistic haptic triggers, and gorgeous 4K outputs.",
    category: "Gaming",
    brand: "Sony",
    price: 44990,
    originalPrice: 54990,
    discount: 18,
    ratings: 4.8,
    reviewsCount: 2240,
    images: ["https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Storage": "1TB Custom High performance SSD",
      "Output": "4K 120 FPS / up to 8K support",
      "Controllers": "1x DualSense Wireless Controller included",
      "Processor": "AMD Zen 2 Custom Architecture",
      "Graphics": "Ray Tracing AMD RDNA 2 Engine"
    },
    stock: 14,
    featured: true,
    trending: true,
    platforms: [
      { name: "Sony Center", price: 44990, coupon: "Official Game pass Code bundle" },
      { name: "Amazon", price: 43900 },
      { name: "Flipkart", price: 44200, coupon: "Credit Card Discount schemes" }
    ],
    priceHistory: [
      { date: "Jan", price: 54990 },
      { date: "Mar", price: 49990 },
      { date: "Apr", price: 47000 },
      { date: "May", price: 44990 }
    ],
    pros: ["Near-zero loading lag on major titles", "Unique advanced trigger vibrations", "Runs colder and narrower than bulkier launch PS5 version"],
    cons: ["Does not include blu-ray disk slot on digital scale", "Slightly small base SSD capacity"],
    reviews: [
      { id: 'r11', userName: 'Sunny Varmas', rating: 5, comment: 'Slim fits neatly on standard entertainment shelf. Controllers are outstandingly fun.', sentiment: 'Positive', date: '2026-05-23' }
    ]
  },

  // --- HOME APPLIANCES ---
  {
    id: 'home-bosch',
    name: "Bosch 8 kg Inverter Front Loading",
    description: "Flawless German engineered clothes wash system tracking fabric dirt and preserving clothing lifecycle gently.",
    category: "Home Appliances",
    brand: "Bosch",
    price: 36990,
    originalPrice: 42990,
    discount: 14,
    ratings: 4.7,
    reviewsCount: 412,
    images: ["https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Capacity": "8 Kilograms core laundry mass",
      "Spin Speed": "1400 RPM extra drying speed",
      "Energy Star": "5-Star highly optimized rating",
      "Noise level": "Silent anti-vibration design"
    },
    stock: 10,
    featured: false,
    trending: false,
    platforms: [
      { name: "Amazon", price: 36500 },
      { name: "Bosch Brand outlet", price: 36990, coupon: "Free Installation & pipe connections" }
    ],
    priceHistory: [
      { date: "Jan", price: 41990 },
      { date: "Mar", price: 39500 },
      { date: "May", price: 36990 }
    ],
    pros: ["Fully quiet spin rotations", "Drastically saves water and power", "Cleans deep grass spots easily"],
    cons: ["Heavy weight blocks single room migration", "Standard cycle takes longer time"],
    reviews: [
      { id: 'r12', userName: 'Divya N', rating: 5, comment: 'Very clean. Extremely silent even on maximum spin speed.', sentiment: 'Positive', date: '2026-05-11' }
    ]
  },

  // --- FASHION ---
  {
    id: 'fashion-nike',
    name: "Nike Air Max Alpha sneakers",
    description: "Exceptional fitness running gym shoes styled to secure perfect arch support with visible heel cushioning.",
    category: "Fashion",
    brand: "Nike",
    price: 6495,
    originalPrice: 8495,
    discount: 23,
    ratings: 4.6,
    reviewsCount: 1200,
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop"],
    specifications: {
      "Material": "Spun mesh lightweight fabric",
      "Sole Type": "Nonslip dual vulcanized rubber",
      "Activity": "Gym running, running track, cross fitness"
    },
    stock: 55,
    featured: false,
    trending: true,
    platforms: [
      { name: "Nike Store", price: 6190 },
      { name: "Myntra", price: 6495, coupon: "App exclusive checkout coupon" }
    ],
    priceHistory: [
      { date: "Mar", price: 7990 },
      { date: "Apr", price: 6990 },
      { date: "May", price: 6495 }
    ],
    pros: ["Unbeatable bouncing pressure pad", "Breathes superbly during cardio sessions", "Aesthetically striking street style"],
    cons: ["White trim requires frequent laundry brush up", "Slightly narrow fit for wide feet"],
    reviews: [
      { id: 'r13', userName: 'Harsh R', rating: 5, comment: 'Remarkable comfort. It stabilizes ankle perfectly while doing heavy squats.', sentiment: 'Positive', date: '2026-05-12' }
    ]
  }
];

export function getLocalProducts(): ExtendedProduct[] {
  return MOCK_PRODUCTS;
}

export function searchLocalProducts(queryText: string): ExtendedProduct[] {
  const t = queryText.toLowerCase().trim();
  if (!t) return MOCK_PRODUCTS;
  return MOCK_PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(t) ||
    p.brand.toLowerCase().includes(t) ||
    p.category.toLowerCase().includes(t) ||
    p.description.toLowerCase().includes(t)
  );
}

export function getProductsByCategory(category: string): ExtendedProduct[] {
  if (category === 'All' || !category) return MOCK_PRODUCTS;
  return MOCK_PRODUCTS.filter(p => p.category.toLowerCase() === category.toLowerCase());
}
