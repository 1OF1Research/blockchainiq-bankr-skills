# Blockchain IQ — Bankr Skills Package

Three Bankr skills that teach an agent to buy [Blockchain
IQ](https://www.blockchainiq.co) crypto data one call at a time over the
open [x402](https://www.x402.org) standard. No account, no API key: the
agent pays in USDC on Base from its own wallet, and every answer carries
its settlement proof — the on-chain transaction hash, the network, and the
paying address.

Built for the Blockchain IQ Happy Holidays Build Contest — Bankr skills
slot (a package of at least three skills).

## The skills

| Skill | What it buys | Price |
| --- | --- | --- |
| `blockchainiq-brief` | The market brief: BTC, ETH, SOL and XRP prices with 24h/7d/30d moves, the next 48 hours of scheduled macro and crypto events, and risk flags | $0.01 |
| `blockchainiq-network` | Network activity for one chain — transactions, active addresses, fees — read from the chain itself | $0.03 |
| `blockchainiq-stablecoins` | The Circle USDC and EURC snapshot: supply, peg, and the latest on-chain events, read from the contracts | $0.02 |

Each skill folder is self-contained and follows the Bankr SKILL.md format:
frontmatter (name, description, tags, and the packages the skill needs),
the agent instructions, a `catalog.json` for the Bankr catalog, a
`references/` note with the resource catalogue, and a `scripts/` helper
that makes the paid call.

## Install a skill into Bankr

Ask Bankr in chat:

```
install the blockchainiq-brief skill from https://github.com/1OF1Research/blockchainiq-bankr-skills/tree/main/blockchainiq-brief
```

(and likewise for `blockchainiq-network` and `blockchainiq-stablecoins`).

## Prove a paid call from a clean clone

```sh
npm install

# Unpaid first — the 402 price terms and the free sample, no wallet:
node blockchainiq-brief/scripts/paid-call.mjs --dry

# The paid call ($0.01). Use a dedicated wallet with a small USDC balance
# on Base; the key stays in this process's environment and is never sent
# anywhere — the x402 client signs the payment authorization locally.
WALLET_PRIVATE_KEY=0x... node blockchainiq-brief/scripts/paid-call.mjs
```

The script prints the brief as JSON and the settlement line: the
transaction hash, the network, and the paying address. Error responses are
never charged.

## Tests

```sh
npm test
```

Offline validation of the package shape: every skill's frontmatter,
catalog entry, and helper script, checked against the Bankr format — no
network, no wallet, no payment.

## How it is built

- Payments use Coinbase's official x402 client packages — `@x402/fetch`,
  `@x402/evm`, `@x402/core`, pinned at 2.26.0 — with a viem signer.
- The payment is an EIP-3009 authorization signed locally; the wallet needs
  USDC on Base and no ETH, since settlement is submitted by the facilitator.
- Market data and analysis, not investment advice.

## License

MIT — see `LICENSE`.
