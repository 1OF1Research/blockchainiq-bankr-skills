---
name: blockchainiq-stablecoins
description: Buy the Blockchain IQ stablecoin snapshot — Circle's USDC and EURC supply, peg and latest on-chain events, read from the contracts — for $0.02 in USDC on Base through x402, straight from the agent's wallet. Use when the user asks about stablecoin supply, whether USDC or EURC is holding its peg, or what stablecoin contracts have done lately.
tags: [stablecoins, usdc, x402, data]
version: 1
metadata:
  clawdbot:
    requires:
      bins: [node]
      packages: ["@x402/fetch@2.26.0", "@x402/evm@2.26.0", "@x402/core@2.26.0", "viem@2.58.8"]
---

# Blockchain IQ — Stablecoin Snapshot

Blockchain IQ sells crypto data one call at a time over the x402 standard.
There is no account and no API key: an unpaid request returns HTTP 402 with
the price, this skill's script pays in USDC on Base from the agent's own
wallet, and the data comes back as JSON. Error responses are never charged.

## What you get

The Circle USDC and EURC snapshot ($0.02) in one call: supply, peg, and the
latest on-chain events, read from the contracts themselves. The response's
PAYMENT-RESPONSE header carries the settlement proof — the on-chain
transaction hash, the network, and the paying address — and the script
prints it, so you can always show exactly what was paid and where it
settled.

## Workflow

1. **Prove the wiring first, unpaid.** Dry mode shows the 402 price terms
   and fetches the free sample with no payment:

   ```sh
   node blockchainiq-stablecoins/scripts/paid-call.mjs --dry
   ```

2. **Make the paid call.** The wallet key comes from the environment only —
   never write it into a file, a message, or this skill:

   ```sh
   WALLET_PRIVATE_KEY=0x... node blockchainiq-stablecoins/scripts/paid-call.mjs
   ```

   The wallet needs a small USDC balance on Base and no ETH; settlement is
   submitted by the facilitator.

3. **Answer from the snapshot, and say what it cost.** Report supply and
   peg for USDC and EURC as the response carries them, with the as-of time,
   and name any contract events the snapshot lists. A peg figure is a read
   from the contracts at that moment, not a promise about the next one.
   Close with the settlement line when the user wants the receipt.

## Edge cases

- HTTP 402 terms are read from the response itself, never assumed: if the
  price on Base is not $0.02, stop and show the user the terms before
  paying.
- A non-200 final response means no charge; report the status and the body
  the script prints, and do not retry in a loop.
- For history rather than the current snapshot, the catalogue also lists
  stablecoin events and daily history resources at the same price — see
  `references/resources.md`.

Market data and analysis, not investment advice. Full resource catalogue:
see `references/resources.md`.
