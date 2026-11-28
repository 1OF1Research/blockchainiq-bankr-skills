---
name: blockchainiq-brief
description: Buy the Blockchain IQ market brief — BTC, ETH, SOL and XRP prices with 24h/7d/30d moves, the next 48 hours of scheduled macro and crypto events, and risk flags — for $0.01 in USDC on Base through x402, straight from the agent's wallet. Use when the user asks what the market is doing, wants a market overview, or needs prices plus the events that could move them.
tags: [markets, crypto, x402, data]
version: 1
metadata:
  clawdbot:
    requires:
      bins: [node]
      packages: ["@x402/fetch@2.26.0", "@x402/evm@2.26.0", "@x402/core@2.26.0", "viem@2.58.8"]
---

# Blockchain IQ — Market Brief

Blockchain IQ sells crypto market data one call at a time over the x402
standard. There is no account and no API key: an unpaid request returns
HTTP 402 with the price, this skill's script pays in USDC on Base from the
agent's own wallet, and the data comes back as JSON. Error responses are
never charged.

## What you get

The market brief ($0.01, refreshed every minute): BTC, ETH, SOL and XRP
prices with 24h, 7d and 30d moves and rank, scheduled macro and crypto
events in the next 48 hours, and short risk flags. The response's
PAYMENT-RESPONSE header carries the settlement proof — the on-chain
transaction hash, the network, and the paying address — and the script
prints it, so you can always show exactly what was paid and where it
settled.

## Workflow

1. **Prove the wiring first, unpaid.** Run the script in dry mode. It shows
   the 402 price terms for the brief and fetches the free sample (Bitcoin
   network activity for its latest day) with no payment:

   ```sh
   node blockchainiq-brief/scripts/paid-call.mjs --dry
   ```

2. **Make the paid call.** The wallet key comes from the environment only —
   never write it into a file, a message, or this skill:

   ```sh
   WALLET_PRIVATE_KEY=0x... node blockchainiq-brief/scripts/paid-call.mjs
   ```

   The wallet needs a small USDC balance on Base and no ETH; settlement is
   submitted by the facilitator.

3. **Answer from the brief, and say what it cost.** Give the prices and
   moves, name the biggest 24h mover, list what is scheduled in the next
   48 hours, and repeat the risk flags plainly. Close with the settlement
   line the script prints (transaction hash, network, payer) when the user
   wants the receipt.

## Edge cases

- HTTP 402 terms are read from the response itself, never assumed: if the
  price on Base is not $0.01, stop and show the user the terms before
  paying.
- A non-200 final response means no charge; report the status and the body
  the script prints, and do not retry in a loop.
- Never pay twice for the same question in the same conversation turn —
  the brief refreshes every minute, so a repeat call inside a minute buys
  the same data.

Market data and analysis, not investment advice. Full resource catalogue:
see `references/resources.md`.
