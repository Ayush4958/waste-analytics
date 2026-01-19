import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface WasteTypeChartProps {
  timeRange: "7d" | "30d" | "90d";
}

export function WasteTypeChart({ timeRange }: WasteTypeChartProps) {
  const now = Date.now();
  const daysBack = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90;
  const startDate = now - (daysBack * 24 * 60 * 60 * 1000);
  
  const logs = useQuery(api.wasteData.getWasteCollectionLogs, {
    startDate,
    endDate: now,
  });

  if (!logs) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const wasteTypes = {
    organic: { count: 0, volume: 0, color: "#10b981" },
    recyclable: { count: 0, volume: 0, color: "#3b82f6" },
    hazardous: { count: 0, volume: 0, color: "#ef4444" },
    general: { count: 0, volume: 0, color: "#6b7280" },
  };

  logs.forEach(log => {
    wasteTypes[log.wasteType].count++;
    wasteTypes[log.wasteType].volume += log.wasteVolume;
  });

  const totalVolume = Object.values(wasteTypes).reduce((sum, type) => sum + type.volume, 0);
  
  const chartData = Object.entries(wasteTypes).map(([type, data]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    volume: data.volume,
    percentage: totalVolume > 0 ? (data.volume / totalVolume) * 100 : 0,
    color: data.color,
  }));

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Waste Type Distribution</h3>
      
      <div className="space-y-4">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: item.color }}
              ></div>
              <span className="text-gray-700 font-medium">{item.type}</span>
            </div>
            
            <div className="flex items-center gap-4 flex-1">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: item.color,
                    width: `${item.percentage}%`,
                  }}
                ></div>
              </div>
              <div className="text-right min-w-[80px]">
                <div className="text-sm font-semibold text-gray-800">
                  {item.volume.toFixed(1)}t
                </div>
                <div className="text-xs text-gray-500">
                  {item.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Volume:</span>
          <span className="font-semibold text-gray-800">{totalVolume.toFixed(1)} tons</span>
        </div>
      </div>
    </div>
  );
}
