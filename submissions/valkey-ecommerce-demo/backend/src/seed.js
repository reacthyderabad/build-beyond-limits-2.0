/**
 * Seeds Valkey with sample products, categories, vendors, and coupons
 * following the HACKATHON.md data contracts.
 *
 * Run: node src/seed.js
 */

const { valkey } = require("./valkey");

const PRODUCTS = [
  {
    id: "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f",
    sku: "ELEC-PHN-SAM-001",
    name: "Galaxy Ultra Pro 256GB",
    slug: "galaxy-ultra-pro-256gb",
    description: "Flagship smartphone with 200MP camera, 6.8 inch AMOLED display, and 5000mAh battery.",
    shortDescription: "200MP camera, 6.8 AMOLED, 5000mAh",
    categoryId: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Samsung",
    price: { amount: 89999, currency: "INR", compareAt: 99999 },
    images: [{ url: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop&auto=format", alt: "Galaxy Ultra Pro", isPrimary: true }],
    attributes: { color: "Phantom Black", storage: "256GB", ram: "12GB", display: "6.8 inch AMOLED", battery: "5000mAh", os: "Android 15" },
    tags: ["smartphone", "5g", "flagship", "camera", "samsung"],
    inventory: { quantity: 150, reserved: 12, warehouse: "HYD-WH-01" },
    ratings: { average: 4.6, count: 2341 },
    status: "active",
    createdAt: "2025-03-01T08:00:00Z",
    updatedAt: "2025-05-18T12:30:00Z",
  },
  {
    id: "product:0192d4e6-3d5f-7b8c-9e0a-1b2c3d4e5f6a",
    sku: "ELEC-LAP-DEL-001",
    name: "Dell XPS 15 Laptop",
    slug: "dell-xps-15",
    description: "15.6 inch OLED display, Intel Core i9, 32GB RAM, 1TB SSD. Perfect for creators.",
    shortDescription: "Core i9, 32GB RAM, OLED display",
    categoryId: "category:0192d4e2-4c8d-7a2e-9f1b-3d5c7e8a0b4f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Dell",
    price: { amount: 149999, currency: "INR", compareAt: 179999 },
    images: [{ url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=400&fit=crop&auto=format", alt: "Dell XPS 15", isPrimary: true }],
    attributes: { processor: "Intel Core i9-13900H", ram: "32GB", storage: "1TB SSD", display: "15.6 inch OLED", os: "Windows 11 Pro" },
    tags: ["laptop", "creator", "gaming", "dell", "oled"],
    inventory: { quantity: 45, reserved: 5, warehouse: "HYD-WH-01" },
    ratings: { average: 4.8, count: 892 },
    status: "active",
    createdAt: "2025-02-15T08:00:00Z",
    updatedAt: "2025-05-10T12:30:00Z",
  },
  {
    id: "product:0192d4e6-4e6a-7c9d-8f1b-2c3d4e5f6a7b",
    sku: "FASH-TSH-NIK-001",
    name: "Nike Air Max Sneakers",
    slug: "nike-air-max-2025",
    description: "Premium comfort sneakers with Air Max cushioning. Available in multiple colors.",
    shortDescription: "Air Max cushioning, premium comfort",
    categoryId: "category:0192d4e3-8c2d-7e5f-9b3a-0d4c6e7f1a2b",
    vendorId: "vendor:0192d4e7-5e6f-7c8d-0f1a-2b3c4d5e6f7a",
    brand: "Nike",
    price: { amount: 12999, currency: "INR", compareAt: 15999 },
    images: [{ url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format", alt: "Nike Air Max", isPrimary: true }],
    attributes: { color: "White/Black", size: "UK 8", material: "Mesh upper, rubber sole" },
    tags: ["sneakers", "sports", "nike", "running", "fashion"],
    inventory: { quantity: 200, reserved: 15, warehouse: "HYD-WH-02" },
    ratings: { average: 4.5, count: 3210 },
    status: "active",
    createdAt: "2025-01-10T08:00:00Z",
    updatedAt: "2025-05-20T10:00:00Z",
  },
  {
    id: "product:0192d4e6-5f7b-7d0e-8a2c-3d4e5f6a7b8c",
    sku: "HOME-KIT-INS-001",
    name: "Instant Pot Duo 7-in-1",
    slug: "instant-pot-duo-7in1",
    description: "7-in-1 multi-cooker. Pressure cooker, slow cooker, rice cooker, steamer, yogurt maker, and warmer.",
    shortDescription: "7-in-1 electric pressure cooker",
    categoryId: "category:0192d4e4-2b3c-7d4e-9f5a-6b7c8d9e0f1a",
    vendorId: "vendor:0192d4e7-6f7a-7d8e-1a2b-3c4d5e6f7a8b",
    brand: "Instant Pot",
    price: { amount: 8499, currency: "INR", compareAt: 9999 },
    images: [{ url: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop&auto=format", alt: "Instant Pot", isPrimary: true }],
    attributes: { capacity: "6 Quart", wattage: "1000W", modes: "7-in-1", color: "Silver" },
    tags: ["kitchen", "cooking", "home", "appliance", "pressure-cooker"],
    inventory: { quantity: 80, reserved: 8, warehouse: "HYD-WH-01" },
    ratings: { average: 4.7, count: 5642 },
    status: "active",
    createdAt: "2025-01-20T08:00:00Z",
    updatedAt: "2025-04-15T12:00:00Z",
  },
  {
    id: "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d",
    sku: "ELEC-TWS-SNY-001",
    name: "Sony WF-1000XM5 Earbuds",
    slug: "sony-wf-1000xm5",
    description: "Industry-leading noise cancellation, 8hr battery life, Hi-Res Audio. Premium TWS earbuds.",
    shortDescription: "Best-in-class ANC, 8hr battery",
    categoryId: "category:0192d4e2-5d9e-7b3f-8a2c-4e6d1f9b0c5a",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Sony",
    price: { amount: 24999, currency: "INR", compareAt: 29999 },
    images: [{ url: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop&auto=format", alt: "Sony WF-1000XM5", isPrimary: true }],
    attributes: { batteryLife: "8 hours + 16 hours case", noiseCancellation: "Industry-leading ANC", connectivity: "Bluetooth 5.3", color: "Black" },
    tags: ["earbuds", "tws", "sony", "anc", "audio"],
    inventory: { quantity: 95, reserved: 20, warehouse: "HYD-WH-01" },
    ratings: { average: 4.9, count: 1876 },
    status: "active",
    createdAt: "2025-02-01T08:00:00Z",
    updatedAt: "2025-05-12T09:30:00Z",
  },
  {
    id: "product:0192d4e6-7b9d-7f2a-8c4e-5f6a7b8c9d0e",
    sku: "SPRT-YGM-MAD-001",
    name: "Adidas Yoga Mat Pro",
    slug: "adidas-yoga-mat-pro",
    description: "Extra thick 6mm mat with non-slip surface. Ideal for yoga, pilates, and home workouts.",
    shortDescription: "6mm non-slip yoga mat",
    categoryId: "category:0192d4e5-6f7a-7b8c-9d9e-0f1a2b3c4d5e",
    vendorId: "vendor:0192d4e7-5e6f-7c8d-0f1a-2b3c4d5e6f7a",
    brand: "Adidas",
    price: { amount: 3299, currency: "INR", compareAt: 3999 },
    images: [{ url: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop&auto=format", alt: "Adidas Yoga Mat", isPrimary: true }],
    attributes: { thickness: "6mm", material: "TPE", size: "183cm x 61cm", color: "Blue/Black" },
    tags: ["yoga", "fitness", "mat", "sports", "adidas"],
    inventory: { quantity: 300, reserved: 25, warehouse: "HYD-WH-02" },
    ratings: { average: 4.4, count: 2109 },
    status: "active",
    createdAt: "2025-01-05T08:00:00Z",
    updatedAt: "2025-05-01T11:00:00Z",
  },
  // --- 12 NEW PRODUCTS ---
  {
    id: "product:0192d5a1-1111-7a1b-8c1d-1e2f3a4b5c6d",
    sku: "ELEC-PHN-APL-001",
    name: "Apple iPhone 15 Pro",
    slug: "apple-iphone-15-pro",
    description: "Apple iPhone 15 Pro with A17 Pro chip, 48MP main camera, and titanium design for premium build quality. Features USB-C connectivity and Action Button for customizable shortcuts.",
    shortDescription: "A17 Pro chip, 48MP camera, titanium design",
    categoryId: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Apple",
    price: { amount: 134999, currency: "INR", compareAt: 149999 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Apple iPhone 15 Pro", isPrimary: true }],
    attributes: { processor: "A17 Pro", storage: "256GB", ram: "8GB", display: "6.1 inch Super Retina XDR", camera: "48MP Main + 12MP Ultra Wide", os: "iOS 17", color: "Natural Titanium" },
    tags: ["iphone", "apple", "5g", "smartphone", "flagship"],
    inventory: { quantity: 120, reserved: 8, warehouse: "HYD-WH-01" },
    ratings: { average: 4.8, count: 3421 },
    status: "active",
    createdAt: "2025-01-15T08:00:00Z",
    updatedAt: "2025-05-20T10:00:00Z",
  },
  {
    id: "product:0192d5a1-2222-7b2c-9d2e-2f3a4b5c6d7e",
    sku: "ELEC-LAP-APL-001",
    name: "MacBook Air M3 13-inch",
    slug: "macbook-air-m3-13inch",
    description: "The MacBook Air with M3 chip delivers incredible performance and up to 18-hour battery life in a thin, fanless design. With a stunning Liquid Retina display and 8GB unified memory, it handles everything effortlessly.",
    shortDescription: "M3 chip, 18hr battery, fanless design",
    categoryId: "category:0192d4e2-4c8d-7a2e-9f1b-3d5c7e8a0b4f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Apple",
    price: { amount: 114999, currency: "INR", compareAt: 129999 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "MacBook Air M3 13-inch", isPrimary: true }],
    attributes: { processor: "Apple M3", ram: "8GB Unified", storage: "256GB SSD", display: "13.6 inch Liquid Retina", battery: "18 hours", os: "macOS Sonoma", color: "Midnight" },
    tags: ["macbook", "apple", "laptop", "m3", "ultrabook"],
    inventory: { quantity: 60, reserved: 3, warehouse: "HYD-WH-01" },
    ratings: { average: 4.9, count: 1243 },
    status: "active",
    createdAt: "2025-02-10T08:00:00Z",
    updatedAt: "2025-05-15T12:00:00Z",
  },
  {
    id: "product:0192d5a1-3333-7c3d-0e3f-3a4b5c6d7e8f",
    sku: "ELEC-PHN-OPL-001",
    name: "OnePlus 12 5G",
    slug: "oneplus-12-5g",
    description: "OnePlus 12 5G is powered by Snapdragon 8 Gen 3 with a 50MP Hasselblad triple camera system. Featuring a 6.82 inch LTPO AMOLED display with 120Hz adaptive refresh rate and 100W SUPERVOOC fast charging.",
    shortDescription: "Snapdragon 8 Gen 3, Hasselblad cameras, 100W charging",
    categoryId: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c",
    vendorId: "vendor:0192d4e7-6f7a-7d8e-1a2b-3c4d5e6f7a8b",
    brand: "OnePlus",
    price: { amount: 64999, currency: "INR", compareAt: 69999 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "OnePlus 12 5G", isPrimary: true }],
    attributes: { processor: "Snapdragon 8 Gen 3", storage: "256GB", ram: "12GB", display: "6.82 inch LTPO AMOLED 120Hz", camera: "50MP Hasselblad Triple", battery: "5400mAh", charging: "100W SUPERVOOC", os: "Android 14" },
    tags: ["oneplus", "5g", "smartphone", "hasselblad", "fast-charging"],
    inventory: { quantity: 180, reserved: 22, warehouse: "HYD-WH-01" },
    ratings: { average: 4.7, count: 2891 },
    status: "active",
    createdAt: "2025-01-20T08:00:00Z",
    updatedAt: "2025-05-18T11:00:00Z",
  },
  {
    id: "product:0192d5a1-4444-7d4e-1f4a-4b5c6d7e8f9a",
    sku: "ELEC-AUD-BOS-001",
    name: "Bose QuietComfort 45",
    slug: "bose-quietcomfort-45",
    description: "The Bose QuietComfort 45 headphones deliver world-class noise cancellation with balanced audio performance. With up to 24 hours of battery life and comfortable over-ear design, they are perfect for travel and work.",
    shortDescription: "World-class ANC, 24hr battery, over-ear comfort",
    categoryId: "category:0192d4e2-5d9e-7b3f-8a2c-4e6d1f9b0c5a",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Bose",
    price: { amount: 29990, currency: "INR", compareAt: 34990 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Bose QuietComfort 45", isPrimary: true }],
    attributes: { type: "Over-Ear", noiseCancellation: "World-class ANC", batteryLife: "24 hours", connectivity: "Bluetooth 5.1", color: "White Smoke", foldable: true },
    tags: ["bose", "headphones", "anc", "audio", "wireless"],
    inventory: { quantity: 75, reserved: 10, warehouse: "HYD-WH-01" },
    ratings: { average: 4.7, count: 1567 },
    status: "active",
    createdAt: "2025-02-05T08:00:00Z",
    updatedAt: "2025-05-10T09:00:00Z",
  },
  {
    id: "product:0192d5a1-5555-7e5f-2a5b-5c6d7e8f9a0b",
    sku: "ELEC-WCH-APL-001",
    name: "Apple Watch Series 9 GPS",
    slug: "apple-watch-series-9-gps",
    description: "Apple Watch Series 9 features the powerful S9 chip with Double Tap gesture and a brighter Always-On Retina display. Track your health with advanced sensors including ECG, blood oxygen, and crash detection.",
    shortDescription: "S9 chip, Double Tap, health tracking, Always-On display",
    categoryId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Apple",
    price: { amount: 41900, currency: "INR", compareAt: 45900 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Apple Watch Series 9 GPS", isPrimary: true }],
    attributes: { chip: "S9", display: "Always-On Retina LTPO OLED", sensors: "ECG, Blood Oxygen, Temperature", gps: true, waterResistance: "WR50", batteryLife: "18 hours", compatibility: "iPhone" },
    tags: ["apple", "smartwatch", "health", "fitness", "wearable"],
    inventory: { quantity: 90, reserved: 15, warehouse: "HYD-WH-01" },
    ratings: { average: 4.8, count: 2103 },
    status: "active",
    createdAt: "2025-01-25T08:00:00Z",
    updatedAt: "2025-05-12T14:00:00Z",
  },
  {
    id: "product:0192d5a1-6666-7f6a-3b6c-6d7e8f9a0b1c",
    sku: "HOME-VAC-DYS-001",
    name: "Dyson V11 Cordless Vacuum",
    slug: "dyson-v11-cordless-vacuum",
    description: "The Dyson V11 cordless vacuum features a powerful digital motor with up to 60 minutes of fade-free suction. Intelligent suction automatically adapts to the floor type detected by the machine.",
    shortDescription: "60min battery, intelligent suction, cordless",
    categoryId: "category:0192d4e4-2b3c-7d4e-9f5a-6b7c8d9e0f1a",
    vendorId: "vendor:0192d4e7-6f7a-7d8e-1a2b-3c4d5e6f7a8b",
    brand: "Dyson",
    price: { amount: 44900, currency: "INR", compareAt: 52900 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Dyson V11 Cordless Vacuum", isPrimary: true }],
    attributes: { motor: "Dyson Digital Motor V11", batteryLife: "60 minutes", suction: "185AW", bin: "0.76L", filtration: "Advanced whole-machine filtration", color: "Blue/Nickel" },
    tags: ["dyson", "vacuum", "cordless", "appliance", "cleaning"],
    inventory: { quantity: 40, reserved: 5, warehouse: "HYD-WH-01" },
    ratings: { average: 4.6, count: 876 },
    status: "active",
    createdAt: "2025-03-05T08:00:00Z",
    updatedAt: "2025-05-14T10:30:00Z",
  },
  {
    id: "product:0192d5a1-7777-7a7b-4c7d-7e8f9a0b1c2d",
    sku: "FASH-JNS-LEV-001",
    name: "Levi's 501 Original Jeans",
    slug: "levis-501-original-jeans",
    description: "The iconic Levi's 501 Original Jeans with straight fit and button fly, a timeless classic since 1873. Made from 100% cotton denim for authentic comfort and durability that only gets better with wear.",
    shortDescription: "Iconic straight fit, button fly, 100% cotton denim",
    categoryId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    vendorId: "vendor:0192d4e7-5e6f-7c8d-0f1a-2b3c4d5e6f7a",
    brand: "Levi's",
    price: { amount: 3999, currency: "INR", compareAt: 5499 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Levi's 501 Original Jeans", isPrimary: true }],
    attributes: { fit: "Straight", closure: "Button Fly", material: "100% Cotton Denim", rise: "Mid Rise", wash: "Medium Stonewash", size: "32x32" },
    tags: ["levis", "jeans", "fashion", "denim", "classic"],
    inventory: { quantity: 500, reserved: 45, warehouse: "HYD-WH-02" },
    ratings: { average: 4.5, count: 6789 },
    status: "active",
    createdAt: "2025-01-08T08:00:00Z",
    updatedAt: "2025-05-05T09:00:00Z",
  },
  {
    id: "product:0192d5a1-8888-7b8c-5d8e-8f9a0b1c2d3e",
    sku: "FASH-SNG-RYB-001",
    name: "Ray-Ban Aviator Classic Sunglasses",
    slug: "rayban-aviator-classic",
    description: "The Ray-Ban Aviator Classic sunglasses with crystal lenses provide 100% UV protection and exceptional optical clarity. Originally designed for US military aviators, these iconic frames have become a timeless fashion staple.",
    shortDescription: "Crystal lenses, 100% UV protection, iconic aviator style",
    categoryId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    vendorId: "vendor:0192d4e7-5e6f-7c8d-0f1a-2b3c4d5e6f7a",
    brand: "Ray-Ban",
    price: { amount: 12999, currency: "INR", compareAt: 15500 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Ray-Ban Aviator Classic Sunglasses", isPrimary: true }],
    attributes: { frameShape: "Aviator", lensType: "Crystal G-15", uvProtection: "100% UV400", frameMaterial: "Metal", color: "Gold/Green Classic", size: "58mm" },
    tags: ["rayban", "sunglasses", "aviator", "fashion", "uv-protection"],
    inventory: { quantity: 200, reserved: 18, warehouse: "HYD-WH-02" },
    ratings: { average: 4.6, count: 3201 },
    status: "active",
    createdAt: "2025-01-12T08:00:00Z",
    updatedAt: "2025-05-08T11:00:00Z",
  },
  {
    id: "product:0192d5a1-9999-7c9d-6e9f-9a0b1c2d3e4f",
    sku: "ELEC-AUD-JBL-001",
    name: "JBL Charge 5 Bluetooth Speaker",
    slug: "jbl-charge-5-bluetooth-speaker",
    description: "The JBL Charge 5 delivers powerful JBL Pro Sound with a bold new design, featuring IP67 waterproof and dustproof rating. With a built-in power bank and 20-hour playtime, it keeps you charged up and partying all day.",
    shortDescription: "IP67 waterproof, 20hr playtime, built-in power bank",
    categoryId: "category:0192d4e2-5d9e-7b3f-8a2c-4e6d1f9b0c5a",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "JBL",
    price: { amount: 14999, currency: "INR", compareAt: 17999 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "JBL Charge 5 Bluetooth Speaker", isPrimary: true }],
    attributes: { waterproofRating: "IP67", batteryLife: "20 hours", connectivity: "Bluetooth 5.1", powerBank: true, color: "Blue", weight: "960g" },
    tags: ["jbl", "speaker", "bluetooth", "waterproof", "audio"],
    inventory: { quantity: 110, reserved: 12, warehouse: "HYD-WH-01" },
    ratings: { average: 4.7, count: 4532 },
    status: "active",
    createdAt: "2025-02-20T08:00:00Z",
    updatedAt: "2025-05-16T13:00:00Z",
  },
  {
    id: "product:0192d5a1-aaaa-7dae-7fab-ab0c1d2e3f4a",
    sku: "ELEC-LAP-HPE-001",
    name: "HP Spectre x360 14-inch",
    slug: "hp-spectre-x360-14inch",
    description: "The HP Spectre x360 14-inch is a premium 2-in-1 convertible laptop with OLED touch display and Intel Core Ultra processor. It features an elegant gem-cut design with OLED panel offering stunning colors and deep blacks.",
    shortDescription: "2-in-1 convertible, OLED touch, Intel Core Ultra",
    categoryId: "category:0192d4e2-4c8d-7a2e-9f1b-3d5c7e8a0b4f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "HP",
    price: { amount: 159990, currency: "INR", compareAt: 179990 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "HP Spectre x360 14-inch", isPrimary: true }],
    attributes: { processor: "Intel Core Ultra 7", ram: "16GB LPDDR5", storage: "1TB SSD", display: "14 inch 2.8K OLED Touch 120Hz", convertible: true, os: "Windows 11 Home", color: "Nightfall Black" },
    tags: ["hp", "spectre", "laptop", "2-in-1", "oled"],
    inventory: { quantity: 25, reserved: 2, warehouse: "HYD-WH-01" },
    ratings: { average: 4.7, count: 543 },
    status: "active",
    createdAt: "2025-03-10T08:00:00Z",
    updatedAt: "2025-05-18T15:00:00Z",
  },
  {
    id: "product:0192d5a1-bbbb-7ebf-8fbc-bc1d2e3f4a5b",
    sku: "ELEC-FIT-FBT-001",
    name: "Fitbit Charge 6 Fitness Tracker",
    slug: "fitbit-charge-6-fitness-tracker",
    description: "Fitbit Charge 6 features built-in GPS, heart rate monitoring, and Google Maps integration for comprehensive fitness tracking. With ECG app, skin temperature sensor, and stress management score, it helps you understand your overall health.",
    shortDescription: "Built-in GPS, ECG, Google Maps, 7-day battery",
    categoryId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    vendorId: "vendor:0192d4e7-6f7a-7d8e-1a2b-3c4d5e6f7a8b",
    brand: "Fitbit",
    price: { amount: 14999, currency: "INR", compareAt: 17999 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "Fitbit Charge 6 Fitness Tracker", isPrimary: true }],
    attributes: { gps: "Built-in GPS", heartRate: "Continuous 24/7", battery: "7 days", display: "AMOLED", waterResistance: "Water resistant 50m", googleIntegration: true, color: "Black" },
    tags: ["fitbit", "fitness", "tracker", "health", "wearable"],
    inventory: { quantity: 150, reserved: 20, warehouse: "HYD-WH-01" },
    ratings: { average: 4.5, count: 2876 },
    status: "active",
    createdAt: "2025-02-25T08:00:00Z",
    updatedAt: "2025-05-17T10:00:00Z",
  },
  {
    id: "product:0192d5a1-cccc-7fcf-9acd-cd2e3f4a5b6c",
    sku: "HOME-ROB-IRB-001",
    name: "iRobot Roomba i7+ Robot Vacuum",
    slug: "irobot-roomba-i7-plus",
    description: "The iRobot Roomba i7+ automatically empties its bin into a Clean Base Automatic Dirt Disposal for hands-free cleaning for weeks. With Smart Mapping technology, it learns your home and you can clean by room with voice or app control.",
    shortDescription: "Auto empty base, Smart Mapping, voice control compatible",
    categoryId: "category:0192d4e4-2b3c-7d4e-9f5a-6b7c8d9e0f1a",
    vendorId: "vendor:0192d4e7-6f7a-7d8e-1a2b-3c4d5e6f7a8b",
    brand: "iRobot",
    price: { amount: 59999, currency: "INR", compareAt: 69999 },
    images: [{ url: "/assets/images/thumbs/product-img1.png", alt: "iRobot Roomba i7+ Robot Vacuum", isPrimary: true }],
    attributes: { autoEmpty: "Clean Base Automatic Dirt Disposal", mapping: "Smart Mapping with Imprint", suction: "10x Power-Lifting Suction", filters: "High-Efficiency Filter", voiceControl: "Alexa & Google Assistant", runtime: "75 minutes" },
    tags: ["irobot", "roomba", "robot-vacuum", "smart-home", "appliance"],
    inventory: { quantity: 30, reserved: 4, warehouse: "HYD-WH-01" },
    ratings: { average: 4.4, count: 1234 },
    status: "active",
    createdAt: "2025-03-15T08:00:00Z",
    updatedAt: "2025-05-19T09:30:00Z",
  },
  {
    id: "product:potato-5kg",
    sku: "GROC-VEG-POT-001",
    name: "Organic Potatoes (5kg)",
    slug: "organic-potatoes-5kg",
    description: "Freshly harvested organic potatoes from local farms. Ideal for baking, mashing, or frying.",
    shortDescription: "Fresh organic potatoes, 5kg pack",
    categoryId: "category:vegetables-fruit",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Taylor Farms",
    price: { amount: 150, currency: "INR", compareAt: 200 },
    images: [{ url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop&auto=format", alt: "Potatoes", isPrimary: true }],
    attributes: { origin: "Local Farm", weight: "5kg", type: "Organic" },
    tags: ["vegetables", "organic", "potatoes", "fresh"],
    inventory: { quantity: 500, reserved: 0, warehouse: "HYD-WH-02" },
    ratings: { average: 4.5, count: 120 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:tomato-1kg",
    sku: "GROC-VEG-TOM-001",
    name: "Fresh Red Tomatoes (1kg)",
    slug: "fresh-red-tomatoes-1kg",
    description: "Ripe, juicy red tomatoes. Perfect for salads, curries, and sauces.",
    shortDescription: "Ripe, juicy red tomatoes, 1kg pack",
    categoryId: "category:vegetables-fruit",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Taylor Farms",
    price: { amount: 60, currency: "INR", compareAt: 80 },
    images: [{ url: "https://images.unsplash.com/photo-1595855759920-86582396756a?w=400&h=400&fit=crop&auto=format", alt: "Tomatoes", isPrimary: true }],
    attributes: { origin: "Local Farm", weight: "1kg", type: "Fresh" },
    tags: ["vegetables", "tomatoes", "fresh", "juicy"],
    inventory: { quantity: 400, reserved: 5, warehouse: "HYD-WH-02" },
    ratings: { average: 4.4, count: 95 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:apple-6pcs",
    sku: "GROC-FRU-APP-001",
    name: "Organic Red Apples (6pcs)",
    slug: "organic-red-apples-6pcs",
    description: "Crisp and sweet organic red apples. Rich in fiber and antioxidants.",
    shortDescription: "Sweet, crisp organic red apples",
    categoryId: "category:vegetables-fruit",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Taylor Farms",
    price: { amount: 180, currency: "INR", compareAt: 220 },
    images: [{ url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop&auto=format", alt: "Apples", isPrimary: true }],
    attributes: { origin: "Shimla", count: "6 pcs", type: "Organic" },
    tags: ["fruits", "apples", "fresh", "organic"],
    inventory: { quantity: 200, reserved: 2, warehouse: "HYD-WH-02" },
    ratings: { average: 4.6, count: 180 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:coke-250ml",
    sku: "GROC-BEV-COK-001",
    name: "Coca-Cola Soft Drink (250ml Can)",
    slug: "coca-cola-250ml",
    description: "Refreshing Coca-Cola classic soft drink. Best served chilled.",
    shortDescription: "Refreshing classic cola drink",
    categoryId: "category:beverages",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Coca-Cola",
    price: { amount: 40, currency: "INR", compareAt: 40 },
    images: [{ url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=400&fit=crop&auto=format", alt: "Coke", isPrimary: true }],
    attributes: { volume: "250ml", packaging: "Can" },
    tags: ["beverages", "cola", "soda", "cold-drink"],
    inventory: { quantity: 1000, reserved: 0, warehouse: "HYD-WH-02" },
    ratings: { average: 4.7, count: 1200 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:orangejuice-1l",
    sku: "GROC-BEV-ORJ-001",
    name: "100% Pure Orange Juice (1L)",
    slug: "pure-orange-juice-1l",
    description: "No added sugar, 100% pure orange juice packed with Vitamin C.",
    shortDescription: "100% pure orange juice, 1L pack",
    categoryId: "category:beverages",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Tropicana",
    price: { amount: 120, currency: "INR", compareAt: 140 },
    images: [{ url: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&h=400&fit=crop&auto=format", alt: "Orange Juice", isPrimary: true }],
    attributes: { volume: "1L", type: "100% Juice", packaging: "Tetrapack" },
    tags: ["beverages", "juice", "orange", "healthy"],
    inventory: { quantity: 300, reserved: 4, warehouse: "HYD-WH-02" },
    ratings: { average: 4.5, count: 220 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:chicken-breast-1kg",
    sku: "GROC-MEA-CHK-001",
    name: "Fresh Chicken Breast (1kg)",
    slug: "fresh-chicken-breast-1kg",
    description: "Premium skinless, boneless chicken breast. Cleaned and ready for cooking.",
    shortDescription: "Skinless, boneless chicken breast",
    categoryId: "category:meats-seafood",
    vendorId: "vendor:0192d4e7-5e6f-7c8d-0f1a-2b3c4d5e6f7a",
    brand: "FreshMeat",
    price: { amount: 280, currency: "INR", compareAt: 320 },
    images: [{ url: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400&h=400&fit=crop&auto=format", alt: "Chicken Breast", isPrimary: true }],
    attributes: { weight: "1kg", status: "Chilled" },
    tags: ["meats", "chicken", "fresh", "protein"],
    inventory: { quantity: 150, reserved: 2, warehouse: "HYD-WH-02" },
    ratings: { average: 4.6, count: 140 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:milk-1l",
    sku: "GROC-DAI-MLK-001",
    name: "Fresh Whole Milk (1L)",
    slug: "fresh-whole-milk-1l",
    description: "Pasteurized fresh whole milk with high cream content. Direct from local dairy farms.",
    shortDescription: "Fresh pasteurized whole milk, 1L",
    categoryId: "category:breakfast-dairy",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Amul",
    price: { amount: 66, currency: "INR", compareAt: 70 },
    images: [{ url: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop&auto=format", alt: "Milk", isPrimary: true }],
    attributes: { volume: "1L", type: "Whole Milk", fatContent: "4.5%" },
    tags: ["dairy", "milk", "breakfast", "fresh"],
    inventory: { quantity: 600, reserved: 10, warehouse: "HYD-WH-02" },
    ratings: { average: 4.8, count: 540 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:eggs-12pcs",
    sku: "GROC-DAI-EGG-001",
    name: "Organic White Eggs (12pcs)",
    slug: "organic-white-eggs-12pcs",
    description: "Farm-fresh organic white eggs. Packed with protein and essential nutrients.",
    shortDescription: "Farm-fresh organic white eggs",
    categoryId: "category:breakfast-dairy",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Eggo",
    price: { amount: 90, currency: "INR", compareAt: 110 },
    images: [{ url: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=400&h=400&fit=crop&auto=format", alt: "Eggs", isPrimary: true }],
    attributes: { count: "12 pcs", type: "Organic" },
    tags: ["dairy", "eggs", "breakfast", "protein"],
    inventory: { quantity: 300, reserved: 5, warehouse: "HYD-WH-02" },
    ratings: { average: 4.7, count: 320 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:frenchfries-1kg",
    sku: "GROC-FRO-FRY-001",
    name: "Frozen French Fries (1kg)",
    slug: "frozen-french-fries-1kg",
    description: "Crispy frozen French fries. Ready to deep fry or air fry.",
    shortDescription: "Crispy frozen French fries, 1kg pack",
    categoryId: "category:frozen-foods",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "McCain",
    price: { amount: 180, currency: "INR", compareAt: 220 },
    images: [{ url: "https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400&h=400&fit=crop&auto=format", alt: "French Fries", isPrimary: true }],
    attributes: { weight: "1kg", storage: "Keep Frozen" },
    tags: ["frozen", "fries", "potato", "snacks"],
    inventory: { quantity: 200, reserved: 4, warehouse: "HYD-WH-02" },
    ratings: { average: 4.5, count: 180 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:cookies-200g",
    sku: "GROC-SNK-COK-001",
    name: "Chocolate Chip Cookies (200g)",
    slug: "chocolate-chip-cookies-200g",
    description: "Freshly baked cookies loaded with rich chocolate chips. Perfect snack with tea or milk.",
    shortDescription: "Rich chocolate chip cookies",
    categoryId: "category:biscuits-snacks",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "GoodDay",
    price: { amount: 45, currency: "INR", compareAt: 50 },
    images: [{ url: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&h=400&fit=crop&auto=format", alt: "Cookies", isPrimary: true }],
    attributes: { weight: "200g", flavor: "Chocolate" },
    tags: ["snacks", "biscuits", "cookies", "chocolate"],
    inventory: { quantity: 500, reserved: 8, warehouse: "HYD-WH-02" },
    ratings: { average: 4.6, count: 280 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "product:rice-5kg",
    sku: "GROC-STA-RIC-001",
    name: "Organic Basmati Rice (5kg)",
    slug: "organic-basmati-rice-5kg",
    description: "Premium extra-long grain aromatic organic Basmati rice. Aged to perfection.",
    shortDescription: "Aromatic extra-long grain Basmati rice",
    categoryId: "category:grocery-staples",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Daawat",
    price: { amount: 650, currency: "INR", compareAt: 750 },
    images: [{ url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop&auto=format", alt: "Basmati Rice", isPrimary: true }],
    attributes: { weight: "5kg", type: "Basmati Rice", grain: "Extra Long" },
    tags: ["staples", "rice", "basmati", "organic"],
    inventory: { quantity: 150, reserved: 2, warehouse: "HYD-WH-02" },
    ratings: { average: 4.7, count: 350 },
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

const CATEGORIES = [
  { id: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b", name: "Electronics", slug: "electronics", icon: "desktop", parentId: null },
  { id: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c", name: "Smartphones", slug: "smartphones", icon: "device-mobile", parentId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b" },
  { id: "category:0192d4e2-4c8d-7a2e-9f1b-3d5c7e8a0b4f", name: "Laptops", slug: "laptops", icon: "laptop", parentId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b" },
  { id: "category:0192d4e2-5d9e-7b3f-8a2c-4e6d1f9b0c5a", name: "Audio", slug: "audio", icon: "headphones", parentId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b" },
  { id: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a", name: "Fashion", slug: "fashion", icon: "t-shirt", parentId: null },
  { id: "category:0192d4e3-8c2d-7e5f-9b3a-0d4c6e7f1a2b", name: "Footwear", slug: "footwear", icon: "sneaker", parentId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a" },
  { id: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f", name: "Home & Kitchen", slug: "home-kitchen", icon: "house", parentId: null },
  { id: "category:0192d4e4-2b3c-7d4e-9f5a-6b7c8d9e0f1a", name: "Appliances", slug: "appliances", icon: "plug", parentId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f" },
  { id: "category:0192d4e5-5e6f-7a7b-8c8d-9e0f1a2b3c4d", name: "Sports & Outdoors", slug: "sports-outdoors", icon: "basketball", parentId: null },
  { id: "category:0192d4e5-6f7a-7b8c-9d9e-0f1a2b3c4d5e", name: "Fitness", slug: "fitness", icon: "barbell", parentId: "category:0192d4e5-5e6f-7a7b-8c8d-9e0f1a2b3c4d" },
  { id: "category:grocery", name: "Grocery", slug: "grocery", icon: "carrot", parentId: null },
  { id: "category:vegetables-fruit", name: "Vegetables & Fruit", slug: "vegetables-fruit", icon: "carrot", parentId: "category:grocery" },
  { id: "category:beverages", name: "Beverages", slug: "beverages", icon: "brandy", parentId: "category:grocery" },
  { id: "category:meats-seafood", name: "Meats & Seafood", slug: "meats-seafood", icon: "brandy", parentId: "category:grocery" },
  { id: "category:breakfast-dairy", name: "Breakfast & Dairy", slug: "breakfast-dairy", icon: "brandy", parentId: "category:grocery" },
  { id: "category:frozen-foods", name: "Frozen Foods", slug: "frozen-foods", icon: "brandy", parentId: "category:grocery" },
  { id: "category:biscuits-snacks", name: "Biscuits & Snacks", slug: "biscuits-snacks", icon: "brandy", parentId: "category:grocery" },
  { id: "category:grocery-staples", name: "Grocery & Staples", slug: "grocery-staples", icon: "brandy", parentId: "category:grocery" },
];

const COUPONS = [
  {
    code: "VALKEY10",
    type: "percentage",
    value: 10,
    minOrderAmount: 5000,
    maxDiscount: 10000,
    validFrom: "2025-01-01T00:00:00Z",
    validUntil: "2026-12-31T23:59:59Z",
    usageLimit: 1000,
    usedCount: 342,
    applicableCategories: [],
    active: true,
  },
  {
    code: "FLAT500",
    type: "fixed",
    value: 500,
    minOrderAmount: 3000,
    maxDiscount: 500,
    validFrom: "2025-01-01T00:00:00Z",
    validUntil: "2026-12-31T23:59:59Z",
    usageLimit: 500,
    usedCount: 123,
    applicableCategories: [],
    active: true,
  },
  {
    code: "BREETH20",
    type: "percentage",
    value: 20,
    minOrderAmount: 10000,
    maxDiscount: 5000,
    validFrom: "2025-01-01T00:00:00Z",
    validUntil: "2026-12-31T23:59:59Z",
    usageLimit: 200,
    usedCount: 45,
    applicableCategories: [],
    active: true,
  },
];

async function seed() {
  console.log("[Seed] Connecting to Valkey...");
  await valkey.connect();

  console.log("[Seed] Seeding categories...");
  for (const cat of CATEGORIES) {
    await valkey.call("JSON.SET", cat.id, "$", JSON.stringify(cat));
  }

  console.log("[Seed] Seeding products...");
  for (const p of PRODUCTS) {
    await valkey.call("JSON.SET", p.id, "$", JSON.stringify(p));

    // Category index
    if (p.categoryId) {
      await valkey.zadd(`category_products:${p.categoryId}`, Date.now(), p.id);
    }

    // Price index
    if (p.price?.amount) {
      await valkey.zadd("price_index", p.price.amount, p.id);
    }

    // Brand index
    if (p.brand) {
      await valkey.sadd(`brand_products:${p.brand.toLowerCase()}`, p.id);
    }

    // Autocomplete suggestions
    try {
      await valkey.call("FT.SUGADD", "autocomplete", p.name, 100);
    } catch (_) {}

    // Seed some trending scores
    await valkey.zincrby("trending:global:24h", Math.floor(Math.random() * 100), p.id);
    await valkey.zincrby("trending:global:1h", Math.floor(Math.random() * 20), p.id);
  }
  await valkey.expire("trending:global:1h", 3600);

  console.log("[Seed] Seeding coupons...");
  for (const c of COUPONS) {
    await valkey.call("JSON.SET", `coupon:${c.code}`, "$", JSON.stringify(c));
  }

  const bcrypt = require("bcryptjs");

  // Demo user (keep existing)
  const demoUserId = "user:demo-0192d4e0-7b3a-7f5c-9e1a-4b8c2d6f0a1e";
  const demoHash = await bcrypt.hash("demo1234", 12);
  const demoUser = {
    id: demoUserId,
    email: "demo@valkey.io",
    passwordHash: demoHash,
    firstName: "Priya",
    lastName: "Sharma",
    role: "customer",
    createdAt: new Date().toISOString(),
  };
  await valkey.call("JSON.SET", demoUserId, "$", JSON.stringify(demoUser));
  await valkey.set("email:demo@valkey.io", demoUserId);

  // Demo cart
  const cartItem = { name: "Sony WF-1000XM5 Earbuds", price: 24999, image: "/assets/images/thumbs/product-img5.png", quantity: 1 };
  await valkey.hset(`cart:${demoUserId}`, "product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d", JSON.stringify(cartItem));
  await valkey.expire(`cart:${demoUserId}`, 604800);

  // Admin user
  const adminUserId = "user:admin-0192d5b0-1111-7a1b-8c1d-admin00000001";
  const adminHash = await bcrypt.hash("admin1234", 12);
  const adminUser = {
    id: adminUserId,
    email: "admin@valkey.io",
    passwordHash: adminHash,
    firstName: "Admin",
    lastName: "User",
    role: "admin",
    createdAt: new Date().toISOString(),
  };
  await valkey.call("JSON.SET", adminUserId, "$", JSON.stringify(adminUser));
  await valkey.set("email:admin@valkey.io", adminUserId);

  // Manager user
  const managerUserId = "user:manager-0192d5b0-2222-7b2c-9d2e-manager000001";
  const managerHash = await bcrypt.hash("manager1234", 12);
  const managerUser = {
    id: managerUserId,
    email: "manager@valkey.io",
    passwordHash: managerHash,
    firstName: "Manager",
    lastName: "User",
    role: "manager",
    createdAt: new Date().toISOString(),
  };
  await valkey.call("JSON.SET", managerUserId, "$", JSON.stringify(managerUser));
  await valkey.set("email:manager@valkey.io", managerUserId);

  // Regular demo users
  const user1Id = "user:arjun-0192d5b0-3333-7c3d-0e3f-user000000001";
  const user1Hash = await bcrypt.hash("user1234", 12);
  const user1 = {
    id: user1Id,
    email: "user1@demo.com",
    passwordHash: user1Hash,
    firstName: "Arjun",
    lastName: "Sharma",
    role: "customer",
    createdAt: new Date().toISOString(),
  };
  await valkey.call("JSON.SET", user1Id, "$", JSON.stringify(user1));
  await valkey.set("email:user1@demo.com", user1Id);

  const user2Id = "user:priya-0192d5b0-4444-7d4e-1f4a-user000000002";
  const user2Hash = await bcrypt.hash("user1234", 12);
  const user2 = {
    id: user2Id,
    email: "user2@demo.com",
    passwordHash: user2Hash,
    firstName: "Priya",
    lastName: "Patel",
    role: "customer",
    createdAt: new Date().toISOString(),
  };
  await valkey.call("JSON.SET", user2Id, "$", JSON.stringify(user2));
  await valkey.set("email:user2@demo.com", user2Id);

  // Seed wishlists for demo users
  console.log("[Seed] Seeding wishlists...");

  // demo@valkey.io wishlist
  const demoWishlistItems = [
    { productId: "product:0192d5a1-1111-7a1b-8c1d-1e2f3a4b5c6d", name: "Apple iPhone 15 Pro", price: 134999, image: "/assets/images/thumbs/product-img1.png" },
    { productId: "product:0192d5a1-2222-7b2c-9d2e-2f3a4b5c6d7e", name: "MacBook Air M3 13-inch", price: 114999, image: "/assets/images/thumbs/product-img1.png" },
    { productId: "product:0192d5a1-4444-7d4e-1f4a-4b5c6d7e8f9a", name: "Bose QuietComfort 45", price: 29990, image: "/assets/images/thumbs/product-img1.png" },
  ];
  for (const item of demoWishlistItems) {
    await valkey.hset(`wishlist:${demoUserId}`, item.productId, JSON.stringify({ ...item, addedAt: Date.now() }));
  }

  // user1@demo.com wishlist
  const user1WishlistItems = [
    { productId: "product:0192d5a1-3333-7c3d-0e3f-3a4b5c6d7e8f", name: "OnePlus 12 5G", price: 64999, image: "/assets/images/thumbs/product-img1.png" },
    { productId: "product:0192d5a1-5555-7e5f-2a5b-5c6d7e8f9a0b", name: "Apple Watch Series 9 GPS", price: 41900, image: "/assets/images/thumbs/product-img1.png" },
  ];
  for (const item of user1WishlistItems) {
    await valkey.hset(`wishlist:${user1Id}`, item.productId, JSON.stringify({ ...item, addedAt: Date.now() }));
  }

  // user2@demo.com wishlist
  const user2WishlistItems = [
    { productId: "product:0192d5a1-7777-7a7b-4c7d-7e8f9a0b1c2d", name: "Levi's 501 Original Jeans", price: 3999, image: "/assets/images/thumbs/product-img1.png" },
    { productId: "product:0192d5a1-9999-7c9d-6e9f-9a0b1c2d3e4f", name: "JBL Charge 5 Bluetooth Speaker", price: 14999, image: "/assets/images/thumbs/product-img1.png" },
    { productId: "product:0192d5a1-bbbb-7ebf-8fbc-bc1d2e3f4a5b", name: "Fitbit Charge 6 Fitness Tracker", price: 14999, image: "/assets/images/thumbs/product-img1.png" },
  ];
  for (const item of user2WishlistItems) {
    await valkey.hset(`wishlist:${user2Id}`, item.productId, JSON.stringify({ ...item, addedAt: Date.now() }));
  }

  // Seed comparison data for guest demo
  console.log("[Seed] Seeding comparison data...");
  await valkey.sadd(
    "compare:guest:demo",
    "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f",
    "product:0192d5a1-1111-7a1b-8c1d-1e2f3a4b5c6d"
  );

  console.log("\n[Seed] Done!");
  console.log("[Seed] Products seeded: " + PRODUCTS.length);
  console.log("[Seed] Demo login: demo@valkey.io / demo1234");
  console.log("[Seed] Admin login: admin@valkey.io / admin1234");
  console.log("[Seed] Manager login: manager@valkey.io / manager1234");
  console.log("[Seed] User1 login: user1@demo.com / user1234");
  console.log("[Seed] User2 login: user2@demo.com / user1234");
  console.log("[Seed] Coupons: VALKEY10, FLAT500, BREETH20");
  process.exit(0);
}

seed().catch((e) => {
  console.error("[Seed] Error:", e.message);
  process.exit(1);
});
