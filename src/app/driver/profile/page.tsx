"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useDriverStore } from "@/stores/driver-store";
import { ArrowLeft, Star, Car, MapPin, Phone, Mail, Shield, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { getInitials } from "@/lib/utils";

export default function DriverProfilePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { tripsToday } = useDriverStore();
  const { toast } = useToast();

  const referralCode = "VRUP" + (user?.id?.slice(-6).toUpperCase() ?? "ABC123");

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-black tracking-tight">Driver Profile</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Profile card */}
        <Card>
          <CardContent className="p-6 text-center">
            <Avatar className="h-20 w-20 mx-auto mb-3">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {user ? getInitials(user.fullName) : "D"}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-black tracking-tight">{user?.fullName}</h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="flex items-center justify-center gap-4 mt-3">
              <div className="text-center">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="font-bold">4.8</span>
                </div>
                <p className="text-xs text-muted-foreground">Rating</p>
              </div>
              <Separator orientation="vertical" className="h-8" />
              <div className="text-center">
                <span className="font-bold">247</span>
                <p className="text-xs text-muted-foreground">Trips</p>
              </div>
              <Separator orientation="vertical" className="h-8" />
              <div className="text-center">
                <span className="font-bold">94%</span>
                <p className="text-xs text-muted-foreground">Accept</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vehicle info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Car className="h-4 w-4" /> Vehicle Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Vehicle</span>
              <span>White Maruti Swift</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Plate</span>
              <span>UP32 AB 1234</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type</span>
              <Badge variant="secondary">Mini</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Referral */}
        <Card className="border-primary/30">
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-1">Refer & Earn</p>
            <p className="text-xs text-muted-foreground mb-3">
              Refer a driver and both of you get ₹500 bonus
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 p-2.5 rounded-lg bg-muted font-mono text-sm tracking-wider">
                {referralCode}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  navigator.clipboard?.writeText(referralCode);
                  toast({ title: "Copied!", description: "Referral code copied to clipboard" });
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
