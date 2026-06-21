import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import * as Location from "expo-location";
import { Address } from "@instant_foodiev1/shared";
import { useAuth } from "./auth-context";

type LocationContextType = {
  location: { lat: number; lng: number } | null;
  addressName: string | null;
  isLoadingLocation: boolean;
  activeAddress: Address | null;
  selectActiveAddress: (address: Address) => void;
  requestUserLocation: () => Promise<void>;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

// Default Simulated Coordinate Fallback (Culinary Center Downtown CA)
const DEFAULT_LAT = 34.0522;
const DEFAULT_LNG = -118.2437;
const DEFAULT_ADDRESS_NAME = "123 Gourmet Boulevard, Foodville, CA";

export const LocationProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [addressName, setAddressName] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(true);
  const [activeAddress, setActiveAddress] = useState<Address | null>(null);

  // Synchronize active address on boot or when user changes
  useEffect(() => {
    if (user && user.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setActiveAddress(defaultAddr);
      setLocation({ lat: defaultAddr.lat || DEFAULT_LAT, lng: defaultAddr.lng || DEFAULT_LNG });
      setAddressName(defaultAddr.address);
    }
  }, [user]);

  const requestUserLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== "granted") {
        console.warn("Location permission not granted. Activating simulation coords.");
        setLocation({ lat: DEFAULT_LAT, lng: DEFAULT_LNG });
        setAddressName(DEFAULT_ADDRESS_NAME);
        setIsLoadingLocation(false);
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      const { latitude, longitude } = currentPosition.coords;
      setLocation({ lat: latitude, lng: longitude });

      // Reverse geocoding to human readable string
      const geocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude
      });

      if (geocode && geocode.length > 0) {
        const item = geocode[0];
        const formatted = [
          item.name || item.streetNumber,
          item.street,
          item.city,
          item.region || item.subregion
        ]
          .filter(Boolean)
          .join(", ");
        setAddressName(formatted || DEFAULT_ADDRESS_NAME);
      } else {
        setAddressName(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      console.warn("Error acquiring GPS location, resolving simulated fallback coordinates.", error);
      setLocation({ lat: DEFAULT_LAT, lng: DEFAULT_LNG });
      setAddressName(DEFAULT_ADDRESS_NAME);
    } finally {
      setIsLoadingLocation(false);
    }
  }, []);

  // Request location automatically on startup
  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  const selectActiveAddress = useCallback((address: Address) => {
    setActiveAddress(address);
    setLocation({ lat: address.lat || DEFAULT_LAT, lng: address.lng || DEFAULT_LNG });
    setAddressName(address.address);
  }, []);

  const value = useMemo(
    () => ({
      location,
      addressName,
      isLoadingLocation,
      activeAddress,
      selectActiveAddress,
      requestUserLocation
    }),
    [location, addressName, isLoadingLocation, activeAddress, selectActiveAddress, requestUserLocation]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
}
