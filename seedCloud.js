import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// Define the Schema EXACTLY as it is in your app
const productSchema = mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  desc: { type: String, required: true },
  imageUrl: { type: String, required: true },
});

const Product = mongoose.model("products", productSchema);

// This automatically safely reads from your .env file so the password is never exposed!
const MONGO_ATLAS_URI = process.env.MONGO_URI;

async function seedCloudDatabase() {
  try {
    console.log("⏳ Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGO_ATLAS_URI);
    console.log("✅ Connected to the Cloud Database!");

    console.log("🗑️ Clearing out old empty products...");
    await Product.deleteMany({});
    
    console.log("🌐 Hunting down 100 HD Professional Products from the internet...");
    
    // Fetch 100 real premium products from an API
    const response = await fetch('https://dummyjson.com/products?limit=100');
    const data = await response.json();
    
    // Adding extra high-quality Pinterest/Unsplash style 4K items manually for that super premium feel!
    const HD_PINTEREST_PRODUCTS = [
      {
        name: "Minimalist Leather Tote - Carbon Edition",
        price: 299,
        desc: "Handcrafted Italian leather tote bag. Perfectly sized for a 15-inch laptop and everyday premium carry.",
        imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1080&auto=format&fit=crop"
      },
      {
        name: "Matte Black Professional Espresso Machine",
        price: 850,
        desc: "Professional grade dual-boiler espresso machine in a stunning matte black architectural finish.",
        imageUrl: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?q=80&w=1080&auto=format&fit=crop"
      },
      {
        name: "Noise-Cancelling Studio Headphones",
        price: 349,
        desc: "Over-ear luxury headphones with adaptive noise cancellation and memory foam leather cups.",
        imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=1080&auto=format&fit=crop"
      },
      {
        name: "Mid-Century Modern Lounge Chair",
        price: 1250,
        desc: "Premium walnut framing matched with breathable Italian leather for ultimate office luxury.",
        imageUrl: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?q=80&w=1080&auto=format&fit=crop"
      },
      {
        name: "Chronograph Aerospace Watch",
        price: 650,
        desc: "Sapphire crystal aerospace-grade titanium watch with an automatic movement mechanism.",
        imageUrl: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?q=80&w=1080&auto=format&fit=crop"
      }
    ];

    const mappedProducts = data.products.map(p => ({
      name: p.title,
      price: Math.max(15, p.price), // ensure prices look realistic
      desc: p.description,
      imageUrl: p.images[0] || p.thumbnail
    }));

    // Combine them to equal exactly 105 stunning items!
    const ultimateCatalog = [...HD_PINTEREST_PRODUCTS, ...mappedProducts];

    console.log(`📦 Injecting ${ultimateCatalog.length} High-Definition products into Atlas...`);
    await Product.insertMany(ultimateCatalog);

    console.log("🎉 SUCCESS! Your entire Vercel website now has 100+ fully visible HD products!");
    process.exit(0);
  } catch (error) {
    console.error("❌ CRITICAL ERROR:", error);
    process.exit(1);
  }
}

seedCloudDatabase();
