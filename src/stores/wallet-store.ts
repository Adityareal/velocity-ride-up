import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WalletTransaction, PaymentMethod } from "@/types";

interface WalletState {
  balance: number;
  transactions: WalletTransaction[];
  defaultPayment: PaymentMethod;

  recharge: (amount: number, method: string) => void;
  deductFare: (amount: number, rideId: string) => boolean;
  addEarning: (amount: number, rideId: string, description: string) => void;
  setDefaultPayment: (method: PaymentMethod) => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      balance: 500,
      transactions: [
        {
          id: "txn-init-1",
          type: "credit",
          amount: 500,
          description: "Welcome bonus",
          method: "promo",
          createdAt: new Date().toISOString(),
        },
      ],
      defaultPayment: "wallet",

      recharge: (amount, method) => {
        const txn: WalletTransaction = {
          id: `txn-${Date.now()}`,
          type: "credit",
          amount,
          description: `Recharged via ${method}`,
          method,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          balance: s.balance + amount,
          transactions: [txn, ...s.transactions],
        }));
      },

      deductFare: (amount, rideId) => {
        const { balance } = get();
        if (balance < amount) return false;
        const txn: WalletTransaction = {
          id: `txn-${Date.now()}`,
          type: "debit",
          amount,
          description: "Ride fare",
          rideId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          balance: s.balance - amount,
          transactions: [txn, ...s.transactions],
        }));
        return true;
      },

      addEarning: (amount, rideId, description) => {
        const txn: WalletTransaction = {
          id: `txn-${Date.now()}`,
          type: "credit",
          amount,
          description,
          rideId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          balance: s.balance + amount,
          transactions: [txn, ...s.transactions],
        }));
      },

      setDefaultPayment: (method) => set({ defaultPayment: method }),
    }),
    {
      name: "velocityride-wallet",
    }
  )
);
