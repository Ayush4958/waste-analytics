import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Initialize sample data
export const initializeSampleData = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if data already exists
    const existingZones = await ctx.db.query("zones").first();
    if (existingZones) return;

    // Create sample zones
    const zones = [
      { name: "Downtown", coordinates: { lat: 40.7128, lng: -74.0060 }, population: 25000, area: 5.2 },
      { name: "Riverside", coordinates: { lat: 40.7589, lng: -73.9851 }, population: 18000, area: 8.1 },
      { name: "Industrial Park", coordinates: { lat: 40.6892, lng: -74.0445 }, population: 5000, area: 12.3 },
      { name: "Suburban Hills", coordinates: { lat: 40.7831, lng: -73.9712 }, population: 32000, area: 15.7 },
      { name: "Harbor District", coordinates: { lat: 40.7074, lng: -74.0113 }, population: 12000, area: 6.8 },
    ];

    const zoneIds = [];
    for (const zone of zones) {
      const zoneId = await ctx.db.insert("zones", zone);
      zoneIds.push(zoneId);
    }

    // Generate sample waste collection logs for the past 30 days
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
    
    for (let day = 0; day < 30; day++) {
      const date = thirtyDaysAgo + (day * 24 * 60 * 60 * 1000);
      
      for (const zoneId of zoneIds) {
        // Generate 2-4 collection logs per zone per day
        const logsPerDay = Math.floor(Math.random() * 3) + 2;
        
        for (let i = 0; i < logsPerDay; i++) {
          const wasteTypes = ["organic", "recyclable", "hazardous", "general"] as const;
          const statuses = ["completed", "missed", "delayed", "partial"] as const;
          
          const scheduledTime = date + (i * 6 * 60 * 60 * 1000); // Every 6 hours
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          const actualTime = status === "missed" ? undefined : 
            scheduledTime + (Math.random() * 2 * 60 * 60 * 1000); // Up to 2 hours delay
          
          await ctx.db.insert("wasteCollectionLogs", {
            zoneId,
            collectionDate: date,
            scheduledTime,
            actualTime,
            wasteVolume: Math.random() * 5 + 0.5, // 0.5 to 5.5 tons
            wasteType: wasteTypes[Math.floor(Math.random() * wasteTypes.length)],
            status,
            efficiency: status === "completed" ? Math.random() * 20 + 80 : Math.random() * 60 + 20,
            notes: status === "missed" ? "Vehicle breakdown" : undefined,
          });
        }
      }
    }

    return { message: "Sample data initialized successfully" };
  },
});

// Get all zones
export const getZones = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("zones").collect();
  },
});

// Get waste collection logs with filters
export const getWasteCollectionLogs = query({
  args: {
    zoneId: v.optional(v.id("zones")),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    wasteType: v.optional(v.union(
      v.literal("organic"),
      v.literal("recyclable"),
      v.literal("hazardous"),
      v.literal("general")
    )),
  },
  handler: async (ctx, args) => {
    let logs;
    
    if (args.zoneId) {
      logs = await ctx.db
        .query("wasteCollectionLogs")
        .withIndex("by_zone", (q) => q.eq("zoneId", args.zoneId!))
        .collect();
    } else {
      logs = await ctx.db.query("wasteCollectionLogs").collect();
    }
    
    return logs.filter(log => {
      if (args.startDate && log.collectionDate < args.startDate) return false;
      if (args.endDate && log.collectionDate > args.endDate) return false;
      if (args.wasteType && log.wasteType !== args.wasteType) return false;
      return true;
    });
  },
});

// Get dashboard analytics
export const getDashboardAnalytics = query({
  args: {
    timeRange: v.union(v.literal("7d"), v.literal("30d"), v.literal("90d")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const daysBack = args.timeRange === "7d" ? 7 : args.timeRange === "30d" ? 30 : 90;
    const startDate = now - (daysBack * 24 * 60 * 60 * 1000);
    
    const logs = await ctx.db
      .query("wasteCollectionLogs")
      .withIndex("by_date", (q) => q.gte("collectionDate", startDate))
      .collect();
    
    const zones = await ctx.db.query("zones").collect();
    
    // Calculate overall metrics
    const totalCollections = logs.length;
    const completedCollections = logs.filter(log => log.status === "completed").length;
    const missedCollections = logs.filter(log => log.status === "missed").length;
    const delayedCollections = logs.filter(log => log.status === "delayed").length;
    
    const totalWasteVolume = logs.reduce((sum, log) => sum + log.wasteVolume, 0);
    const recyclableWaste = logs
      .filter(log => log.wasteType === "recyclable")
      .reduce((sum, log) => sum + log.wasteVolume, 0);
    
    const avgEfficiency = logs.reduce((sum, log) => sum + log.efficiency, 0) / logs.length;
    const recyclingRate = (recyclableWaste / totalWasteVolume) * 100;
    
    // Zone-wise analytics
    const zoneAnalytics = zones.map(zone => {
      const zoneLogs = logs.filter(log => log.zoneId === zone._id);
      const zoneCompleted = zoneLogs.filter(log => log.status === "completed").length;
      const zoneMissed = zoneLogs.filter(log => log.status === "missed").length;
      const zoneWaste = zoneLogs.reduce((sum, log) => sum + log.wasteVolume, 0);
      const zoneEfficiency = zoneLogs.length > 0 
        ? zoneLogs.reduce((sum, log) => sum + log.efficiency, 0) / zoneLogs.length 
        : 0;
      
      return {
        zoneId: zone._id,
        zoneName: zone.name,
        totalCollections: zoneLogs.length,
        completedCollections: zoneCompleted,
        missedCollections: zoneMissed,
        totalWaste: zoneWaste,
        efficiency: zoneEfficiency,
        coordinates: zone.coordinates,
      };
    });
    
    // Daily trend data
    const dailyTrends = [];
    for (let i = daysBack - 1; i >= 0; i--) {
      const dayStart = now - (i * 24 * 60 * 60 * 1000);
      const dayEnd = dayStart + (24 * 60 * 60 * 1000);
      const dayLogs = logs.filter(log => 
        log.collectionDate >= dayStart && log.collectionDate < dayEnd
      );
      
      dailyTrends.push({
        date: new Date(dayStart).toISOString().split('T')[0],
        wasteVolume: dayLogs.reduce((sum, log) => sum + log.wasteVolume, 0),
        collections: dayLogs.length,
        efficiency: dayLogs.length > 0 
          ? dayLogs.reduce((sum, log) => sum + log.efficiency, 0) / dayLogs.length 
          : 0,
      });
    }
    
    return {
      overview: {
        totalCollections,
        completedCollections,
        missedCollections,
        delayedCollections,
        totalWasteVolume: Math.round(totalWasteVolume * 100) / 100,
        avgEfficiency: Math.round(avgEfficiency * 100) / 100,
        recyclingRate: Math.round(recyclingRate * 100) / 100,
      },
      zoneAnalytics,
      dailyTrends,
    };
  },
});

// Add new waste collection log
export const addWasteCollectionLog = mutation({
  args: {
    zoneId: v.id("zones"),
    wasteVolume: v.number(),
    wasteType: v.union(
      v.literal("organic"),
      v.literal("recyclable"),
      v.literal("hazardous"),
      v.literal("general")
    ),
    status: v.union(
      v.literal("completed"),
      v.literal("missed"),
      v.literal("delayed"),
      v.literal("partial")
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const scheduledTime = now - (Math.random() * 2 * 60 * 60 * 1000); // Random time in past 2 hours
    
    return await ctx.db.insert("wasteCollectionLogs", {
      zoneId: args.zoneId,
      collectionDate: now,
      scheduledTime,
      actualTime: args.status === "missed" ? undefined : now,
      wasteVolume: args.wasteVolume,
      wasteType: args.wasteType,
      status: args.status,
      efficiency: args.status === "completed" ? Math.random() * 20 + 80 : Math.random() * 60 + 20,
      notes: args.notes,
    });
  },
});
