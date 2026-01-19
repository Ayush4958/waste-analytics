import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { MetricsCards } from "./MetricsCards";
import { TrendChart } from "./TrendChart";
import { ZoneMap } from "./ZoneMap";
import { WasteTypeChart } from "./WasteTypeChart";
import { AddLogModal } from "./AddLogModal";
import { toast } from "sonner";

export function Dashboard() {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const analytics = useQuery(api.wasteData.getDashboardAnalytics, { timeRange });
  const zones = useQuery(api.wasteData.getZones);
  const initializeSampleData = useMutation(api.wasteData.initializeSampleData);

  useEffect(() => {
    // Initialize sample data on first load
    if (zones && zones.length === 0) {
      initializeSampleData().then(() => {
        toast.success("Sample data initialized");
      });
    }
  }, [zones, initializeSampleData]);

  if (!analytics || !zones) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
          <p className="text-gray-600">Monitor waste collection performance and analytics</p>
        </div>
        
        <div className="flex gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as "7d" | "30d" | "90d")}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Log
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <MetricsCards analytics={analytics} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <TrendChart data={analytics.dailyTrends} />
        <WasteTypeChart timeRange={timeRange} />
      </div>

      {/* Zone Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ZoneMap 
            zones={zones} 
            analytics={analytics.zoneAnalytics}
            selectedZone={selectedZone}
            onZoneSelect={setSelectedZone}
          />
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Zone Performance</h3>
          <div className="space-y-4">
            {analytics.zoneAnalytics
              .sort((a, b) => b.efficiency - a.efficiency)
              .map((zone) => (
                <div
                  key={zone.zoneId}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedZone === zone.zoneId
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedZone(
                    selectedZone === zone.zoneId ? null : zone.zoneId
                  )}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium text-gray-800">{zone.zoneName}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      zone.efficiency >= 80
                        ? "bg-green-100 text-green-800"
                        : zone.efficiency >= 60
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}>
                      {zone.efficiency.toFixed(1)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <div>Collections: {zone.totalCollections}</div>
                    <div>Waste: {zone.totalWaste.toFixed(1)}t</div>
                    <div>Completed: {zone.completedCollections}</div>
                    <div>Missed: {zone.missedCollections}</div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Add Log Modal */}
      {showAddModal && (
        <AddLogModal
          zones={zones}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            toast.success("Waste collection log added successfully");
          }}
        />
      )}
    </div>
  );
}
