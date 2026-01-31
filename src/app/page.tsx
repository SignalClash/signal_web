"use client";

import { useMemo, useState } from "react";

import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
} from "@mysten/dapp-kit";
import type {
  SuiObjectChange,
  SuiTransactionBlockResponse,
} from "@mysten/sui/jsonRpc";
import { Transaction } from "@mysten/sui/transactions";

import { Header } from "@/components/Header";
import { NeonCard } from "@/components/NeonCard";
import { Button, Help, Input, Label, Row } from "@/components/ui";
import { ObjectSelector } from "@/components/ObjectSelector";
import {
  BET_TICKET_TYPE,
  CLOCK_ID,
  MARKET_TYPE,
  PACKAGE_ID,
  PYTH_FEEDS,
  ROUND_TYPE,
} from "@/lib/constants";
import { shortId, utf8ToBytes } from "@/lib/bytes";
import { SuiPythClient } from "@pythnetwork/pyth-sui-js";
import {
  PYTH_STATE_ID_TESTNET,
  WORMHOLE_STATE_ID_TESTNET,
  getPriceUpdateData,
} from "@/lib/pyth";

type TxResult = SuiTransactionBlockResponse;

type Step = "MARKET" | "ROUND" | "OPEN" | "BET" | "CLAIM";
type Mode = "CREATOR" | "TRADER";

function createdObjects(result: TxResult | undefined) {
  return (result?.objectChanges ?? []).filter(
    (c): c is SuiObjectChange & { type: "created" } => c.type === "created",
  );
}

function findCreatedObjectId(
  result: TxResult | undefined,
  objectType: string,
): string | undefined {
  return createdObjects(result).find((c) => c.objectType === objectType)
    ?.objectId;
}

function errorToMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}

export default function Home() {
  const client = useSuiClient();
  const account = useCurrentAccount();

  const [lastDigest, setLastDigest] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const [mode, setMode] = useState<Mode>("TRADER");
  const [step, setStep] = useState<Step>("BET"); // Start at BET for trader default

  // Switch to correct step when mode changes
  const switchMode = (m: Mode) => {
    setMode(m);
    if (m === "CREATOR") setStep("MARKET");
    else setStep("BET");
  };

  const [marketId, setMarketId] = useState("");
  const [roundId, setRoundId] = useState("");
  const [ticketId, setTicketId] = useState("");

  // For Creator - Pyth Feed Selection
  const [selectedFeedId, setSelectedFeedId] = useState(PYTH_FEEDS[0].value);

  const [feeRecipient, setFeeRecipient] = useState("");
  const [feeBps, setFeeBps] = useState("50");
  const [minStake, setMinStake] = useState("10000000");
  const [maxStake, setMaxStake] = useState("1000000000");
  const [maxPriceAgeSecs, setMaxPriceAgeSecs] = useState("60"); // Increased default to 60s

  const [assetLabel, setAssetLabel] = useState("BTC/USD");
  const [durationMs, setDurationMs] = useState("300000");
  const [betStakeMist, setBetStakeMist] = useState("10000000");

  const signAndExecute = useSignAndExecuteTransaction<TxResult>({
    execute: ({ bytes, signature }) =>
      client.executeTransactionBlock({
        transactionBlock: bytes,
        signature,
        options: {
          showEffects: true,
          showObjectChanges: true,
          showEvents: true,
        },
      }),
  });

  const disabledNoWallet = !account;
  const defaultFeeRecipient = useMemo(
    () => feeRecipient || account?.address || "",
    [feeRecipient, account],
  );

  async function exec(tx: Transaction) {
    setLastError(null);
    const res = await signAndExecute.mutateAsync({ transaction: tx });
    setLastDigest(res.digest);
    return res;
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="pretol-grid pointer-events-none fixed inset-0 opacity-30" />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        {/* Mode Switcher */}
        <div className="mb-8 flex justify-center gap-4">
          <Button
            variant={mode === "TRADER" ? "primary" : "ghost"}
            onClick={() => switchMode("TRADER")}
            className="w-32"
          >
            Trader
          </Button>
          <Button
            variant={mode === "CREATOR" ? "primary" : "ghost"}
            onClick={() => switchMode("CREATOR")}
            className="w-32"
          >
            Creator
          </Button>
        </div>

        {lastDigest ? (
          <div className="mb-6 rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white/80">
            Last tx digest: <span className="font-mono">{lastDigest}</span>
          </div>
        ) : null}
        {lastError ? (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-950/30 p-4 text-sm text-red-100">
            {lastError}
          </div>
        ) : null}

        <div className="flex flex-col gap-6">
          {/* CREATOR FLOW */}
          {mode === "CREATOR" && step === "MARKET" && (
            <NeonCard title="Step 1: Create Market">
              <Row>
                <div className="space-y-2">
                  <Label>Fee recipient (address)</Label>
                  <Input
                    value={defaultFeeRecipient}
                    onChange={(e) => setFeeRecipient(e.target.value)}
                    placeholder={account?.address ?? "0x..."}
                  />
                  <Help>Kosongkan untuk pakai address wallet Anda.</Help>
                </div>
                <div className="space-y-2">
                  <Label>Fee (bps)</Label>
                  <Input
                    value={feeBps}
                    onChange={(e) => setFeeBps(e.target.value)}
                  />
                  <Help>50 = 0.50%.</Help>
                </div>
              </Row>
              <Row>
                <div className="space-y-2">
                  <Label>Min stake (MIST)</Label>
                  <Input
                    value={minStake}
                    onChange={(e) => setMinStake(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max stake (MIST)</Label>
                  <Input
                    value={maxStake}
                    onChange={(e) => setMaxStake(e.target.value)}
                  />
                </div>
              </Row>
              <div className="space-y-2">
                <Label>Max price age (seconds)</Label>
                <Input
                  value={maxPriceAgeSecs}
                  onChange={(e) => setMaxPriceAgeSecs(e.target.value)}
                />
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <Button
                  disabled={disabledNoWallet || signAndExecute.isPending}
                  onClick={async () => {
                    try {
                      const tx = new Transaction();
                      tx.moveCall({
                        target: `${PACKAGE_ID}::micro_prediction_market::create_market`,
                        arguments: [
                          tx.pure.address(defaultFeeRecipient),
                          tx.pure.u16(Number(feeBps)),
                          tx.pure.u64(minStake),
                          tx.pure.u64(maxStake),
                          tx.pure.u64(maxPriceAgeSecs),
                        ],
                      });
                      const res = await exec(tx);
                      const createdMarket = findCreatedObjectId(
                        res,
                        MARKET_TYPE,
                      );
                      if (createdMarket) {
                        setMarketId(createdMarket);
                        setStep("ROUND");
                      }
                    } catch (e: unknown) {
                      setLastError(errorToMessage(e));
                    }
                  }}
                >
                  Create Market
                </Button>

                <div className="text-center text-xs text-white/40">
                  Already have a market?
                  <button
                    onClick={() => setStep("ROUND")}
                    className="ml-1 text-fuchsia-400 hover:underline"
                  >
                    Skip to Step 2
                  </button>
                </div>

                <div className="mt-2 space-y-2">
                  <Label>Or Select Existing Market ID</Label>
                  <ObjectSelector
                    value={marketId}
                    onChange={setMarketId}
                    moveType={MARKET_TYPE}
                    placeholder="0x..."
                  />
                </div>
              </div>
            </NeonCard>
          )}

          {mode === "CREATOR" && step === "ROUND" && (
            <NeonCard title="Step 2: Create Round">
              <div className="mb-4 rounded bg-white/5 p-3 text-xs text-white/60">
                Using Market:{" "}
                <span className="font-mono text-fuchsia-300">
                  {shortId(marketId)}
                </span>
              </div>
              <Row>
                <div className="space-y-2">
                  <Label>Asset label</Label>
                  <Input
                    value={assetLabel}
                    onChange={(e) => setAssetLabel(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Duration (ms)</Label>
                  <Input
                    value={durationMs}
                    onChange={(e) => setDurationMs(e.target.value)}
                  />
                  <Help>5 min = 300000</Help>
                </div>
              </Row>

              <div className="mt-4 flex flex-col gap-3">
                <Button
                  disabled={
                    disabledNoWallet || !marketId || signAndExecute.isPending
                  }
                  onClick={async () => {
                    try {
                      const tx = new Transaction();
                      tx.moveCall({
                        target: `${PACKAGE_ID}::micro_prediction_market::create_round`,
                        arguments: [
                          tx.object(marketId),
                          tx.pure.vector("u8", utf8ToBytes(assetLabel)),
                          tx.pure.u64(durationMs),
                        ],
                      });
                      const res = await exec(tx);
                      const createdRound = findCreatedObjectId(res, ROUND_TYPE);
                      if (createdRound) {
                        setRoundId(createdRound);
                        setStep("OPEN");
                      }
                    } catch (e: unknown) {
                      setLastError(errorToMessage(e));
                    }
                  }}
                >
                  Create Round
                </Button>

                <div className="text-center text-xs text-white/40">
                  Already have a round?
                  <button
                    onClick={() => setStep("OPEN")}
                    className="ml-1 text-fuchsia-400 hover:underline"
                  >
                    Skip to Step 3
                  </button>
                </div>

                <div className="mt-2 space-y-2">
                  <Label>Or Select Existing Round ID</Label>
                  <ObjectSelector
                    value={roundId}
                    onChange={setRoundId}
                    moveType={ROUND_TYPE}
                    placeholder="0x..."
                  />
                </div>
              </div>
            </NeonCard>
          )}

          {mode === "CREATOR" && step === "OPEN" && (
            <NeonCard title="Step 3: Open Round (Fetch Pyth Price)">
              <div className="mb-4 rounded bg-white/5 p-3 text-xs text-white/60">
                Market:{" "}
                <span className="font-mono text-fuchsia-300">
                  {shortId(marketId)}
                </span>{" "}
                | Round:{" "}
                <span className="font-mono text-fuchsia-300">
                  {shortId(roundId)}
                </span>
              </div>

              <div className="space-y-2">
                <Label>Select Pyth Price Feed</Label>
                <div className="relative">
                  <select
                    className="h-10 w-full appearance-none rounded-xl border border-white/10 bg-black/60 px-3 text-sm text-white outline-none focus:border-fuchsia-400"
                    value={selectedFeedId}
                    onChange={(e) => setSelectedFeedId(e.target.value)}
                  >
                    {PYTH_FEEDS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Help>
                  System automatically fetches the price update and opens the
                  round.
                </Help>
              </div>

              <div className="mt-4 gap-3 flex flex-col">
                <Button
                  disabled={
                    disabledNoWallet ||
                    !marketId ||
                    !roundId ||
                    !selectedFeedId ||
                    signAndExecute.isPending
                  }
                  onClick={async () => {
                    try {
                      const tx = new Transaction();

                      // 1. Prepare Pyth Update
                      // Cast client to any to avoid version mismatch with pyth-sui-js
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const pythClient = new SuiPythClient(
                        client as any,
                        PYTH_STATE_ID_TESTNET,
                        WORMHOLE_STATE_ID_TESTNET,
                      );
                      const priceUpdateData = await getPriceUpdateData([
                        selectedFeedId,
                      ]);
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const priceInfoObjectIds =
                        await pythClient.updatePriceFeeds(
                          tx as any,
                          priceUpdateData,
                          [selectedFeedId],
                        );

                      // 2. Open Round using the updated Price Info Object (first one)
                      if (priceInfoObjectIds && priceInfoObjectIds.length > 0) {
                        tx.moveCall({
                          target: `${PACKAGE_ID}::micro_prediction_market::open_round_with_pyth`,
                          arguments: [
                            tx.object(marketId),
                            tx.object(roundId),
                            tx.object(priceInfoObjectIds[0]), // This is the resolved PriceInfoObject
                            tx.object(CLOCK_ID),
                          ],
                        });
                        await exec(tx);
                        setStep("BET"); // Or some success state
                        switchMode("TRADER"); // Go to betting
                      } else {
                        throw new Error(
                          "Failed to get PriceInfoObject from Pyth update",
                        );
                      }
                    } catch (e: unknown) {
                      setLastError(errorToMessage(e));
                    }
                  }}
                >
                  Fetch Price & Open Round
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => {
                    // Settle Logic reused
                    // Basically same as Open but calling settle
                    // Just for demo convenience we can put Settle here or in a separate step
                    // Let's keep Settle separate for clarity or just allow going to dashboard
                    switchMode("TRADER");
                  }}
                >
                  Skip / Go to Betting
                </Button>
              </div>
            </NeonCard>
          )}

          {/* TRADER FLOW */}
          {(mode === "TRADER" || step === "BET") && (
            <div className="space-y-6">
              <NeonCard title="1. Select Market & Round">
                <Row>
                  <div className="space-y-2">
                    <Label>Market ID</Label>
                    <ObjectSelector
                      value={marketId}
                      onChange={setMarketId}
                      moveType={MARKET_TYPE}
                      placeholder="0x..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Round ID</Label>
                    <ObjectSelector
                      value={roundId}
                      onChange={setRoundId}
                      moveType={ROUND_TYPE}
                      placeholder="0x..."
                      options={ticketId ? [] : undefined} // TODO: Could fetch rounds based on market
                    />
                  </div>
                </Row>
              </NeonCard>

              <NeonCard title="2. Place Bet">
                <div className="space-y-2">
                  <Label>Stake (MIST)</Label>
                  <Input
                    value={betStakeMist}
                    onChange={(e) => setBetStakeMist(e.target.value)}
                  />
                  <Help>1 SUI = 1,000,000,000 MIST.</Help>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Button
                    disabled={
                      disabledNoWallet ||
                      !marketId ||
                      !roundId ||
                      signAndExecute.isPending
                    }
                    className="from-emerald-400 to-cyan-300"
                    onClick={async () => {
                      try {
                        const tx = new Transaction();
                        const [stakeCoin] = tx.splitCoins(tx.gas, [
                          tx.pure.u64(betStakeMist),
                        ]);
                        tx.moveCall({
                          target: `${PACKAGE_ID}::micro_prediction_market::bet_up`,
                          arguments: [
                            tx.object(marketId),
                            tx.object(roundId),
                            stakeCoin,
                            tx.object(CLOCK_ID),
                          ],
                        });
                        const res = await exec(tx);
                        const createdTicket = createdObjects(res).find((c) =>
                          c.objectType.endsWith(
                            "::micro_prediction_market::BetTicket",
                          ),
                        )?.objectId;
                        if (createdTicket) setTicketId(createdTicket);
                      } catch (e: unknown) {
                        setLastError(errorToMessage(e));
                      }
                    }}
                  >
                    BET UP
                  </Button>
                  <Button
                    disabled={
                      disabledNoWallet ||
                      !marketId ||
                      !roundId ||
                      signAndExecute.isPending
                    }
                    variant="ghost"
                    onClick={async () => {
                      try {
                        const tx = new Transaction();
                        const [stakeCoin] = tx.splitCoins(tx.gas, [
                          tx.pure.u64(betStakeMist),
                        ]);
                        tx.moveCall({
                          target: `${PACKAGE_ID}::micro_prediction_market::bet_down`,
                          arguments: [
                            tx.object(marketId),
                            tx.object(roundId),
                            stakeCoin,
                            tx.object(CLOCK_ID),
                          ],
                        });
                        const res = await exec(tx);
                        const createdTicket = createdObjects(res).find((c) =>
                          c.objectType.endsWith(
                            "::micro_prediction_market::BetTicket",
                          ),
                        )?.objectId;
                        if (createdTicket) setTicketId(createdTicket);
                      } catch (e: unknown) {
                        setLastError(errorToMessage(e));
                      }
                    }}
                  >
                    BET DOWN
                  </Button>
                </div>
                {ticketId && (
                  <div className="mt-4 rounded bg-emerald-500/10 p-3 text-center text-sm text-emerald-200 border border-emerald-500/20">
                    Bet Placed! Ticket: {shortId(ticketId)}
                  </div>
                )}
              </NeonCard>

              <NeonCard title="3. Claim / Settle">
                <Row>
                  <div className="space-y-2">
                    <Label>BetTicket ID</Label>
                    <ObjectSelector
                      value={ticketId}
                      onChange={setTicketId}
                      moveType={BET_TICKET_TYPE}
                      placeholder="0x..."
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      className="w-full"
                      disabled={
                        !roundId || !ticketId || signAndExecute.isPending
                      }
                      onClick={async () => {
                        try {
                          const tx = new Transaction();
                          tx.moveCall({
                            target: `${PACKAGE_ID}::micro_prediction_market::claim`,
                            arguments: [
                              tx.object(roundId),
                              tx.object(ticketId),
                            ],
                          });
                          await exec(tx);
                        } catch (e: unknown) {
                          setLastError(errorToMessage(e));
                        }
                      }}
                    >
                      Claim Winnings
                    </Button>
                  </div>
                </Row>
                <div className="mt-4 pt-4 border-t border-white/10">
                  <Label>Admin: Settle Round (Finalize Price)</Label>
                  <div className="mt-2 flex gap-2">
                    <div className="relative flex-1">
                      <select
                        className="h-10 w-full appearance-none rounded-xl border border-white/10 bg-black/60 px-3 text-xs text-white outline-none"
                        value={selectedFeedId}
                        onChange={(e) => setSelectedFeedId(e.target.value)}
                      >
                        {PYTH_FEEDS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      variant="ghost"
                      disabled={
                        !marketId || !roundId || signAndExecute.isPending
                      }
                      onClick={async () => {
                        try {
                          const tx = new Transaction();
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const pythClient = new SuiPythClient(
                            client as any,
                            PYTH_STATE_ID_TESTNET,
                            WORMHOLE_STATE_ID_TESTNET,
                          );
                          const priceUpdateData = await getPriceUpdateData([
                            selectedFeedId,
                          ]);
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          const priceInfoObjectIds =
                            await pythClient.updatePriceFeeds(
                              tx as any,
                              priceUpdateData,
                              [selectedFeedId],
                            );

                          if (
                            priceInfoObjectIds &&
                            priceInfoObjectIds.length > 0
                          ) {
                            tx.moveCall({
                              target: `${PACKAGE_ID}::micro_prediction_market::settle_round_with_pyth`,
                              arguments: [
                                tx.object(marketId),
                                tx.object(roundId),
                                tx.object(priceInfoObjectIds[0]),
                                tx.object(CLOCK_ID),
                              ],
                            });
                            await exec(tx);
                          }
                        } catch (e: unknown) {
                          setLastError(errorToMessage(e));
                        }
                      }}
                    >
                      Settle Round
                    </Button>
                  </div>
                </div>
              </NeonCard>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
