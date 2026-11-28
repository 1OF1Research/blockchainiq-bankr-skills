# Blockchain IQ x402 catalogue — the parts this package uses

Full catalogue (free to read): https://www.blockchainiq.co/api/x402/v1

All prices are per call, paid in USDC. The API accepts payment on Base
(eip155:8453) and on Solana; this package pays on Base. Error responses are
never charged.

| Resource | Path | Price |
| --- | --- | --- |
| Free sample (Bitcoin network activity, latest day) | `/sample` | free |
| Market brief | `/brief` | $0.01 |
| Stablecoin snapshot (USDC and EURC) | `/stablecoins` | $0.02 |
| Stablecoin control events | `/stablecoins/events` | $0.02 |
| Stablecoin daily history | `/stablecoins/history` | $0.02 |
| Market cap | `/market-cap` | $0.02 |
| Network activity, one chain | `/network/{chain}` | $0.03 |
| Economic and crypto calendar | `/calendar` | $0.03 |
| US macro indicators | `/macro` | $0.05 |
| Event risk | `/event-risk` | $0.05 |

Payment shape: an unpaid request returns HTTP 402 with a PAYMENT-REQUIRED
header carrying the accepts list (network, amount in USDC micro-units,
asset, payTo). The client signs an EIP-3009 authorization locally and
retries; the settled response carries a PAYMENT-RESPONSE header whose
base64 JSON holds the transaction hash, network, and payer.

Prices read from the live catalogue on 2026-11-28; read the catalogue again
before quoting a price, since the seller can change it.
