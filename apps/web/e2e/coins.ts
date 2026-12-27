import type { APIRequestContext, Locator } from "@playwright/test";
import { type Account, rpc } from "./support";

const WALLET = "tokuly.wallet.v1.WalletService";

/** A coin package as the shop answers it in JSON (a zero is left out). */
export interface PackageJson {
  id: string;
  sku: string;
  coins: string;
  bonusCoins?: string;
  priceMinor: string;
  currency: string;
}

/** What someone who was shown `pkg` agrees to when they start buying it. */
const agreedTo = (pkg: PackageJson) => ({
  packageId: pkg.id,
  expectedPrice: pkg.priceMinor,
  expectedCurrency: pkg.currency,
  expectedCoins: String(BigInt(pkg.coins) + BigInt(pkg.bonusCoins ?? 0)),
});

/** Buys a seeded coin package with the development payment provider: no money moves. */
export async function buyCoins(
  request: APIRequestContext,
  to: Account,
  sku: string,
): Promise<void> {
  const shop = await rpc<{ packages: PackageJson[] }>(
    request,
    `${WALLET}/ListCoinPackages`,
    {},
    to,
  );
  const pkg = shop.packages.find((candidate) => candidate.sku === sku);
  if (!pkg) throw new Error(`the seeded ${sku} package is not on sale`);
  await rpc(request, `${WALLET}/StartPurchase`, agreedTo(pkg), to);
}

/** Gives `to` 100 coins. */
export const grantCoins = (request: APIRequestContext, to: Account): Promise<void> =>
  buyCoins(request, to, "coins_100");

/** Where a confirmation has its size, its rows, its line for what is wrong and its buttons: a new price moves none of them. */
export const laidOut = (dialog: Locator): Promise<number[][]> =>
  dialog.evaluate((box: HTMLElement) =>
    [box, ...box.querySelectorAll<HTMLElement>("dl > div, [role=alert], button")].map((part) => [
      part.offsetLeft,
      part.offsetTop,
      part.offsetWidth,
      part.offsetHeight,
    ]),
  );
