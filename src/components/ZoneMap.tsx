import { Id } from "../../convex/_generated/dataModel";

interface Zone {
  _id: Id<"zones">;
  name: string;
  coordinates: { lat: number; lng: number };
  population: number;
  area: number;
}

interface ZoneAnalytics {
  zoneId: Id<"zones">;
  zoneName: string;
  totalCollections: number;
  completedCollections: number;
  missedCollections: number;
  totalWaste: number;
  efficiency: number;
  coordinates: { lat: number; lng: number };
}

interface ZoneMapProps {
  zones: Zone[];
  analytics: ZoneAnalytics[];
  selectedZone: string | null;
  onZoneSelect: (zoneId: string | null) => void;
}

export function ZoneMap({ zones, analytics, selectedZone, onZoneSelect }: ZoneMapProps) {
  // Simple map visualization using SVG
  const mapWidth = 600;
  const mapHeight = 400;
  
  // Calculate bounds
  const lats = zones.map(z => z.coordinates.lat);
  const lngs = zones.map(z => z.coordinates.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  
  const latRange = maxLat - minLat || 0.01;
  const lngRange = maxLng - minLng || 0.01;
  
  const getZoneColor = (efficiency: number) => {
    if (efficiency >= 80) return "#10b981"; // Green
    if (efficiency >= 60) return "#f59e0b"; // Yellow
    return "#ef4444"; // Red
  };
  
  const getZoneSize = (totalWaste: number) => {
    const maxWaste = Math.max(...analytics.map(a => a.totalWaste));
    return Math.max(8, (totalWaste / maxWaste) * 20);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Zone Performance Map</h3>
      
      <div className="relative">
        <svg
          width={mapWidth}
          height={mapHeight}
          className="border border-gray-200 rounded-lg bg-gray-50"
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        >
          {/* Grid lines */}
          {[0, 1, 2, 3, 4, 5].map(i => (
            <g key={i}>
              <line
                x1={i * (mapWidth / 5)}
                y1="0"
                x2={i * (mapWidth / 5)}
                y2={mapHeight}
                stroke="#e5e7eb"
                strokeWidth="1"
                opacity="0.5"
              />
              <line
                x1="0"
                y1={i * (mapHeight / 5)}
                x2={mapWidth}
                y2={i * (mapHeight / 5)}
                stroke="#e5e7eb"
                strokeWidth="1"
                opacity="0.5"
              />
            </g>
          ))}
          
          {/* Zone markers */}
          {analytics.map((zone) => {
            const x = ((zone.coordinates.lng - minLng) / lngRange) * (mapWidth - 40) + 20;
            const y = mapHeight - (((zone.coordinates.lat - minLat) / latRange) * (mapHeight - 40) + 20);
            const size = getZoneSize(zone.totalWaste);
            const color = getZoneColor(zone.efficiency);
            const isSelected = selectedZone === zone.zoneId;
            
            return (
              <g key={zone.zoneId}>
                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={x}
                    cy={y}
                    r={size + 4}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    className="animate-pulse"
                  />
                )}
                
                {/* Zone marker */}
                <circle
                  cx={x}
                  cy={y}
                  r={size}
                  fill={color}
                  stroke="white"
                  strokeWidth="2"
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => onZoneSelect(isSelected ? null : zone.zoneId)}
                />
                
                {/* Zone label */}
                <text
                  x={x}
                  y={y - size - 8}
                  textAnchor="middle"
                  className="text-xs font-medium fill-gray-700 pointer-events-none"
                >
                  {zone.zoneName}
                </text>
                
                {/* Efficiency label */}
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  className="text-xs font-bold fill-white pointer-events-none"
                >
                  {zone.efficiency.toFixed(0)}%
                </text>
              </g>
            );
          })}
        </svg>
        
        {/* Legend */}
        <div className="mt-4 flex justify-between items-center text-sm">
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-600">High Efficiency (80%+)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-gray-600">Medium (60-79%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-gray-600">Low (&lt;60%)</span>
            </div>
          </div>
          <div className="text-gray-500">
            Circle size = waste volume
          </div>
        </div>
      </div>
    </div>
  );
}
