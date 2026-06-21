import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "./config/env.js";
import { User } from "./models/User.js";
import { Restaurant } from "./models/Restaurant.js";
import { MenuItem } from "./models/MenuItem.js";
import { Category } from "./models/Category.js";
import { Rider } from "./models/Rider.js";
import { Coupon } from "./models/Coupon.js";

// ============================================================
// Database Seed Script
// ============================================================

async function seed() {
  console.log("🌱 Seeding database...\n");

  await mongoose.connect(env.MONGO_URI);
  console.log("✅ Connected to MongoDB\n");

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Restaurant.deleteMany({}),
    MenuItem.deleteMany({}),
    Category.deleteMany({}),
    Rider.deleteMany({}),
    Coupon.deleteMany({}),
  ]);
  console.log("🗑️  Cleared existing data\n");

  // ── Admin User ─────────────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await User.create({
    name: "Super Admin",
    phone: "+1000000000",
    email: "admin@instantfoodie.com",
    password: adminPassword,
    role: "admin",
    isActive: true,
  });
  console.log(`👤 Admin created: admin@instantfoodie.com / admin123`);

  // ── Categories ─────────────────────────────────────────
  const categories = await Category.insertMany([
    { name: "Burgers", icon: "🍔", isActive: true },
    { name: "Pizza", icon: "🍕", isActive: true },
    { name: "Sushi", icon: "🍣", isActive: true },
    { name: "Indian", icon: "🍛", isActive: true },
    { name: "Chinese", icon: "🥡", isActive: true },
    { name: "Mexican", icon: "🌮", isActive: true },
    { name: "Desserts", icon: "🍰", isActive: true },
    { name: "Drinks", icon: "🥤", isActive: true },
    { name: "Healthy", icon: "🥗", isActive: true },
    { name: "Breakfast", icon: "🥞", isActive: true },
  ]);
  console.log(`📂 ${categories.length} categories created`);

  // ── Demo User ──────────────────────────────────────────
  const demoUser = await User.create({
    name: "John Doe",
    phone: "+1234567890",
    email: "john@example.com",
    isActive: true,
    addresses: [
      {
        label: "Home",
        address: "123 Main Street, Downtown",
        lat: 40.7128,
        lng: -74.006,
        isDefault: true,
      },
      {
        label: "Office",
        address: "456 Business Ave, Midtown",
        lat: 40.7549,
        lng: -73.984,
        isDefault: false,
      },
    ],
    wallet: { balance: 50, transactions: [] },
    loyaltyPoints: 120,
  });
  console.log(`👤 Demo user created: +1234567890`);

  // ── Restaurants ────────────────────────────────────────
  const restaurantPassword = await bcrypt.hash("restaurant123", 12);

  const burgerJoint = await Restaurant.create({
    name: "Burger Bliss",
    description: "Premium hand-crafted burgers made with 100% Angus beef. Voted #1 burger in town!",
    logo: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600",
    address: "789 Food Court, Downtown",
    lat: 40.7138,
    lng: -74.008,
    city: "New York",
    categories: ["Burgers"],
    cuisines: ["American", "Fast Food"],
    rating: 4.5,
    totalRatings: 234,
    isOpen: true,
    isApproved: true,
    commission: 15,
    openingHours: { open: "10:00", close: "23:00" },
    estimatedDeliveryTime: 25,
    owner: {
      name: "Mike Johnson",
      email: "mike@burgerbliss.com",
      password: restaurantPassword,
    },
  });

  const pizzaPlace = await Restaurant.create({
    name: "Pizza Paradise",
    description: "Authentic Italian pizza baked in wood-fired ovens. Fresh ingredients, classic recipes.",
    logo: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
    address: "321 Pizza Lane, Midtown",
    lat: 40.755,
    lng: -73.985,
    city: "New York",
    categories: ["Pizza"],
    cuisines: ["Italian", "Pizza"],
    rating: 4.7,
    totalRatings: 567,
    isOpen: true,
    isApproved: true,
    commission: 12,
    openingHours: { open: "11:00", close: "00:00" },
    estimatedDeliveryTime: 30,
    owner: {
      name: "Maria Garcia",
      email: "maria@pizzaparadise.com",
      password: restaurantPassword,
    },
  });

  const sushiBar = await Restaurant.create({
    name: "Sakura Sushi",
    description: "Premium Japanese cuisine with the freshest fish flown in daily. Omakase available.",
    logo: "https://images.unsplash.com/photo-1563612116625-3012372fccbc?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600",
    address: "555 Sushi Street, Upper East",
    lat: 40.768,
    lng: -73.965,
    city: "New York",
    categories: ["Sushi"],
    cuisines: ["Japanese", "Asian"],
    rating: 4.8,
    totalRatings: 189,
    isOpen: true,
    isApproved: true,
    commission: 18,
    openingHours: { open: "12:00", close: "22:00" },
    estimatedDeliveryTime: 35,
    owner: {
      name: "Yuki Tanaka",
      email: "yuki@sakurasushi.com",
      password: restaurantPassword,
    },
  });

  const indianPlace = await Restaurant.create({
    name: "Spice Route",
    description: "Authentic North Indian cuisine with rich curries, freshly baked naan, and tandoori specials.",
    logo: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&q=80&w=150",
    banner: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=600",
    address: "222 Curry Corner, East Village",
    lat: 40.726,
    lng: -73.987,
    city: "New York",
    categories: ["Indian"],
    cuisines: ["Indian", "Asian"],
    rating: 4.4,
    totalRatings: 312,
    isOpen: true,
    isApproved: true,
    commission: 15,
    openingHours: { open: "11:00", close: "23:00" },
    estimatedDeliveryTime: 35,
    owner: {
      name: "Raj Patel",
      email: "raj@spiceroute.com",
      password: restaurantPassword,
    },
  });

  console.log(`🏪 4 restaurants created (password: restaurant123)`);

  // ── Menu Items ─────────────────────────────────────────
  const menuItems = await MenuItem.insertMany([
    // Burger Bliss
    {
      restaurantId: burgerJoint._id,
      categoryId: "Burgers",
      name: "Classic Angus Burger",
      description: "1/3 lb Angus beef patty, lettuce, tomato, pickles, special sauce",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400",
      price: 12.99,
      discountPrice: 10.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Extra Cheese", price: 1.5 },
        { name: "Bacon", price: 2.0 },
        { name: "Avocado", price: 2.5 },
      ],
      tags: ["bestseller", "signature"],
    },
    {
      restaurantId: burgerJoint._id,
      categoryId: "Burgers",
      name: "Veggie Supreme Burger",
      description: "Plant-based patty with fresh veggies and vegan mayo",
      image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=400",
      price: 11.99,
      isVeg: true,
      isAvailable: true,
      addOns: [{ name: "Vegan Cheese", price: 1.5 }],
      tags: ["vegan", "healthy"],
    },
    {
      restaurantId: burgerJoint._id,
      categoryId: "Burgers",
      name: "BBQ Bacon Burger",
      description: "Smoky BBQ sauce, crispy bacon, cheddar cheese, onion rings",
      image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=400",
      price: 14.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Double Patty", price: 4.0 },
        { name: "Jalapeños", price: 1.0 },
      ],
      tags: ["spicy", "popular"],
    },
    {
      restaurantId: burgerJoint._id,
      categoryId: "Drinks",
      name: "Craft Milkshake",
      description: "Thick and creamy milkshake. Choose from chocolate, vanilla, or strawberry",
      image: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&q=80&w=400",
      price: 6.99,
      isVeg: true,
      isAvailable: true,
      addOns: [{ name: "Whipped Cream", price: 0.5 }],
      tags: ["drink"],
    },

    // Pizza Paradise
    {
      restaurantId: pizzaPlace._id,
      categoryId: "Pizza",
      name: "Margherita",
      description: "San Marzano tomatoes, fresh mozzarella, basil, extra virgin olive oil",
      image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&q=80&w=400",
      price: 14.99,
      isVeg: true,
      isAvailable: true,
      addOns: [
        { name: "Extra Mozzarella", price: 2.0 },
        { name: "Garlic Oil Drizzle", price: 1.0 },
      ],
      tags: ["classic", "bestseller"],
    },
    {
      restaurantId: pizzaPlace._id,
      categoryId: "Pizza",
      name: "Pepperoni Feast",
      description: "Double pepperoni, mozzarella blend, house-made tomato sauce",
      image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=400",
      price: 16.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Stuffed Crust", price: 3.0 },
        { name: "Extra Pepperoni", price: 2.5 },
      ],
      tags: ["popular"],
    },
    {
      restaurantId: pizzaPlace._id,
      categoryId: "Pizza",
      name: "Quattro Formaggi",
      description: "Mozzarella, gorgonzola, parmesan, fontina cheese blend",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400",
      price: 18.99,
      isVeg: true,
      isAvailable: true,
      addOns: [{ name: "Truffle Oil", price: 3.0 }],
      tags: ["premium"],
    },

    // Sakura Sushi
    {
      restaurantId: sushiBar._id,
      categoryId: "Sushi",
      name: "Dragon Roll",
      description: "Shrimp tempura, avocado, eel sauce, sesame seeds",
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=400",
      price: 16.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Extra Eel Sauce", price: 1.0 },
        { name: "Spicy Mayo", price: 0.75 },
      ],
      tags: ["signature", "popular"],
    },
    {
      restaurantId: sushiBar._id,
      categoryId: "Sushi",
      name: "Salmon Sashimi (8pc)",
      description: "Premium Norwegian salmon, thinly sliced, served with wasabi and ginger",
      image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&q=80&w=400",
      price: 19.99,
      isVeg: false,
      isAvailable: true,
      addOns: [],
      tags: ["premium", "fresh"],
    },
    {
      restaurantId: sushiBar._id,
      categoryId: "Sushi",
      name: "Veggie Roll Platter",
      description: "Avocado roll, cucumber roll, and sweet potato roll combo",
      image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&q=80&w=400",
      price: 13.99,
      isVeg: true,
      isAvailable: true,
      addOns: [{ name: "Edamame", price: 3.0 }],
      tags: ["vegan"],
    },

    // Spice Route
    {
      restaurantId: indianPlace._id,
      categoryId: "Indian",
      name: "Butter Chicken",
      description: "Tender chicken in rich tomato-butter gravy with aromatic spices",
      image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&q=80&w=400",
      price: 15.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Garlic Naan", price: 2.5 },
        { name: "Basmati Rice", price: 3.0 },
      ],
      tags: ["bestseller", "creamy"],
    },
    {
      restaurantId: indianPlace._id,
      categoryId: "Indian",
      name: "Paneer Tikka Masala",
      description: "Cottage cheese cubes in spiced tomato gravy",
      image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400",
      price: 13.99,
      isVeg: true,
      isAvailable: true,
      addOns: [
        { name: "Butter Naan", price: 2.5 },
        { name: "Raita", price: 2.0 },
      ],
      tags: ["popular", "vegetarian"],
    },
    {
      restaurantId: indianPlace._id,
      categoryId: "Indian",
      name: "Biryani Special",
      description: "Fragrant basmati rice layered with spiced chicken and saffron",
      image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&q=80&w=400",
      price: 17.99,
      isVeg: false,
      isAvailable: true,
      addOns: [
        { name: "Mirchi Ka Salan", price: 2.0 },
        { name: "Extra Raita", price: 1.5 },
      ],
      tags: ["signature", "aromatic"],
    },
  ]);
  console.log(`🍽️  ${menuItems.length} menu items created`);

  // ── Riders ─────────────────────────────────────────────
  const riders = await Rider.insertMany([
    {
      name: "Alex Rider",
      phone: "+1111111111",
      email: "alex@rider.com",
      vehicleType: "motorcycle",
      vehicleNumber: "NY-1234",
      licenseNumber: "DL-001",
      isAvailable: true,
      isApproved: true,
      isActive: true,
      currentLocation: { lat: 40.72, lng: -74.0 },
      earnings: { today: 45, week: 320, total: 5600 },
      rating: 4.6,
      totalRatings: 89,
    },
    {
      name: "Sarah Wheels",
      phone: "+2222222222",
      email: "sarah@rider.com",
      vehicleType: "bicycle",
      vehicleNumber: "BIKE-567",
      licenseNumber: "DL-002",
      isAvailable: true,
      isApproved: true,
      isActive: true,
      currentLocation: { lat: 40.75, lng: -73.99 },
      earnings: { today: 30, week: 210, total: 3200 },
      rating: 4.8,
      totalRatings: 56,
    },
    {
      name: "Pending Pete",
      phone: "+3333333333",
      email: "pete@rider.com",
      vehicleType: "scooter",
      vehicleNumber: "SC-890",
      licenseNumber: "DL-003",
      isAvailable: false,
      isApproved: false,
      isActive: true,
      currentLocation: { lat: 40.73, lng: -73.98 },
      earnings: { today: 0, week: 0, total: 0 },
      rating: 0,
    },
  ]);
  console.log(`🏍️  ${riders.length} riders created`);

  // ── Coupons ────────────────────────────────────────────
  const coupons = await Coupon.insertMany([
    {
      code: "WELCOME50",
      discountType: "percent",
      discountValue: 50,
      minOrderValue: 15,
      maxDiscount: 10,
      usageLimit: 1000,
      usedCount: 0,
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      code: "FLAT5",
      discountType: "flat",
      discountValue: 5,
      minOrderValue: 20,
      usageLimit: 500,
      usedCount: 0,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      code: "FREEDEL",
      discountType: "flat",
      discountValue: 40,
      minOrderValue: 25,
      maxDiscount: 40,
      usageLimit: 200,
      usedCount: 0,
      expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  ]);
  console.log(`🎟️  ${coupons.length} coupons created`);

  console.log(`\n✅ Seed complete!\n`);
  console.log("Login credentials:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Admin:      admin@instantfoodie.com / admin123");
  console.log("Restaurant: mike@burgerbliss.com / restaurant123");
  console.log("Restaurant: maria@pizzaparadise.com / restaurant123");
  console.log("Restaurant: yuki@sakurasushi.com / restaurant123");
  console.log("Restaurant: raj@spiceroute.com / restaurant123");
  console.log("User OTP:   +1234567890 → OTP: 123456 (dev mode)");
  console.log("Rider OTP:  +1111111111 → OTP: 123456 (dev mode)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
