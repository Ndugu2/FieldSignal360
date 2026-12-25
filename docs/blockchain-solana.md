# Solana Proof-of-Origin & Receipt Blueprint

Rather than storing product catalogs, chats, or user profiles on-chain, **FieldSignal 360** keeps day-to-day operations in SQL and reserves **Solana** for tamper-evident trust proofs:

## What Belongs On-Chain vs. Off-Chain

| Data | Storage | Why |
|------|---------|-----|
| Product listings, search, filters, prices | SQL (MySQL / PostgreSQL) | Fast queries, frequent updates, zero gas fees |
| Messages, notifications, crop tasks | SQL + WebSockets | Private & mutable |
| Verified Organic / Quality Certificate hash | **Solana (Memo / PDA)** | Publicly auditable proof that an Admin/NGO verified a batch |
| Completed Escrow / Delivery Receipt hash | **Solana (Memo)** | Dispute-resistant record for exporters, co-ops, and NGOs |

## Minimal Integration Flow (Future Milestone)

1. Farmer lists a crop (`POST /api/products`) → starts `is_method_verified: false`.
2. Admin/NGO approves the batch in `/dashboard/admin`.
3. Backend computes SHA-256 of `{ product_id, farmer, district, harvest_date, farming_method, approved_at }`.
4. Submit a Solana Memo transaction (Devnet first) with that hash using `@solana/web3.js`.
5. Save the returned `tx_signature` in SQL and render a **View On-Chain Proof** badge on `/marketplace`.
