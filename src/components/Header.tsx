"use client";

import {
  ConnectButton,
  useCurrentAccount,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import { Zap } from "lucide-react";

export function Header() {
  const account = useCurrentAccount();
  const { data: balance } = useSuiClientQuery(
    "getBalance",
    { owner: account?.address as string },
    { enabled: !!account?.address, refetchInterval: 10000 },
  );

  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-black/40 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-cyan-400 text-black shadow-[0_0_24px_rgba(34,211,238,0.2)]">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wide text-white">
              Signal Clash69
            </div>
            <div className="text-xs text-white/50">
              Micro Prediction Market
              {/* Removed address display here since it is redundant with ConnectButton, creates space for balance? Or keep it? */}
              {/* keep it minimal */}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {balance && (
            <div className="hidden text-sm font-medium text-white/80 md:block">
              {(Number(balance.totalBalance) / 1_000_000_000).toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 4,
                },
              )}{" "}
              SUI
            </div>
          )}
          <div className="[&_.mysten-connect-button]:!rounded-xl">
            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  );
}
