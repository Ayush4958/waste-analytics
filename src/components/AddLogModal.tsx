import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface Zone {
  _id: Id<"zones">;
  name: string;
  coordinates: { lat: number; lng: number };
  population: number;
  area: number;
}

interface AddLogModalProps {
  zones: Zone[];
  onClose: () => void;
  onSuccess: () => void;
}

export function AddLogModal({ zones, onClose, onSuccess }: AddLogModalProps) {
  const [formData, setFormData] = useState({
    zoneId: "",
    wasteVolume: "",
    wasteType: "general" as "organic" | "recyclable" | "hazardous" | "general",
    status: "completed" as "completed" | "missed" | "delayed" | "partial",
    notes: "",
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const addLog = useMutation(api.wasteData.addWasteCollectionLog);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.zoneId || !formData.wasteVolume) return;
    
    setIsSubmitting(true);
    try {
      await addLog({
        zoneId: formData.zoneId as Id<"zones">,
        wasteVolume: parseFloat(formData.wasteVolume),
        wasteType: formData.wasteType,
        status: formData.status,
        notes: formData.notes || undefined,
      });
      onSuccess();
    } catch (error) {
      console.error("Failed to add log:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Add Collection Log</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Zone
            </label>
            <select
              value={formData.zoneId}
              onChange={(e) => setFormData({ ...formData, zoneId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select a zone</option>
              {zones.map((zone) => (
                <option key={zone._id} value={zone._id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Waste Volume (tons)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={formData.wasteVolume}
              onChange={(e) => setFormData({ ...formData, wasteVolume: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="0.0"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Waste Type
            </label>
            <select
              value={formData.wasteType}
              onChange={(e) => setFormData({ ...formData, wasteType: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="general">General</option>
              <option value="organic">Organic</option>
              <option value="recyclable">Recyclable</option>
              <option value="hazardous">Hazardous</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="completed">Completed</option>
              <option value="delayed">Delayed</option>
              <option value="partial">Partial</option>
              <option value="missed">Missed</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="Additional notes..."
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !formData.zoneId || !formData.wasteVolume}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? "Adding..." : "Add Log"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
