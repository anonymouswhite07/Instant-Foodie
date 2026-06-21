import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from "react";
import * as Location from "expo-location";
import { GeoLocation } from "@instant_foodiev1/shared";

export type DrivingRouteState = "none" | "to_restaurant" | "arrived_restaurant" | "to_customer" | "arrived_customer";

type LocationContextType = {
  currentLocation: GeoLocation;
  isLoadingLocation: boolean;
  activeRouteState: DrivingRouteState;
  requestRiderLocation: () => Promise<void>;
  startDrivingSimulation: (
    orderId: string,
    restLat: number,
    restLng: number,
    custLat: number,
    custLng: number
  ) => void;
  pickupDrivingSimulation: () => void;
  cancelDrivingSimulation: () => void;
  forceArrivedRestaurant: () => void;
  forceArrivedCustomer: () => void;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

// Default starting point (Center of Downtown Foodville)
const DEFAULT_LAT = 34.0522;
const DEFAULT_LNG = -118.2437;

export const LocationProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentLocation, setCurrentLocation] = useState<GeoLocation>({ lat: DEFAULT_LAT, lng: DEFAULT_LNG });
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(true);
  const [activeRouteState, setActiveRouteState] = useState<DrivingRouteState>("none");

  // Simulation parameters held in refs
  const simulationIntervalRef = useRef<any | null>(null);
  const simOrderIdRef = useRef<string | null>(null);
  const restaurantCoordsRef = useRef<GeoLocation | null>(null);
  const customerCoordsRef = useRef<GeoLocation | null>(null);

  const requestRiderLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.warn("Location permission not granted. Falling back to default coordinate.");
        setCurrentLocation({ lat: DEFAULT_LAT, lng: DEFAULT_LNG });
        setIsLoadingLocation(false);
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentPosition.coords;
      setCurrentLocation({ lat: latitude, lng: longitude });
    } catch (error) {
      console.warn("Error acquiring GPS location. Fallback active.", error);
      setCurrentLocation({ lat: DEFAULT_LAT, lng: DEFAULT_LNG });
    } finally {
      setIsLoadingLocation(false);
    }
  }, []);

  // Request location automatically on boot
  useEffect(() => {
    requestRiderLocation();
  }, [requestRiderLocation]);

  // Clean up any interval on dismount
  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, []);

  // Cancel any active simulation and reset coordinates
  const cancelDrivingSimulation = useCallback(() => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    setActiveRouteState("none");
    simOrderIdRef.current = null;
    restaurantCoordsRef.current = null;
    customerCoordsRef.current = null;
  }, []);

  const forceArrivedRestaurant = useCallback(() => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    if (restaurantCoordsRef.current) {
      setCurrentLocation(restaurantCoordsRef.current);
    }
    setActiveRouteState("arrived_restaurant");
  }, []);

  const forceArrivedCustomer = useCallback(() => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    if (customerCoordsRef.current) {
      setCurrentLocation(customerCoordsRef.current);
    }
    setActiveRouteState("arrived_customer");
  }, []);

  // Internal function to tick coordinates towards a target location
  const tickCoordinatesTowards = (target: GeoLocation, onArrival: () => void, steps = 15) => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
    }

    let currentStep = 0;
    const startLat = currentLocation.lat;
    const startLng = currentLocation.lng;

    simulationIntervalRef.current = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        // Arrived at target
        setCurrentLocation(target);
        if (simulationIntervalRef.current) {
          clearInterval(simulationIntervalRef.current);
          simulationIntervalRef.current = null;
        }
        onArrival();
      } else {
        // Interpolate coordinate between start and target
        const ratio = currentStep / steps;
        const nextLat = startLat + (target.lat - startLat) * ratio;
        const nextLng = startLng + (target.lng - startLng) * ratio;
        setCurrentLocation({ lat: nextLat, lng: nextLng });
      }
    }, 1200); // Step coordinate updates every 1.2s for smooth tracking
  };

  // Phase A: Accepting order -> driving to restaurant
  const startDrivingSimulation = useCallback((
    orderId: string,
    restLat: number,
    restLng: number,
    custLat: number,
    custLng: number
  ) => {
    cancelDrivingSimulation();

    simOrderIdRef.current = orderId;
    restaurantCoordsRef.current = { lat: restLat, lng: restLng };
    customerCoordsRef.current = { lat: custLat, lng: custLng };

    setActiveRouteState("to_restaurant");
    tickCoordinatesTowards(
      { lat: restLat, lng: restLng },
      () => {
        setActiveRouteState("arrived_restaurant");
      },
      12 // 12 steps to reach the diner store
    );
  }, [cancelDrivingSimulation, currentLocation]);

  // Phase B: Restaurant pickup -> driving to customer doorstep
  const pickupDrivingSimulation = useCallback(() => {
    if (!customerCoordsRef.current) return;

    setActiveRouteState("to_customer");
    tickCoordinatesTowards(
      customerCoordsRef.current,
      () => {
        setActiveRouteState("arrived_customer");
      },
      15 // 15 steps to complete customer transit
    );
  }, [currentLocation]);

  const value = useMemo(
    () => ({
      currentLocation,
      isLoadingLocation,
      activeRouteState,
      requestRiderLocation,
      startDrivingSimulation,
      pickupDrivingSimulation,
      cancelDrivingSimulation,
      forceArrivedRestaurant,
      forceArrivedCustomer,
    }),
    [
      currentLocation,
      isLoadingLocation,
      activeRouteState,
      requestRiderLocation,
      startDrivingSimulation,
      pickupDrivingSimulation,
      cancelDrivingSimulation,
      forceArrivedRestaurant,
      forceArrivedCustomer,
    ]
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
