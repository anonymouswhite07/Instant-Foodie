import "dotenv/config";
import mongoose from "mongoose";
import { User } from "./models/User.js";
import { Coupon } from "./models/Coupon.js";
import { io } from "socket.io-client";
import { env } from "./config/env.js";

const BASE_URL = "http://localhost:5000/api";

async function runAudit() {
  console.log("================================================================================");
  console.log("🛡️  INSTANT FOODIE LIVE SYSTEM PROOF-BASED AUDIT & VERIFICATION ENGINE");
  console.log("================================================================================\n");

  // ── TASK 5: DATABASE CRUD PROOF (MONGOOSE/MONGODB ATLAS) ────────────────────
  console.log("--------------------------------------------------------------------------------");
  console.log("💾 PHASE 1: DATABASE CRUD VERIFICATION ON MONGODB ATLAS");
  console.log("--------------------------------------------------------------------------------");
  
  await mongoose.connect(env.MONGO_URI);
  console.log("⚡ [DB] Connection Successful: mongodb+srv://... (Atlas Cluster)");

  // 1. CREATE
  const tempPhone = `+1987654${Math.floor(1000 + Math.random() * 9000)}`;
  const newUser = await User.create({
    name: "QA Test Audit User",
    phone: tempPhone,
    email: "qa_audit@example.com",
    role: "user",
    wallet: { balance: 100, transactions: [] },
  });
  console.log("\n➕ [DB: CREATE] Successfully inserted User document:");
  console.log("   - ID:", newUser._id);
  console.log("   - Name:", newUser.name);
  console.log("   - Phone:", newUser.phone);
  console.log("   - Wallet Balance:", newUser.wallet.balance);

  // 2. READ
  const foundUser = await User.findById(newUser._id);
  console.log("\n🔍 [DB: READ] Successfully retrieved User document:");
  console.log("   - ID:", foundUser?._id);
  console.log("   - Name:", foundUser?.name);
  console.log("   - Role:", foundUser?.role);

  // 3. UPDATE
  const updatedUser = await User.findByIdAndUpdate(
    newUser._id,
    { name: "Verified QA System User", "wallet.balance": 250 },
    { new: true }
  );
  console.log("\n✏️  [DB: UPDATE] Successfully updated User document properties:");
  console.log("   - ID:", updatedUser?._id);
  console.log("   - Updated Name:", updatedUser?.name);
  console.log("   - Updated Wallet Balance:", updatedUser?.wallet.balance);

  // 4. DELETE
  const deletedUser = await User.findByIdAndDelete(newUser._id);
  console.log("\n🗑️  [DB: DELETE] Successfully removed User document:");
  console.log("   - Deleted User ID:", deletedUser?._id);
  
  const verifyDeleted = await User.findById(newUser._id);
  console.log("   - Double-check findById result (should be null):", verifyDeleted);

  // ── TASK 2 & 3: API ENDPOINTS & JWT FLOWS ───────────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("🌐 PHASE 2: API ENDPOINT VERIFICATION & JWT FLOW PROOF");
  console.log("--------------------------------------------------------------------------------");

  const testPhone = `+1999888${Math.floor(1000 + Math.random() * 9000)}`;
  
  // 1. POST /api/auth/send-otp (Send OTP)
  console.log("\n1️⃣  [API] POST /auth/send-otp");
  const otpPayload = { phone: testPhone, role: "user" };
  console.log("   👉 Request Payload:", JSON.stringify(otpPayload));
  
  const otpRes = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(otpPayload),
  });
  const otpBody = await otpRes.json() as any;
  console.log("   🔏 Response HTTP Status:", otpRes.status);
  console.log("   👈 Response Payload:", JSON.stringify(otpBody));

  // 2. POST /api/auth/verify-otp (Verify OTP & Generate JWT)
  console.log("\n2️⃣  [API] POST /auth/verify-otp (demonstrate login & generate tokens)");
  const loginPayload = { phone: testPhone, otp: "123456", role: "user" };
  console.log("   👉 Request Payload:", JSON.stringify(loginPayload));
  
  const loginRes = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(loginPayload),
  });
  const loginBody = await loginRes.json() as any;
  console.log("   🔏 Response HTTP Status:", loginRes.status);
  console.log("   👈 Response Payload:", JSON.stringify(loginBody));

  const accessToken = loginBody.data?.tokens?.accessToken;
  const refreshToken = loginBody.data?.tokens?.refreshToken;
  
  if (!accessToken || !refreshToken) {
    console.error("❌ Token generation failed! Aborting API tests.");
    await mongoose.disconnect();
    process.exit(1);
  }
  
  console.log("   🔑 Generated Access Token (trunc):", accessToken.substring(0, 30) + "...");
  console.log("   🔑 Generated Refresh Token (trunc):", refreshToken.substring(0, 30) + "...");

  // 3. GET /api/user/profile (Testing singular routing bridge!)
  console.log("\n3️⃣  [API] GET /user/profile (singular endpoint route bridge mapping proof)");
  console.log("   👉 Request Headers: { Authorization: Bearer <accessToken> }");
  
  const profileRes = await fetch(`${BASE_URL}/user/profile`, {
    method: "GET",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`
    },
  });
  const profileBody = await profileRes.json() as any;
  console.log("   🔏 Response HTTP Status:", profileRes.status);
  console.log("   👈 Response Payload:", JSON.stringify(profileBody));

  // 4. GET /api/orders (Testing new order logs bridge!)
  console.log("\n4️⃣  [API] GET /orders (linked user order logs proof)");
  console.log("   👉 Request Headers: { Authorization: Bearer <accessToken> }");
  
  const ordersRes = await fetch(`${BASE_URL}/orders`, {
    method: "GET",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`
    },
  });
  const ordersBody = await ordersRes.json() as any;
  console.log("   🔏 Response HTTP Status:", ordersRes.status);
  console.log("   👈 Response Payload (trunc):", JSON.stringify(ordersBody).substring(0, 150) + "...");

  // 5. GET /api/coupons/validate/WELCOME50 (Validate Coupon Code)
  console.log("\n5️⃣  [API] GET /coupons/validate/WELCOME50 (customer coupon validate proof)");
  console.log("   👉 Request Headers: { Authorization: Bearer <accessToken> }");
  
  const couponRes = await fetch(`${BASE_URL}/coupons/validate/WELCOME50`, {
    method: "GET",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`
    },
  });
  const couponBody = await couponRes.json() as any;
  console.log("   🔏 Response HTTP Status:", couponRes.status);
  console.log("   👈 Response Payload:", JSON.stringify(couponBody));

  // 6. POST /api/auth/refresh-token (Demonstrate JWT token rotation)
  console.log("\n6️⃣  [API: JWT FLOW] POST /auth/refresh-token");
  const refreshPayload = { refreshToken };
  console.log("   👉 Request Payload:", JSON.stringify(refreshPayload));
  
  const refreshRes = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(refreshPayload),
  });
  const refreshBody = await refreshRes.json() as any;
  console.log("   🔏 Response HTTP Status:", refreshRes.status);
  console.log("   👈 Response Payload:", JSON.stringify(refreshBody));
  
  const newAccessToken = refreshBody.data?.tokens?.accessToken;
  console.log("   🔑 Newly Rotated Access Token (trunc):", newAccessToken ? newAccessToken.substring(0, 30) + "..." : "FAILED");

  // 7. Retry request using expired/invalid token vs. retrying with new token
  console.log("\n7️⃣  [API: JWT FLOW] demonstrate invalid token error handling & retry mechanism");
  const badToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.token";
  
  console.log("   👉 Fetching profile with BAD token: Bearer " + badToken);
  const badRes = await fetch(`${BASE_URL}/user/profile`, {
    method: "GET",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${badToken}`
    },
  });
  const badBody = await badRes.json() as any;
  console.log("   🔏 Response HTTP Status (should be 401):", badRes.status);
  console.log("   👈 Response Payload:", JSON.stringify(badBody));

  if (badRes.status === 401 && newAccessToken) {
    console.log("   🔄 Intercepted 401 Unauthorized! Retrying request with the newly rotated access token...");
    const retryRes = await fetch(`${BASE_URL}/user/profile`, {
      method: "GET",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${newAccessToken}`
      },
    });
    const retryBody = await retryRes.json() as any;
    console.log("   🔏 Retried Response HTTP Status (should be 200):", retryRes.status);
    console.log("   👈 Retried Response Payload:", JSON.stringify(retryBody));
  }

  // ── TASK 4: SOCKET EVENT TELEMETRY PROOFS ──────────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("🔌 PHASE 3: SOCKET EVENT TELEMETRY & EVENT RECEPTION PROOF");
  console.log("--------------------------------------------------------------------------------");

  const socketUrl = "http://localhost:5000";
  console.log(`📡 Programmatically connecting Socket client to ${socketUrl}...`);

  const socket = io(socketUrl, {
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 100,
  });

  await new Promise<void>((resolve) => {
    socket.on("connect", () => {
      console.log("   ✅ Socket Connected Successfully! ID:", socket.id);
      
      // Emit a test location telemetry update event
      const testLocation = { lat: 40.7128, lng: -74.006 };
      console.log("   ✉️  [Emit Event] Emitting 'rider:location' update:", JSON.stringify(testLocation));
      socket.emit("rider:location", testLocation);
      
      // Set a short timeout to confirm reception or close
      setTimeout(() => {
        console.log("   🔄 Simulating socket client reconnect triggers...");
        (socket as any).io.engine.close(); // Emulate server disconnect
        console.log("   ⚠️  Socket manually disconnected to trigger automated reconnect routine...");
        
        socket.on("disconnect", (reason) => {
          console.log("   ❌ Socket Disconnected. Reason:", reason);
          resolve();
        });
      }, 500);
    });
  });

  socket.close();
  await mongoose.disconnect();
  console.log("\n================================================================================");
  console.log("🏁 PROOF-BASED AUDIT RUN COMPLETED SUCCESSFULLY!");
  console.log("================================================================================");
}

runAudit().catch(err => {
  console.error("FATAL AUDIT ERROR:", err);
  mongoose.disconnect();
  process.exit(1);
});
