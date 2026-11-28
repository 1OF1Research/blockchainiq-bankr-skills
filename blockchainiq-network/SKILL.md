---
name: blockchainiq-network
description: Buy Blockchain IQ network activity for one blockchain — transactions, active addresses, fees and related measures read from the chain itself — for $0.03 in USDC on Base through x402, straight from the agent's wallet. Use when the user asks how a chain is being used, whether its activity is growing, or what its fees look like.
tags: [blockchain, analytics, x402, data]
version: 1
metadata:
  clawdbot:
    requires:
      bins: [node]
      packages: ["@x402/fetch@2.26.0", "@x402/evm@2.26.0", "@x402/core@2.26.0", "viem@2.58.8"]
---

# Blockchain IQ — Network Activity

Blockchain IQ sells crypto data one call at a time over the x402 standard.
There is no account and no API key: an unpaid request returns HTTP 402 with
the price, this skill's script pays in USDC on Base from the agent's own
wallet, and the data comes back as JSON. Error responses are never charged.

## What you get

Network activity for one chain ($0.03): the chain's own measures —
transactions, active addresses, fees and related activity — read from the
chain itself rather than from market prices. Pass the chain slug as the
script's argument (`bitcoin`, `ethereum`, `solana`, `base`, and the other
slugs in the catalogue; default `solana`). The response's PAYMENT-RESPONSE
header carries the settlement proof — the on-chain transaction hash, the
network, and the paying address — and the script prints it.

## Workflow

1. **Prove the wiring first, unpaid.** Dry mode shows the 402 price terms
   for the chain and fetches the free sample with no payment:

   ```sh
   node blockchainiq-network/scripts/paid-call.mjs --dry solana
   ```

2. **Make the paid call.** The wallet key comes from the environment only —
   never write it into a file, a message, or this skill:

   ```sh
   WALLET_PRIVATE_KEY=0x... node blockchainiq-network/scripts/paid-call.mjs solana
   ```

   The wallet needs a small USDC balance on Base and no ETH; settlement is
   submitted by the facilitator.

3. **Answer from the data, and say what it cost.** Report the measures the
   response carries, with their as-of time, and compare like with like (a
   daily figure against the same measure's earlier days, never against a
   different measure). Close with the settlement line when the user wants
   the receipt.

## Edge cases

- An unknown chain slug returns an error and is never charged; check the
  slug against the catalogue in `references/resources.md` and try again
  once.
- HTTP 402 terms are read from the response itself, never assumed: if the
  price on Base is not $0.03, stop and show the user the terms before
  paying.
- A non-200 final response means no charge; report the status and the body
  the script prints, and do not retry in a loop.

Market data and analysis, not investment advice. Full resource catalogue:
see `references/resources.md`.
