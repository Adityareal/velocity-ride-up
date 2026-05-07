"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { motion } from "framer-motion";
import {
  ArrowLeft, User, Mail, Phone, MapPin, Shield, Globe,
  Home, Briefcase, Plus, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getInitials } from "@/lib/utils";
import { SUPPORTED_LANGUAGES } from "@/lib/constants";

export default function ProfilePage() {
  const router = useRouter();
  const { user, setLanguage, language } = useAuthStore();
  const { toast } = useToast();
  const [preferFemale, setPreferFemale] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-black tracking-tight">Profile</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Avatar & Name */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                  {user ? getInitials(user.fullName) : "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-black tracking-tight">{user?.fullName}</h2>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                {user?.phone && (
                  <p className="text-sm text-muted-foreground">{user.phone}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Saved Places */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Saved Places
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <Home className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Home</p>
                <p className="text-xs text-muted-foreground">Tap to add home address</p>
              </div>
              <Plus className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <Briefcase className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Work</p>
                <p className="text-xs text-muted-foreground">Tap to add work address</p>
              </div>
              <Plus className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        {/* Safety */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4" /> Safety
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="prefer-female" className="text-sm">Prefer female driver</Label>
              <Switch
                id="prefer-female"
                checked={preferFemale}
                onCheckedChange={setPreferFemale}
              />
            </div>
            <Separator />
            <div>
              <p className="text-sm font-medium mb-2">Emergency Contacts</p>
              <Button variant="outline" size="sm" onClick={() => {
                toast({ title: "Feature coming soon", description: "Emergency contacts will be available soon" });
              }}>
                <Plus className="h-4 w-4 mr-1" /> Add Contact
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Language */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="h-4 w-4" /> Language
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={language} onValueChange={(v) => setLanguage(v as "en" | "hi")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
