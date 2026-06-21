import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { MenuItem, AddOn, Coupon } from "@instant_foodiev1/shared";
import { validateCoupon } from "../services/restaurant.service";
import { Alert } from "react-native";

export type CartItem = {
  key: string; // Composite key: itemId + addOnsHash
  menuItem: MenuItem;
  quantity: number;
  selectedAddOns: AddOn[];
};

type CartContextType = {
  cartItems: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  restaurantLogo: string | null;
  coupon: Coupon | null;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  addToCart: (
    item: MenuItem,
    quantity: number,
    selectedAddOns: AddOn[],
    restaurant: { _id: string; name: string; logo: string }
  ) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  applyPromoCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [restaurantLogo, setRestaurantLogo] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  // Helper to generate a unique composite key for item + add-on selections
  const generateCompositeKey = (item: MenuItem, addOns: AddOn[]) => {
    const addOnsHash = addOns
      .map((a) => a.name)
      .sort()
      .join(",");
    return `${item._id}_[${addOnsHash}]`;
  };

  const clearCart = useCallback(() => {
    setCartItems([]);
    setRestaurantId(null);
    setRestaurantName(null);
    setRestaurantLogo(null);
    setCoupon(null);
  }, []);

  const addToCart = useCallback(
    (
      item: MenuItem,
      quantity: number,
      selectedAddOns: AddOn[],
      restaurant: { _id: string; name: string; logo: string }
    ) => {
      // Prevent ordering from multiple restaurants simultaneously
      if (restaurantId && restaurantId !== restaurant._id) {
        Alert.alert(
          "Replace Cart Items?",
          `Your cart contains dishes from "${restaurantName}". Adding this item will discard your current selections.`,
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Replace",
              style: "destructive",
              onPress: () => {
                // Clear cart and add the new item
                const key = generateCompositeKey(item, selectedAddOns);
                setCartItems([{ key, menuItem: item, quantity, selectedAddOns }]);
                setRestaurantId(restaurant._id);
                setRestaurantName(restaurant.name);
                setRestaurantLogo(restaurant.logo);
                setCoupon(null);
              }
            }
          ]
        );
        return;
      }

      // If cart is empty, set restaurant details
      if (cartItems.length === 0) {
        setRestaurantId(restaurant._id);
        setRestaurantName(restaurant.name);
        setRestaurantLogo(restaurant.logo);
      }

      const key = generateCompositeKey(item, selectedAddOns);
      setCartItems((prevItems) => {
        const existingIndex = prevItems.findIndex((i) => i.key === key);
        
        if (existingIndex !== -1) {
          // Increment quantity
          const updated = [...prevItems];
          const currentQty = updated[existingIndex].quantity;
          const targetQty = currentQty + quantity;
          if (targetQty > 10) {
            Alert.alert("Limit Reached", "You can add a maximum of 10 items of the same dish to the cart.");
            updated[existingIndex].quantity = 10;
          } else {
            updated[existingIndex].quantity = targetQty;
          }
          return updated;
        } else {
          // Add new item row
          if (quantity > 10) {
            Alert.alert("Limit Reached", "You can add a maximum of 10 items of the same dish to the cart.");
            return [...prevItems, { key, menuItem: item, quantity: 10, selectedAddOns }];
          }
          return [...prevItems, { key, menuItem: item, quantity, selectedAddOns }];
        }
      });
    },
    [restaurantId, restaurantName, cartItems.length]
  );

  const removeFromCart = useCallback((key: string) => {
    setCartItems((prevItems) => {
      const filtered = prevItems.filter((i) => i.key !== key);
      
      // If the cart is now empty, reset restaurant metadata
      if (filtered.length === 0) {
        setRestaurantId(null);
        setRestaurantName(null);
        setRestaurantLogo(null);
        setCoupon(null);
      }
      return filtered;
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    if (quantity > 10) {
      Alert.alert("Limit Reached", "You can add a maximum of 10 items of the same dish to the cart.");
      quantity = 10;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  }, [removeFromCart]);

  const applyPromoCoupon = useCallback(async (code: string) => {
    try {
      const validCoupon = await validateCoupon(code);
      setCoupon(validCoupon);
      return true;
    } catch (e: any) {
      Alert.alert("Coupon Error", e.message || "Failed to validate coupon.");
      return false;
    }
  }, []);

  const removeCoupon = useCallback(() => {
    setCoupon(null);
  }, []);

  // ----------------------------------------------------
  // Calculated Computeds
  // ----------------------------------------------------
  
  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const itemPrice = item.menuItem.discountPrice || item.menuItem.price;
      const addOnsPrice = item.selectedAddOns.reduce((total, addon) => total + addon.price, 0);
      return sum + (itemPrice + addOnsPrice) * item.quantity;
    }, 0);
  }, [cartItems]);

  const deliveryFee = useMemo(() => {
    if (cartItems.length === 0) return 0;
    // Free delivery on high orders
    if (subtotal >= 40.0) return 0;
    // Free delivery via custom coupon code FREEDEL or equivalent percentage bypass
    if (coupon && coupon.code === "FREEDEL") return 0;
    return 3.99; // Standard flat delivery fee
  }, [cartItems.length, subtotal, coupon]);

  const discount = useMemo(() => {
    if (!coupon || subtotal < coupon.minOrderValue) return 0;
    
    let calculated = 0;
    if (coupon.discountType === "percent") {
      calculated = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && calculated > coupon.maxDiscount) {
        calculated = coupon.maxDiscount;
      }
    } else if (coupon.discountType === "flat") {
      calculated = coupon.discountValue;
    }
    
    return Math.min(calculated, subtotal);
  }, [coupon, subtotal]);

  const total = useMemo(() => {
    if (cartItems.length === 0) return 0;
    return Math.max(0, subtotal + deliveryFee - discount);
  }, [cartItems.length, subtotal, deliveryFee, discount]);

  const value = useMemo(
    () => ({
      cartItems,
      restaurantId,
      restaurantName,
      restaurantLogo,
      coupon,
      subtotal,
      deliveryFee,
      discount,
      total,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      applyPromoCoupon,
      removeCoupon
    }),
    [
      cartItems,
      restaurantId,
      restaurantName,
      restaurantLogo,
      coupon,
      subtotal,
      deliveryFee,
      discount,
      total,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      applyPromoCoupon,
      removeCoupon
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
