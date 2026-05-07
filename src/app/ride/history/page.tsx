"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Star, Clock, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatINR } from "@/lib/utils";
import { VEHICLE_TYPES } from "@/lib/constants";

const MOCK_HISTORY = [
  {
    id: "r1",
    date: "Today, 3:45 PM",
    pickup: "Hazratganj, Lucknow",
    dropoff: "Gomti Nagar, Lucknow",
    vehicleType: "mini",
    fare: 187,
    rating: 5,
    status: "completed" as const,
    driverName: "Rajesh Kumar",
    distance: "8.2 km",
    duration: "22 min",
  },
  {
    id: "r2",
    date: "Today, 11:20 AM",
    pickup: "Aliganj, Lucknow",
    dropoff: "Charbagh Railway Station",
    vehicleType: "auto",
    fare: 95,
    rating: 4,
    status: "completed" as const,
    driverName: "Amit Yadav",
    distance: "5.1 km",
    duration: "18 min",
  },
  {
    id: "r3",
    date: "Yesterday, 8:00 PM",
    pickup: "Phoenix Palassio Mall",
    dropoff: "Indira Nagar, Lucknow",
    vehicleType: "prime",
    fare: 245,
    rating: 5,
    status: "completed" as const,
    driverName: "Sanjay Mishra",
    distance: "6.8 km",
    duration: "20 min",
  },
  {
    id: "r4",
    date: "Yesterday, 2:15 PM",
    pickup: "IIM Lucknow",
    dropoff: "Aminabad Market",
    vehicleType: "bike",
    fare: 52,
    rating: 4,
    status: "completed" as const,
    driverName: "Deepak Verma",
    distance: "7.5 km",
    duration: "15 min",
  },
  {
    id: "r5",
    date: "2 days ago",
    pickup: "Amausi Airport",
    dropoff: "Hazratganj",
    vehicleType: "xl",
    fare: 410,
    rating: 5,
    status: "completed" as const,
    driverName: "Vikram Singh",
    distance: "15.3 km",
    duration: "35 min",
  },
  {
    id: "r6",
    date: "3 days ago",
    pickup: "Lucknow University",
    dropoff: "SGPGI Hospital",
    vehicleType: "electric",
    fare: 120,
    rating: 5,
    status: "completed" as const,
    driverName: "Naveen Gupta",
    distance: "5.6 km",
    duration: "16 min",
  },
];

export default function HistoryPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-black tracking-tight">Trips</h1>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-60px)]">
        <div className="p-4 space-y-3">
          {MOCK_HISTORY.map((ride, i) => {
            const vt = VEHICLE_TYPES.find((v) => v.id === ride.vehicleType);
            return (
              <motion.div
                key={ride.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="overflow-hidden">
                  <CardContent className="p-4 space-y-3">
                    {/* Top row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center">
                          <span className="text-[10px] font-black text-primary">{vt?.icon}</span>
                        </div>
                        <span className="text-sm font-medium">{vt?.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatINR(ride.fare)}</p>
                        <p className="text-xs text-muted-foreground">{ride.date}</p>
                      </div>
                    </div>

                    {/* Route */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                        <span className="text-sm truncate">{ride.pickup}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-sm bg-red-500 rotate-45" />
                        <span className="text-sm truncate">{ride.dropoff}</span>
                      </div>
                    </div>

                    <Separator />

                    {/* Bottom row */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{ride.driverName}</span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />{ride.duration}
                        </span>
                        <span>{ride.distance}</span>
                        <span className="flex items-center gap-0.5">
                          <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                          {ride.rating}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
