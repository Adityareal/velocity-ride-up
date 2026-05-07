"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWalletStore } from "@/stores/wallet-store";
import { motion } from "framer-motion";
import { ArrowLeft, Wallet, Plus, ArrowUpRight, ArrowDownLeft, CreditCard, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formatINR } from "@/lib/utils";
import { WALLET_CONFIG } from "@/lib/constants";

export default function WalletPage() {
  const router = useRouter();
  const { balance, transactions, recharge, defaultPayment, setDefaultPayment } = useWalletStore();
  const { toast } = useToast();
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState("");

  const handleRecharge = (amount: number) => {
    if (amount < WALLET_CONFIG.minRecharge) {
      toast({ title: "Minimum ₹100", variant: "destructive" });
      return;
    }
    recharge(amount, "UPI");
    setRechargeOpen(false);
    setRechargeAmount("");
    toast({ title: "Wallet recharged!", description: `${formatINR(amount)} added to wallet`, variant: "success" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b safe-top">
        <div className="flex items-center gap-3 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-black tracking-tight">Wallet</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Balance card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30">
            <CardContent className="p-6 text-center">
              <Wallet className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Balance</p>
              <p className="text-4xl font-black tracking-tight">{formatINR(balance)}</p>
              <Button className="mt-4" onClick={() => setRechargeOpen(true)}>
                <Plus className="h-4 w-4 mr-1" />
                Add Money
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Payment methods */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Default Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(["wallet", "cash", "upi"] as const).map((method) => (
              <button
                key={method}
                onClick={() => setDefaultPayment(method)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  defaultPayment === method ? "bg-primary/10 border border-primary" : "bg-muted"
                }`}
              >
                {method === "wallet" && <Wallet className="h-5 w-5 text-primary" />}
                {method === "cash" && <Banknote className="h-5 w-5 text-success" />}
                {method === "upi" && <CreditCard className="h-5 w-5 text-blue-400" />}
                <span className="text-sm font-medium capitalize">{method === "upi" ? "UPI" : method}</span>
                {defaultPayment === method && (
                  <Badge variant="success" className="ml-auto text-[10px]">Default</Badge>
                )}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Transactions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[40vh]">
              <div className="space-y-1">
                {transactions.map((txn, i) => (
                  <motion.div
                    key={txn.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      txn.type === "credit" ? "bg-success/10" : "bg-destructive/10"
                    }`}>
                      {txn.type === "credit"
                        ? <ArrowDownLeft className="h-4 w-4 text-success" />
                        : <ArrowUpRight className="h-4 w-4 text-destructive" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{txn.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(txn.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                        })}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold ${txn.type === "credit" ? "text-success" : "text-destructive"}`}>
                      {txn.type === "credit" ? "+" : "-"}{formatINR(txn.amount)}
                    </span>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Recharge Dialog */}
      <Dialog open={rechargeOpen} onOpenChange={setRechargeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Money</DialogTitle>
            <DialogDescription>Choose amount or enter custom value</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {WALLET_CONFIG.defaultRechargeAmounts.map((amt) => (
                <Button
                  key={amt}
                  variant={rechargeAmount === String(amt) ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRechargeAmount(String(amt))}
                >
                  {formatINR(amt)}
                </Button>
              ))}
            </div>
            <Input
              type="number"
              placeholder="Enter amount"
              value={rechargeAmount}
              onChange={(e) => setRechargeAmount(e.target.value)}
              min={100}
              max={10000}
            />
            <Button
              className="w-full"
              size="lg"
              disabled={!rechargeAmount || Number(rechargeAmount) < 100}
              onClick={() => handleRecharge(Number(rechargeAmount))}
            >
              Add {rechargeAmount ? formatINR(Number(rechargeAmount)) : "Money"} via UPI
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Simulated UPI payment (test mode)
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
