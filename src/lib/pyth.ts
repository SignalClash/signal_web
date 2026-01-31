import { SuiPythClient } from "@pythnetwork/pyth-sui-js";
import { hexToBytes } from "./bytes";

export const PYTH_STATE_ID_TESTNET =
  "0x243759059f4c3111179da5878c12f68d612c21a8d54d85edc86164bb18be1c7c";
export const WORMHOLE_STATE_ID_TESTNET =
  "0x31358d198147da50db32eda2562951d53973a0c0ad5ed738e9b17d88b213d790";
export const PYTH_HERMES_URL = "https://hermes.pyth.network"; // Or https://hermes-beta.pyth.network for testnet sometimes

// Helper to fetch price update data (VAA) from Hermes
export async function getPriceUpdateData(feedIds: string[]): Promise<any[]> {
  const url = `${PYTH_HERMES_URL}/v2/updates/price/latest?ids[]=${feedIds.join("&ids[]=")}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch price updates: ${response.statusText}`);
  }
  const json = await response.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return json.binary.map((b: any) => hexToBytes(b.data));
}

export async function getPriceInfoObjectId(
  _pythClient: SuiPythClient,
  _feedId: string,
) {
  // This is the tricky part. We usually need to UPDATE the feeds to get the object ID returned.
  // Or we can query the Pyth state.
  // For simplicity in this demo, we will try to just UPDATE the feed using fresh data from Hermes.
  // The update transaction will return the objects created/mutated.
  // However, the USER interface flow expects us to pass an existing PriceInfoObject to the `open_round` function.

  // Strategy:
  // 1. Fetch latest price update data from Hermes for the feed.
  // 2. Construct a transaction to update the price feed on Sui.
  // 3. Dry-run or Inspect that transaction to see which Object would be updated/used?
  //    OR, simpler: The app should probably forcing an Update step before Open.

  // Better Strategy for "User Friendly":
  // The `open_round_with_pyth` function in the contract likely takes a `Clock` and `PriceInfoObject`.
  // We can bundle the "Update Price" and "Open Round" in the same PTB (Programmable Transaction Block).
  // 1. Call `update_price_feeds` (returns `vector<PriceInfoObject>`).
  // 2. Take the first element of that vector.
  // 3. Pass it to `open_round_with_pyth`.
  // This makes it seamless.

  return null; // Placeholder as logic will be in the component
}
