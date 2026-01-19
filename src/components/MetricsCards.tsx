interface MetricsCardsProps {
  analytics: {
    overview: {
      totalCollections: number;
      completedCollections: number;
      missedCollections: number;
      delayedCollections: number;
      totalWasteVolume: number;
      avgEfficiency: number;
      recyclingRate: number;
    };
  };
}

export function MetricsCards({ analytics }: MetricsCardsProps) {
  const { overview } = analytics;
  
  const metrics = [
    {
      title: "Total Collections",
      value: overview.totalCollections.toLocaleString(),
      change: "+12%",
      changeType: "positive" as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      title: "Efficiency Rate",
      value: `${overview.avgEfficiency}%`,
      change: "+5.2%",
      changeType: "positive" as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
    {
      title: "Total Waste",
      value: `${overview.totalWasteVolume}t`,
      change: "-3.1%",
      changeType: "positive" as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      ),
    },
    {
      title: "Recycling Rate",
      value: `${overview.recyclingRate}%`,
      change: "+8.7%",
      changeType: "positive" as const,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {metrics.map((metric, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                {metric.icon}
              </div>
            </div>
            <div className={`flex items-center text-sm font-medium ${
              metric.changeType === "positive" ? "text-green-600" : "text-red-600"
            }`}>
              {metric.change}
              <svg
                className={`w-4 h-4 ml-1 ${
                  metric.changeType === "positive" ? "rotate-0" : "rotate-180"
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-gray-800">{metric.value}</h3>
            <p className="text-gray-600 text-sm mt-1">{metric.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
