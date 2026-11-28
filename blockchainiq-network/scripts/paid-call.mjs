#!/usr/bin/env node
/**
 * One paid call to Blockchain IQ network activity through x402.
 *
 * Dry mode (no wallet, no payment):
 *   node blockchainiq-network/scripts/paid-call.mjs --dry [chain]
 * Shows the unpaid path: the brief answers HTTP 402 with its price, and the
 * free sample comes back with no payment at all.
 *
 * Paid mode (one $0.03 call; chain defaults to solana):
 *   WALLET_PRIVATE_KEY=0x... node blockchainiq-network/scripts/paid-call.mjs [chain]
 * The wallet needs a small USDC balance on Base. The key stays in this
 * process's environment and is never sent anywhere — the x402 client signs
 * the payment authorization locally. Error responses are never charged.
 */
import { x402Client } from "@x402/core/client";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { privateKeyToAccount } from "viem/accounts";

const BASE = "https://www.blockchainiq.co/api/x402/v1";
const CHAIN = process.argv.find((a) => !a.startsWith("-") && a !== process.argv[1] && a !== process.argv[0]) ?? "solana";
const RESOURCE = `/network/${encodeURIComponent(CHAIN)}`; // $0.03

function paymentOf(response) {
  const header =
    response.headers.get("payment-response") ??
    response.headers.get("x-payment-response");
  if (!header) return null;
  try {
    return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

const dry = process.argv.includes("--dry");

if (dry) {
  const unpaid = await fetch(`${BASE}${RESOURCE}`);
  console.log(`Unpaid request: HTTP ${unpaid.status}`);
  const required = unpaid.headers.get("payment-required");
  if (required) {
    const terms = JSON.parse(Buffer.from(required, "base64").toString("utf8"));
    const base = terms.accepts.find((a) => a.network === "eip155:8453");
    if (base) {
      console.log(
        `Price on Base: ${Number(base.amount) / 1e6} USDC, pay to ${base.payTo}`,
      );
    }
  }
  const sample = await fetch(`${BASE}/sample`);
  const sampleJson = await sample.json();
  console.log(
    `Free sample: Bitcoin network activity as of ${sampleJson.data?.asOf}, ${sampleJson.data?.transactions?.value} transactions. No payment made.`,
  );
  process.exit(0);
}

const privateKey = process.env.WALLET_PRIVATE_KEY;
if (!privateKey || !privateKey.startsWith("0x")) {
  console.error(
    "Set WALLET_PRIVATE_KEY to the paying wallet's key (a dedicated wallet with a small USDC balance on Base).",
  );
  process.exit(1);
}

const signer = privateKeyToAccount(privateKey);
const client = new x402Client();
registerExactEvmScheme(client, { signer });
const fetchWithPayment = wrapFetchWithPayment(fetch, client);

const response = await fetchWithPayment(`${BASE}${RESOURCE}`);
const body = await response.json().catch(() => null);
if (response.status !== 200) {
  console.error(
    `Paid call returned HTTP ${response.status}. Error responses are never charged.`,
  );
  console.error(JSON.stringify(body));
  process.exit(1);
}
const payment = paymentOf(response);
console.log(JSON.stringify({ data: body, payment }, null, 2));
console.log(
  `Payment settled: transaction ${payment?.transaction} on ${payment?.network}, paid by ${payment?.payer}.`,
);
