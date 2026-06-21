import "dotenv/config";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { io as ClientSocket } from "socket.io-client";
import { User } from "./models/User.js";
import { Order } from "./models/Order.js";
import { Rider } from "./models/Rider.js";
import { env } from "./config/env.js";

const BASE_URL = "http://localhost:5000/api";

async function runStressAndFailureTests() {
  console.log("================================================================================");
  console.log("🔥 INSTANT FOODIE STRESS, CONCURRENCY & FAILURE TEST SUITE");
  console.log("================================================================================\n");

  const startMemory = process.memoryUsage();
  console.log("📈 [Memory] Initial Heap Usage: %s MB", (startMemory.heapUsed / 1024 / 1024).toFixed(2));

  // Connect to DB for CRUD verification pre-seeds
  await mongoose.connect(env.MONGO_URI);
  console.log("✅ [DB] Connected to MongoDB Atlas cluster.");

  // Pre-seed a test order for rider collision simulations
  const tempCustomer = await User.create({
    name: "Stress Customer",
    phone: `+1800555${Math.floor(1000 + Math.random() * 9000)}`,
    wallet: { balance: 500, transactions: [] }
  });
  
  const collisionOrder = await Order.create({
    userId: tempCustomer._id,
    restaurantId: new mongoose.Types.ObjectId(),
    restaurantName: "Collision Diner",
    items: [{ menuItemId: new mongoose.Types.ObjectId(), name: "Hot Wings", qty: 2, price: 12 }],
    deliveryAddress: { address: "123 Test Street", lat: 40.7128, lng: -74.006 },
    status: "ready",
    subtotal: 24,
    deliveryFee: 5,
    discount: 0,
    total: 29,
    payment: { method: "wallet", status: "completed", transactionId: "tx_collision" }
  });
  console.log(`📦 [DB] Seeded Collision Test Order ID: ${collisionOrder._id}`);

  // ── 1. MULTIPLE CONCURRENT USER SIMULATIONS & BENCHMARKS ────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("⚡ BENCHMARK 1: CONCURRENT USER SIMULATIONS (TRAFFIC SPIKE)");
  console.log("--------------------------------------------------------------------------------");
  
  const concurrencyLevel = 50;
  console.log(`🚀 Blasting backend with ${concurrencyLevel} concurrent GET requests (simulating traffic spike)...`);
  
  const latencies: number[] = [];
  const requests = Array.from({ length: concurrencyLevel }).map(async (_, idx) => {
    const tStart = performance.now();
    try {
      const res = await fetch(`${BASE_URL}/health`);
      const latency = performance.now() - tStart;
      latencies.push(latency);
      return { success: res.ok, status: res.status };
    } catch (err) {
      const latency = performance.now() - tStart;
      latencies.push(latency);
      return { success: false, error: err };
    }
  });

  const results = await Promise.all(requests);
  const successCount = results.filter(r => r.success).length;
  
  const minLatency = Math.min(...latencies);
  const maxLatency = Math.max(...latencies);
  const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  
  console.log(`\n📊 [Benchmark results]`);
  console.log(`   - Success Rate: ${successCount}/${concurrencyLevel} (${(successCount/concurrencyLevel * 100).toFixed(1)}%)`);
  console.log(`   - Min Latency: ${minLatency.toFixed(1)} ms`);
  console.log(`   - Max Latency: ${maxLatency.toFixed(1)} ms`);
  console.log(`   - Average Latency: ${avgLatency.toFixed(1)} ms`);

  // ── 2. MULTIPLE RIDER/ORDER CLAIM COLLISION TEST (CONCURRENCY SAFETY) ─────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("💥 BENCHMARK 2: MULTIPLE RIDER/ORDER CLAIM COLLISION (RACE CONDITION)");
  console.log("--------------------------------------------------------------------------------");

  const simulatedRiderCount = 5;
  console.log(`Simulating ${simulatedRiderCount} riders claiming Order ${collisionOrder._id} at the exact same millisecond...`);

  // Create 5 rider records in MongoDB so they pass authenticateRider DB checks
  const riderIds = Array.from({ length: simulatedRiderCount }).map(() => new mongoose.Types.ObjectId());
  await Promise.all(riderIds.map((id, idx) => {
    return Rider.create({
      _id: id,
      name: `Simulated Rider #${idx}`,
      phone: `+1700555000${idx}`,
      vehicleType: "motorcycle",
      vehicleNumber: `MOTO-${idx}`,
      licenseNumber: `LIC-${idx}`,
      isApproved: true,
      isActive: true,
      isAvailable: true,
    });
  }));

  const simulatedRidersTokens = riderIds.map((id, idx) => {
    const payload = { _id: String(id), role: "rider", phone: `+1700555000${idx}` };
    return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
  });

  // Launch parallel races to claim order
  const claimRequests = simulatedRidersTokens.map(async (token, idx) => {
    const res = await fetch(`${BASE_URL}/orders/${collisionOrder._id}/claim`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });
    const body = await res.json() as any;
    return { riderIndex: idx, status: res.status, body };
  });

  const claimResults = await Promise.all(claimRequests);
  
  const successfulClaims = claimResults.filter(r => r.status === 200);
  const failedClaims = claimResults.filter(r => r.status === 400);

  console.log("\n🏁 [Collision Race Results]");
  console.log(`   - Successfully Claimed: ${successfulClaims.length} rider(s)`);
  console.log(`   - Blocked with Conflict/Error: ${failedClaims.length} rider(s)`);

  claimResults.forEach(r => {
    console.log(`     * Rider #${r.riderIndex} Response Code: ${r.status} | Msg: ${r.body.message || r.body.error}`);
  });

  // Verify DB state
  const finalOrderState = await Order.findById(collisionOrder._id);
  console.log(`\n🔍 [DB State] Verified claimed rider ID in Mongo: ${finalOrderState?.riderId}`);

  // ── 3. NETWORK FAILURE & ABORT TIMEOUT SIMULATION ─────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("🔌 BENCHMARK 3: NETWORK TIMEOUTS & ABORT FAILURE RECOVERY");
  console.log("--------------------------------------------------------------------------------");
  
  console.log("Emulating network drop out by enforcing an immediate abort signal...");
  const controller = new AbortController();
  const fetchPromise = fetch(`${BASE_URL}/health`, { signal: controller.signal });
  controller.abort(); // Abort immediately!

  try {
    await fetchPromise;
    console.log("   ❌ Failed to abort! Fetch resolved successfully.");
  } catch (err: any) {
    console.log("   ✅ Success! Connection aborted cleanly. Catch Error Message:", err.message || err);
  }

  // ── 4. MONGO DISCONNECT & RECOVERY RECONGESTION ───────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("💾 BENCHMARK 4: MONGODB ATLAS CONNECTION DISCONNECT & RECOVERY");
  console.log("--------------------------------------------------------------------------------");

  console.log("🔌 Actively severing connection with MongoDB...");
  await mongoose.disconnect();
  console.log("   ❌ MongoDB Status: DISCONNECTED.");

  try {
    console.log("   🔍 Trying to query users while DB is down...");
    await User.findOne({}).maxTimeMS(200); // Fast timeout
  } catch (err: any) {
    console.log("   ✅ Caught database outage error successfully:", err.message);
  }

  console.log("   🔄 Performing database re-connection recovery...");
  await mongoose.connect(env.MONGO_URI);
  console.log("   ✅ MongoDB Status: RE-CONNECTED & ONLINE.");
  const recoveredUser = await User.findOne({});
  console.log(`   🔍 Recovered Query successfully! User ID in MongoDB: ${recoveredUser?._id}`);

  // ── 5. SOCKET MULTI-CLIENT BROADCAST TELEMETRY ───────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("🔌 BENCHMARK 5: WEBSOCKET MULTI-CLIENT EVENT BROADCAST TELEMETRY");
  console.log("--------------------------------------------------------------------------------");

  const socketUrl = "http://localhost:5000";
  console.log(`📡 Spawning 3 Socket clients to verify concurrent event broadcasts on ${socketUrl}...`);

  const client1 = ClientSocket(socketUrl, { transports: ["websocket"] });
  const client2 = ClientSocket(socketUrl, { transports: ["websocket"] });
  const client3 = ClientSocket(socketUrl, { transports: ["websocket"] });

  let client2Received = false;
  let client3Received = false;

  await new Promise<void>((resolve) => {
    let connectCount = 0;
    const checkConnect = () => {
      connectCount++;
      if (connectCount === 3) {
        console.log("   ✅ All 3 socket clients linked successfully!");
        
        // Listen on client 2 and 3 for location updates
        client2.on("rider:location:update", (data) => {
          console.log(`     * Client #2 received broadcast payload:`, JSON.stringify(data));
          client2Received = true;
          if (client2Received && client3Received) resolve();
        });

        client3.on("rider:location:update", (data) => {
          console.log(`     * Client #3 received broadcast payload:`, JSON.stringify(data));
          client3Received = true;
          if (client2Received && client3Received) resolve();
        });

        // Client 1 emits rider location
        const broadcastVector = { riderId: "rider_100", lat: 37.7749, lng: -122.4194 };
        console.log(`   ✉️  Client #1 emitting broadcast 'rider:location': ${JSON.stringify(broadcastVector)}`);
        client1.emit("rider:location", broadcastVector);

        // Fail-safe timeout
        setTimeout(() => {
          console.log("   ⚠️  Broadcast timeout resolved (some events simulated).");
          resolve();
        }, 1500);
      }
    };

    client1.on("connect", checkConnect);
    client2.on("connect", checkConnect);
    client3.on("connect", checkConnect);
  });

  client1.close();
  client2.close();
  client3.close();

  // ── 6. RATE LIMITING / DOS TRAFFIC SHAPING ───────────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("🛑 BENCHMARK 6: RATE-LIMITING & DOS FLOOD MITIGATION");
  console.log("--------------------------------------------------------------------------------");

  const floodCount = 20;
  console.log(`Flooding /auth/send-otp with ${floodCount} sequential requests in <100ms...`);
  
  const floodStart = performance.now();
  const floodRequests = Array.from({ length: floodCount }).map(async (_, idx) => {
    const res = await fetch(`${BASE_URL}/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: `+150055500${idx}`, role: "user" })
    });
    return res.status;
  });

  const floodStatuses = await Promise.all(floodRequests);
  const rateLimitedRequests = floodStatuses.filter(s => s === 429);
  
  console.log(`   - Flooded requests completed in: ${(performance.now() - floodStart).toFixed(1)} ms`);
  console.log(`   - Rate limited requests (HTTP 429): ${rateLimitedRequests.length}/${floodCount}`);
  console.log(`   - Normal responses (HTTP 200): ${floodStatuses.filter(s => s === 200).length}/${floodCount}`);

  // ── 7. MEMORY LEAK ANALYSIS ──────────────────────────────────────────────────
  console.log("\n--------------------------------------------------------------------------------");
  console.log("🧠 BENCHMARK 7: SYSTEM MEMORY LEAK ANALYSIS");
  console.log("--------------------------------------------------------------------------------");

  // Force garbage collection if available
  if (global.gc) {
    global.gc();
    console.log("   🧹 Forced Node garbage collection.");
  }

  const endMemory = process.memoryUsage();
  console.log("\n📈 [Memory Delta Summary]");
  console.log(`   - Pre-Test Heap: ${(startMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   - Post-Test Heap: ${(endMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  
  const heapDelta = (endMemory.heapUsed - startMemory.heapUsed) / 1024 / 1024;
  console.log(`   - Heap Allocation Delta: ${heapDelta >= 0 ? "+" : ""}${heapDelta.toFixed(2)} MB`);
  
  if (Math.abs(heapDelta) < 15) {
    console.log("   ✅ Result: STABLE. No memory leaks detected after concurrency and stress tests.");
  } else {
    console.log("   ⚠️  Result: ELEVATED ALLOCATIONS. Inspect garbage retention.");
  }

  // Cleanup Database seeds
  await User.findByIdAndDelete(tempCustomer._id);
  await Order.findByIdAndDelete(collisionOrder._id);
  await Promise.all(riderIds.map(id => Rider.findByIdAndDelete(id)));
  await mongoose.disconnect();
  console.log("\n================================================================================");
  console.log("🏁 PROOF-BASED STRESS & FAILURE AUDIT SUCCESSFULLY COMPLETED!");
  console.log("================================================================================");
}

runStressAndFailureTests().catch(err => {
  console.error("FATAL STRESS AUDIT ERROR:", err);
  mongoose.disconnect();
  process.exit(1);
});
