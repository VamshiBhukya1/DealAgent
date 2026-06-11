import { collection, addDoc, getDocs, query, limit } from 'firebase/firestore';
import { db } from './firebase';

const PRODUCTS = [
  {
    name: "iPhone 15 Pro",
    description: "The ultimate iPhone with Titanium design, A17 Pro chip, and advanced camera system.",
    category: "Phones",
    brand: "Apple",
    price: 134900,
    originalPrice: 139900,
    ratings: 4.8,
    reviewsCount: 1240,
    images: ["https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "Display": "6.1-inch Super Retina XDR", "Chip": "A17 Pro", "Camera": "48MP Main" },
    stock: 50,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 134900, coupon: "₹2,000 SBI Off" },
      { name: "Flipkart", price: 134500, coupon: "HDFC Instant Discount" },
      { name: "Croma", price: 139900 }
    ]
  },
  {
    name: "Samsung Galaxy S24 Ultra",
    description: "Meet Galaxy S24 Ultra, the ultimate form of Galaxy Ultra with a new titanium exterior.",
    category: "Phones",
    brand: "Samsung",
    price: 129999,
    originalPrice: 134999,
    ratings: 4.7,
    reviewsCount: 890,
    images: ["https://images.unsplash.com/photo-1707248914619-813c9e6eef0e?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "Display": "6.8-inch QHD+", "Chip": "Snapdragon 8 Gen 3", "Camera": "200MP Main" },
    stock: 45,
    featured: true,
    trending: true,
    platforms: [
      { name: "Amazon", price: 129999, coupon: "₹5,000 Exchange Bonus" },
      { name: "Samsung Store", price: 124999, coupon: "Student Discount Applicable" }
    ]
  },
  {
    name: "MacBook Pro M3 Max",
    description: "The most advanced chips ever built for a personal computer.",
    category: "Laptops",
    brand: "Apple",
    price: 349900,
    originalPrice: 369900,
    ratings: 4.9,
    reviewsCount: 450,
    images: ["https://images.unsplash.com/photo-1517336714460-4c504bccb1f3?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "Display": "14.2-inch Liquid Retina XDR", "Chip": "M3 Max", "RAM": "36GB" },
    stock: 20,
    featured: true
  },
  {
    name: "Sony WH-1000XM5",
    description: "Industry leading noise canceling with two processors controlling 8 microphones.",
    category: "Audio",
    brand: "Sony",
    price: 29990,
    originalPrice: 34990,
    ratings: 4.8,
    reviewsCount: 4500,
    images: ["https://images.unsplash.com/photo-1644730418445-e8c47b85d306?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "Battery": "30 Hours", "Noise Cancelling": "Industry Leading", "Charging": "USB-C" },
    stock: 100,
    trending: true
  },
  {
    name: "iQOO Neo 9 Pro",
    description: "Extreme performance for gamers with Snapdragon 8 Gen 2 and supercomputing chip Q1.",
    category: "Phones",
    brand: "iQOO",
    price: 35999,
    originalPrice: 39999,
    ratings: 4.6,
    reviewsCount: 120,
    images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "Display": "144Hz AMOLED", "Chip": "Snapdragon 8 Gen 2", "Battery": "5160mAh" },
    stock: 15,
    featured: false,
    trending: true,
    platforms: [
      { name: "Amazon", price: 35999, coupon: "₹2,000 Bank Discount" },
      { name: "iQOO Store", price: 34999 }
    ]
  },
  {
    name: "ASUS ROG Zephyrus G14",
    description: "The world's most powerful 14-inch gaming laptop with Ryzen 9 and RTX 4060.",
    category: "Laptops",
    brand: "ASUS",
    price: 149990,
    originalPrice: 174990,
    ratings: 4.8,
    reviewsCount: 560,
    images: ["https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "CPU": "Ryzen 9 7940HS", "GPU": "RTX 4060 8GB", "RAM": "16GB DDR5" },
    stock: 12,
    featured: true
  },
  {
    name: "Nothing Phone (2)",
    description: "Iconic design meets high performance. A unique glyph interface for a new way to interact.",
    category: "Phones",
    brand: "Nothing",
    price: 36999,
    originalPrice: 44999,
    ratings: 4.5,
    reviewsCount: 2300,
    images: ["https://images.unsplash.com/photo-1678911820864-e2c567c655d7?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "Display": "6.7-inch OLED", "Chip": "Snapdragon 8+ Gen 1", "Back": "Transparent" },
    stock: 25,
    trending: true
  },
  {
    name: "Dell XPS 13 Plus",
    description: "Performance you can depend on. The most beautiful 13-inch laptop ever made.",
    category: "Laptops",
    brand: "Dell",
    price: 189990,
    originalPrice: 209990,
    ratings: 4.7,
    reviewsCount: 340,
    images: ["https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=1000&auto=format&fit=crop"],
    specifications: { "CPU": "Core i7-1360P", "RAM": "16GB", "Display": "3.5K OLED Touch" },
    stock: 8,
    featured: false
  }
];

export async function seedProducts() {
  try {
    const productsCol = collection(db, 'products');
    const snapshot = await getDocs(query(productsCol, limit(1)));
    
    if (snapshot.empty) {
      console.log("Seeding products...");
      for (const prod of PRODUCTS) {
        await addDoc(productsCol, prod);
      }
      console.log("Seeding complete!");
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('permission')) {
      console.warn("Seeding failed: Insufficient permissions. This is expected if you are not yet an admin.");
    } else {
      console.error("Seeding error:", error);
    }
  }
}
