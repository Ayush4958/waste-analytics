interface TrendChartProps {
  data: Array<{
    date: string;
    wasteVolume: number;
    collections: number;
    efficiency: number;
  }>;
}

export function TrendChart({ data }: TrendChartProps) {
  const maxWaste = Math.max(...data.map(d => d.wasteVolume));
  const maxCollections = Math.max(...data.map(d => d.collections));

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Collection Trends</h3>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-gray-600">Waste Volume</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">Collections</span>
          </div>
        </div>
      </div>
      
      <div className="relative h-64">
        <svg className="w-full h-full" viewBox="0 0 800 200">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map(i => (
            <line
              key={i}
              x1="60"
              y1={40 + i * 32}
              x2="760"
              y2={40 + i * 32}
              stroke="#f3f4f6"
              strokeWidth="1"
            />
          ))}
          
          {/* Waste volume line */}
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            points={data.map((d, i) => {
              const x = 60 + (i * (700 / (data.length - 1)));
              const y = 168 - ((d.wasteVolume / maxWaste) * 128);
              return `${x},${y}`;
            }).join(' ')}
          />
          
          {/* Collections line */}
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            points={data.map((d, i) => {
              const x = 60 + (i * (700 / (data.length - 1)));
              const y = 168 - ((d.collections / maxCollections) * 128);
              return `${x},${y}`;
            }).join(' ')}
          />
          
          {/* Data points */}
          {data.map((d, i) => {
            const x = 60 + (i * (700 / (data.length - 1)));
            const wasteY = 168 - ((d.wasteVolume / maxWaste) * 128);
            const collectionsY = 168 - ((d.collections / maxCollections) * 128);
            
            return (
              <g key={i}>
                <circle cx={x} cy={wasteY} r="3" fill="#3b82f6" />
                <circle cx={x} cy={collectionsY} r="3" fill="#10b981" />
              </g>
            );
          })}
          
          {/* Y-axis labels */}
          <text x="50" y="45" textAnchor="end" className="text-xs fill-gray-500">
            {maxWaste.toFixed(1)}t
          </text>
          <text x="50" y="172" textAnchor="end" className="text-xs fill-gray-500">
            0
          </text>
          
          {/* X-axis labels */}
          {data.filter((_, i) => i % Math.ceil(data.length / 6) === 0).map((d, i) => {
            const originalIndex = data.findIndex(item => item.date === d.date);
            const x = 60 + (originalIndex * (700 / (data.length - 1)));
            return (
              <text
                key={i}
                x={x}
                y="190"
                textAnchor="middle"
                className="text-xs fill-gray-500"
              >
                {new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
