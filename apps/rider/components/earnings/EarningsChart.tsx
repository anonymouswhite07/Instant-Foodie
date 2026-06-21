import React from "react";
import { View, Text } from "react-native";

type ChartItem = {
  day: string;
  amount: number;
};

type EarningsChartProps = {
  data?: ChartItem[];
  weeklyTotal?: number;
};

const DEFAULT_CHART_DATA: ChartItem[] = [
  { day: "Mon", amount: 32.00 },
  { day: "Tue", amount: 48.50 },
  { day: "Wed", amount: 22.00 },
  { day: "Thu", amount: 65.00 },
  { day: "Fri", amount: 84.00 },
  { day: "Sat", amount: 125.00 },
  { day: "Sun", amount: 45.00 }
];

export default function EarningsChart({
  data = DEFAULT_CHART_DATA,
  weeklyTotal = 421.50
}: EarningsChartProps) {
  
  const maxAmount = Math.max(...data.map(d => d.amount), 10);
  const chartHeight = 140; // Max visual height of the bars in px

  return (
    <View className="bg-[#121820] border border-white/5 rounded-3xl p-6 mb-6">
      
      {/* Header Info */}
      <View className="flex-row justify-between items-end mb-6">
        <View>
          <Text className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1">
            WEEKLY REVENUE ANALYTICS
          </Text>
          <Text className="text-white text-2xl font-black">
            ${weeklyTotal.toFixed(2)}
          </Text>
        </View>
        
        <View className="bg-orange-500/10 rounded-full px-2.5 py-0.5 border border-orange-500/10">
          <Text className="text-[#ff5a36] font-bold text-[10px]">
            +18% VS LAST WEEK
          </Text>
        </View>
      </View>

      {/* Bar Chart Graphics Row */}
      <View className="flex-row justify-between items-end h-[140px] px-1 mb-3">
        {data.map((item, index) => {
          // Calculate proportional height
          const barHeight = (item.amount / maxAmount) * chartHeight;
          const isHighest = item.amount === maxAmount;

          return (
            <View key={item.day} className="items-center w-[12%]">
              
              {/* Tooltip on top of bar */}
              <Text className="text-white text-[8px] font-bold mb-1.5 opacity-60">
                ${Math.round(item.amount)}
              </Text>

              {/* Glowing Visual Bar */}
              <View 
                style={{ height: Math.max(barHeight, 8) }}
                className={`w-full rounded-t-lg rounded-b-sm relative overflow-hidden ${
                  isHighest 
                    ? "bg-gradient-to-t from-[#ff5a36] to-[#ff8e26] bg-[#ff5a36]" 
                    : "bg-white/10"
                }`}
              >
                {/* Visual Glassmorphic shine */}
                <View className="absolute inset-x-0 top-0 h-1 bg-white/20" />
              </View>

            </View>
          );
        })}
      </View>

      {/* Axis Days Labels */}
      <View className="flex-row justify-between border-t border-white/5 pt-2.5 px-1">
        {data.map((item) => (
          <Text key={item.day} className="text-gray-400 font-extrabold text-[10px] w-[12%] text-center uppercase">
            {item.day}
          </Text>
        ))}
      </View>

    </View>
  );
}
