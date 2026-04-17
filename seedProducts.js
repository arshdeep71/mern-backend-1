import mongoose from "mongoose";
import dotenv from "dotenv";
import productModel from "./models/productModel.js";
dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const products = [
  { name: "Pro Wireless Headphones", price: 12999, desc: "High-end noise-canceling headphones with 40h battery life and studio-quality sound.", imageUrl: "/images/p1.png" },
  { name: "Sleek Smartwatch V2", price: 8499, desc: "Advanced fitness tracking, heart rate monitor, and seamless smartphone notifications.", imageUrl: "/images/p2.png" },
  { name: "Aluminum Laptop Stand", price: 2499, desc: "Ergonomic brushed aluminum stand for improved posture and better cooling.", imageUrl: "/images/p3.png" },
  { name: "RGB Mechanical Keyboard", price: 5999, desc: "Tactile mechanical switches with customizable RGB lighting and premium build.", imageUrl: "/images/p4.png" },
  { name: "7-in-1 USB-C Hub", price: 3299, desc: "Expand your connectivity with 4K HDMI, USB 3.0, and high-speed data transfer.", imageUrl: "/images/p5.png" },
  { name: "4K Ultra HD Webcam", price: 6799, desc: "Crystal clear video for streaming and professional conferences with privacy shutter.", imageUrl: "/images/p6.png" },
];

// Clear existing products and re-seed
await productModel.deleteMany({});
await productModel.insertMany(products);

console.log("6 Professional E-commerce products seeded!");

await mongoose.disconnect();
