"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDriverStore } from "@/stores/driver-store";
import { motion } from "framer-motion";
import {
  ArrowLeft, Upload, FileCheck, Clock, XCircle, CheckCircle,
  Camera, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { DRIVER_DOCUMENTS } from "@/lib/constants";
import type { DriverDocument } from "@/types";

type DocStatus = "not_uploaded" | "pending" | "verified" | "rejected";

interface DocState {
  type: string;
  name: string;
  status: DocStatus;
  fileName?: string;
}

const INITIAL_DOCS: DocState[] = DRIVER_DOCUMENTS.map((doc) => ({
  type: doc.id,
  name: doc.name,
  status: "not_uploaded",
}));

export default function DocumentsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [docs, setDocs] = useState<DocState[]>(INITIAL_DOCS);

  const uploadedCount = docs.filter((d) => d.status !== "not_uploaded").length;
  const verifiedCount = docs.filter((d) => d.status === "verified").length;
  const progress = (uploadedCount / docs.length) * 100;

  const handleUpload = (docType: string) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.type === docType
          ? { ...d, status: "pending", fileName: `${docType}_${Date.now()}.jpg` }
          : d
      )
    );
    toast({ title: "Document uploaded", description: "Under review (simulated)", variant: "success" });

    // Simulate verification after delay
    setTimeout(() => {
      setDocs((prev) =>
        prev.map((d) =>
          d.type === docType
            ? { ...d, status: Math.random() > 0.1 ? "verified" : "rejected" }
            : d
        )
      );
    }, 3000);
  };

  const getStatusIcon = (status: DocStatus) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-5 w-5 text-success" />;
      case "pending":
        return <Clock className="h-5 w-5 text-warning animate-pulse" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-destructive" />;
      default:
        return <Upload className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: DocStatus) => {
    switch (status) {
      case "verified":
        return <Badge variant="success">Verified</Badge>;
      case "pending":
        return <Badge variant="warning">Reviewing</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">Upload</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-black tracking-tight">Documents</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Progress */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Verification Progress</span>
                <span className="text-sm text-muted-foreground">
                  {verifiedCount}/{docs.length} verified
                </span>
              </div>
              <Progress value={progress} />
              {verifiedCount === docs.length ? (
                <p className="text-sm text-success font-medium">
                  All documents verified! You can now go online.
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Upload all required documents to start driving
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Document cards */}
        <div className="space-y-3">
          {docs.map((doc, i) => {
            const docInfo = DRIVER_DOCUMENTS.find((d) => d.id === doc.type);
            return (
              <motion.div
                key={doc.type}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className={`overflow-hidden ${doc.status === "verified" ? "border-success/30" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        {getStatusIcon(doc.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{doc.name}</p>
                          {docInfo?.required && (
                            <span className="text-[10px] text-destructive">Required</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {docInfo?.nameHi}
                        </p>
                        {doc.fileName && (
                          <p className="text-xs text-muted-foreground mt-0.5">{doc.fileName}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {getStatusBadge(doc.status)}
                        {(doc.status === "not_uploaded" || doc.status === "rejected") && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpload(doc.type)}
                          >
                            <Camera className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        {verifiedCount === docs.length && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Button size="xl" className="w-full" onClick={() => router.push("/driver")}>
              Start Driving
            </Button>
          </motion.div>
        )}

        {verifiedCount < docs.length && uploadedCount > 0 && (
          <Button variant="outline" className="w-full" onClick={() => router.push("/driver")}>
            Skip for now (Demo)
          </Button>
        )}
        {uploadedCount === 0 && (
          <Button variant="outline" className="w-full" onClick={() => router.push("/driver")}>
            Skip to Dashboard (Demo)
          </Button>
        )}
      </div>
    </div>
  );
}
