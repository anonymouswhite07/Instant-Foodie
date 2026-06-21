import type { Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Rider } from "../models/Rider.js";
import { Restaurant } from "../models/Restaurant.js";
import { generateTokens, type AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/api-response.js";
import { env } from "../config/env.js";

// ============================================================
// Auth Controller
// ============================================================

/**
 * Send OTP to phone number (dev mode: always "123456")
 */
export async function sendOtp(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { phone, role = "user" } = req.body;

    // Generate OTP (in dev mode, always use 123456)
    const otp = env.NODE_ENV === "development" ? "123456" : String(Math.floor(100000 + Math.random() * 900000));
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    if (role === "rider") {
      let rider = await Rider.findOne({ phone });
      if (rider) {
        await Rider.findByIdAndUpdate(rider._id, { otp, otpExpiry });
      }
      // If rider doesn't exist, they'll need to register first
    } else {
      // User role
      let user = await User.findOne({ phone });
      if (!user) {
        // Auto-create user on first OTP request
        user = await User.create({
          name: "User",
          phone,
          otp,
          otpExpiry,
        });
      } else {
        await User.findByIdAndUpdate(user._id, { otp, otpExpiry });
      }
    }

    // In production, send OTP via Firebase/Twilio here
    // For now, we just store it and return success

    sendSuccess(res, {
      message: "OTP sent successfully",
      ...(env.NODE_ENV === "development" ? { otp } : {}),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Verify OTP and return JWT tokens
 */
export async function verifyOtp(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { phone, otp, role = "user" } = req.body;

    if (role === "rider") {
      const rider = await Rider.findOne({ phone }).select("+otp +otpExpiry");
      if (!rider) {
        throw ApiError.notFound("Rider not found. Please register first.");
      }

      if (rider.otp !== otp || !rider.otpExpiry || rider.otpExpiry < new Date()) {
        throw ApiError.badRequest("Invalid or expired OTP");
      }

      // Clear OTP
      rider.otp = undefined;
      rider.otpExpiry = undefined;

      const tokens = generateTokens({ _id: String(rider._id), role: "rider", phone: rider.phone });
      rider.refreshToken = tokens.refreshToken;
      await rider.save();

      sendSuccess(res, {
        user: {
          _id: rider._id,
          name: rider.name,
          phone: rider.phone,
          role: "rider",
          isApproved: rider.isApproved,
        },
        tokens,
      });
    } else {
      // User role
      const user = await User.findOne({ phone }).select("+otp +otpExpiry");
      if (!user) {
        throw ApiError.notFound("User not found");
      }

      if (user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
        throw ApiError.badRequest("Invalid or expired OTP");
      }

      // Clear OTP
      user.otp = undefined;
      user.otpExpiry = undefined;

      const tokens = generateTokens({ _id: String(user._id), role: user.role, phone: user.phone });
      user.refreshToken = tokens.refreshToken;
      await user.save();

      sendSuccess(res, {
        user: {
          _id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: user.role,
        },
        tokens,
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Register a new user with profile details
 */
export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, phone, email, role = "user" } = req.body;

    if (role === "rider") {
      const { vehicleType, vehicleNumber, licenseNumber } = req.body;
      const existingRider = await Rider.findOne({ phone });
      if (existingRider) {
        throw ApiError.conflict("Phone number already registered as rider");
      }

      const rider = await Rider.create({
        name,
        phone,
        email,
        vehicleType,
        vehicleNumber,
        licenseNumber,
      });

      // Send OTP for verification
      const otp = env.NODE_ENV === "development" ? "123456" : String(Math.floor(100000 + Math.random() * 900000));
      rider.otp = otp;
      rider.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
      await rider.save();

      sendSuccess(res, {
        message: "Rider registered. Please verify OTP.",
        riderId: rider._id,
        ...(env.NODE_ENV === "development" ? { otp } : {}),
      }, "Rider registered", 201);
    } else {
      const existingUser = await User.findOne({ phone });
      if (existingUser) {
        // Update name if user was auto-created during OTP
        if (existingUser.name === "User") {
          existingUser.name = name;
          if (email) existingUser.email = email;
          await existingUser.save();
          sendSuccess(res, { userId: existingUser._id, message: "Profile updated" });
          return;
        }
        throw ApiError.conflict("Phone number already registered");
      }

      const user = await User.create({ name, phone, email });
      sendSuccess(res, { userId: user._id }, "User registered", 201);
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Restaurant login (email + password)
 */
export async function restaurantLogin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const restaurant = await Restaurant.findOne({ "owner.email": email }).select("+owner.password");
    if (!restaurant) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, restaurant.owner.password);
    if (!isMatch) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    if (!restaurant.isApproved) {
      throw ApiError.forbidden("Restaurant not yet approved by admin");
    }

    const tokens = generateTokens({
      _id: String(restaurant._id),
      role: "restaurant",
      email: restaurant.owner.email,
    });

    restaurant.refreshToken = tokens.refreshToken;
    await restaurant.save();

    sendSuccess(res, {
      restaurant: {
        _id: restaurant._id,
        name: restaurant.name,
        owner: { name: restaurant.owner.name, email: restaurant.owner.email },
        isApproved: restaurant.isApproved,
      },
      tokens,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin login (email + password)
 */
export async function adminLogin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const admin = await User.findOne({ email, role: "admin" }).select("+password");
    if (!admin) {
      throw ApiError.unauthorized("Invalid credentials");
    }

    if (!admin.password) {
      throw ApiError.unauthorized("Password not set. Contact super admin.");
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      throw ApiError.unauthorized("Invalid credentials");
    }

    const tokens = generateTokens({
      _id: String(admin._id),
      role: "admin",
      email: admin.email,
    });

    admin.refreshToken = tokens.refreshToken;
    await admin.save();

    sendSuccess(res, {
      user: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
      tokens,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Refresh access token using refresh token
 */
export async function refreshToken(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { refreshToken: token, role = "user" } = req.body;

    if (!token) {
      throw ApiError.badRequest("Refresh token is required");
    }

    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as {
      _id: string;
      role: string;
    };

    let entity: any;
    if (decoded.role === "restaurant") {
      entity = await Restaurant.findById(decoded._id).select("+refreshToken");
    } else if (decoded.role === "rider") {
      entity = await Rider.findById(decoded._id).select("+refreshToken");
    } else {
      entity = await User.findById(decoded._id).select("+refreshToken");
    }

    if (!entity || entity.refreshToken !== token) {
      throw ApiError.unauthorized("Invalid refresh token");
    }

    const tokens = generateTokens({
      _id: String(entity._id),
      role: decoded.role,
      phone: entity.phone,
      email: entity.email || entity.owner?.email,
    });

    entity.refreshToken = tokens.refreshToken;
    await entity.save();

    sendSuccess(res, { tokens });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(ApiError.unauthorized("Invalid refresh token"));
    } else {
      next(error);
    }
  }
}

/**
 * Register a user via email & password
 */
export async function emailRegister(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    let existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw ApiError.badRequest("Email is already registered");
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    const tokens = generateTokens({ _id: String(user._id), role: "user", email: user.email });
    user.refreshToken = tokens.refreshToken;
    await user.save();

    sendSuccess(res, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: "user",
      },
      tokens,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Login a user via email & password
 */
export async function emailLogin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password || "");
    if (!isMatch) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const tokens = generateTokens({ _id: String(user._id), role: "user", email: user.email });
    user.refreshToken = tokens.refreshToken;
    await user.save();

    sendSuccess(res, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: "user",
      },
      tokens,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Verify Google ID token and log in or register the user
 */
export async function googleLogin(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      throw ApiError.badRequest("Google ID token is required");
    }

    let payload: any;
    if (idToken === "simulated-google-token" && env.NODE_ENV === "development") {
      // Return a simulated payload for local development to bypass Google token validation
      payload = {
        sub: "simulated-google-user-12345",
        email: "simulated-google-user@example.com",
        name: "Simulated Google User",
        picture: "https://lh3.googleusercontent.com/a/default-user",
        aud: env.GOOGLE_CLIENT_ID,
      };
    } else {
      // Verify ID token against Google's tokeninfo API
      const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
      if (!googleRes.ok) {
        throw ApiError.unauthorized("Invalid Google ID token");
      }

      payload = await googleRes.json() as any;
      
      // Validate target audience match (our Client ID)
      const clientIds = [
        env.GOOGLE_CLIENT_ID
      ];
      if (!clientIds.includes(payload.aud)) {
        throw ApiError.unauthorized("OAuth audience mismatch");
      }
    }

    const { sub: googleId, email, name, picture: avatar } = payload;
    if (!email) {
      throw ApiError.badRequest("Google account must have an email address");
    }

    let user = await User.findOne({ 
      $or: [
        { googleId },
        { email: email.toLowerCase() }
      ]
    });

    if (!user) {
      // Auto-register new Google user
      user = await User.create({
        name: name || "Google User",
        email: email.toLowerCase(),
        googleId,
        avatar,
        role: "user",
      });
    } else if (!user.googleId) {
      // Link Google account to existing email user
      user.googleId = googleId;
      if (avatar && !user.avatar) {
        user.avatar = avatar;
      }
      await user.save();
    }

    const tokens = generateTokens({ _id: String(user._id), role: "user", email: user.email });
    user.refreshToken = tokens.refreshToken;
    await user.save();

    sendSuccess(res, {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: "user",
      },
      tokens,
    });
  } catch (error) {
    next(error);
  }
}
