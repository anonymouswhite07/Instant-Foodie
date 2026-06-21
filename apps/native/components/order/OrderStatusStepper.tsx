import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Order } from "@instant_foodiev1/shared";

type OrderStatusStepperProps = {
  status: Order["status"];
  timeline: Order["statusTimeline"];
};

const STEPS: { status: Order["status"]; label: string; icon: string; description: string }[] = [
  {
    status: "placed",
    label: "Order Placed",
    icon: "document-text-outline",
    description: "The kitchen is verifying your order details."
  },
  {
    status: "preparing",
    label: "Preparing",
    icon: "restaurant-outline",
    description: "Experienced chefs are hand-crafting your gourmet dishes."
  },
  {
    status: "ready",
    label: "Ready for Pickup",
    icon: "gift-outline",
    description: "Your package is prepared and packed to retain steaming heat."
  },
  {
    status: "picked",
    label: "Out for Delivery",
    icon: "bicycle-outline",
    description: "Our high-speed delivery agent has collected and is rushing to your coordinates."
  },
  {
    status: "delivered",
    label: "Delivered",
    icon: "checkmark-circle-outline",
    description: "Food delivered successfully. Enjoy your steaming hot meal!"
  }
];

export default function OrderStatusStepper({
  status,
  timeline
}: OrderStatusStepperProps) {
  
  // Find step completion logic
  const getStepIndex = (stat: Order["status"]) => {
    const indices: Record<Order["status"], number> = {
      placed: 0,
      accepted: 1,
      preparing: 2,
      ready: 3,
      picked: 4,
      delivered: 5,
      cancelled: -1
    };
    return indices[stat] ?? 0;
  };

  // Align custom active indices
  const currentStepIdx = getStepIndex(status);

  return (
    <View className="bg-[#121820] border border-white/5 p-6 rounded-3xl mb-6">
      <Text className="text-white text-lg font-black mb-6">Delivery Milestones</Text>

      {STEPS.map((step, idx) => {
        // Adjust display index calculation matching conformed placed/preparing/ready/picked/delivered steps
        const displayStepIdx = step.status === "placed" ? 0
                            : step.status === "preparing" ? 2
                            : step.status === "ready" ? 3
                            : step.status === "picked" ? 4
                            : 5;

        const isCompleted = displayStepIdx < currentStepIdx;
        const isActive = displayStepIdx === currentStepIdx;
        const isLast = idx === STEPS.length - 1;

        // Extract historical timestamps from timeline
        const timelineRecord = timeline.find((t) => t.status === step.status);
        const timestampStr = timelineRecord
          ? new Date(timelineRecord.time).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit"
            })
          : "";

        return (
          <View key={step.status} className="flex-row relative pb-6">
            
            {/* Connective Line */}
            {!isLast && (
              <View 
                className={`absolute left-[17px] top-9 w-[2px] bottom-0 ${
                  displayStepIdx < currentStepIdx ? "bg-[#ff5a36]" : "bg-white/10"
                }`}
              />
            )}

            {/* Stepper Node Icon */}
            <View 
              className={`w-9 h-9 rounded-full justify-center items-center mr-4 border ${
                isActive 
                  ? "bg-[#ff5a36] border-[#ff5a36] shadow-lg shadow-orange-500/50" 
                  : isCompleted 
                    ? "bg-[#ff5a36]/20 border-[#ff5a36]" 
                    : "bg-[#1f2833] border-white/10"
              }`}
            >
              <Ionicons 
                name={step.icon as any} 
                size={16} 
                color={isActive || isCompleted ? "white" : "#5f6d7e"} 
              />
            </View>

            {/* Step texts */}
            <View className="flex-1 justify-center">
              <View className="flex-row justify-between items-center mb-1">
                <Text 
                  className={`font-bold text-sm ${
                    isActive ? "text-[#ff5a36]" : "text-white"
                  }`}
                >
                  {step.label}
                </Text>
                
                {timestampStr ? (
                  <Text className="text-gray-400 text-xs font-semibold">{timestampStr}</Text>
                ) : null}
              </View>
              
              <Text className="text-gray-400 text-xs leading-4">
                {step.description}
              </Text>
            </View>

          </View>
        );
      })}
    </View>
  );
}
