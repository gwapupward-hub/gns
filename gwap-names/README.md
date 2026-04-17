# GWAP Name Service (GNS)

On-chain identity layer for the GWAP ecosystem. Register human-readable `.gwap` names that resolve to Solana wallets across GwapScore, GwapSpot, DIMI, and every protocol that CPIs in.

---

## Monorepo Structure

```
gwap-names/
├── programs/gwap-names/   Anchor/Rust program (7 instructions, 12 errors)
├── sdk/                   @gwap/names-sdk — TypeScript client + PDA utils
├── api/                   NestJS backend — REST API + Helius indexer
└── frontend/              Next.js 14 — brutalist terminal UI
```

---

## Prerequisites

- Node.js >= 18
- pnpm >= 8
- Rust + Solana CLI + Anchor CLI
- PostgreSQL (for API)

---

## Setup

```bash
pnpm install
```

### Environment

**API** — copy `api/.env.example` to `api/.env` and fill in:
```
SOLANA_RPC_URL=https://api.devnet.solana.com
DATABASE_URL=postgresql://postgres:password@localhost:5432/gwap_names
GNS_PROGRAM_ID=<your deployed program ID>
PINATA_JWT=<optional — blank uses local CDN>
```

**Frontend** — copy `frontend/.env.local.example` to `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
```

---

## ⚠️ Before Deploying — 5 Required Steps

### 1. Generate your program ID
```bash
cd programs/gwap-names
anchor keys generate
```
Replace `GNS1111111111111111111111111111111111111111` in:
- `programs/gwap-names/src/lib.rs` → `declare_id!(...)`
- `programs/gwap-names/Anchor.toml` → `[programs.devnet]`
- `sdk/src/constants.ts`
- `api/.env` → `GNS_PROGRAM_ID`
- `frontend/.env.local` (if needed)

### 2. Build & test the Anchor program
```bash
anchor build
anchor test --provider.cluster devnet
```

### 3. Deploy to devnet
```bash
solana config set --url devnet
solana airdrop 2
anchor deploy --provider.cluster devnet
```

### 4. Initialize the registry
After deploy, call `initialize_registry` once via the SDK or a script:
```ts
import { GnsClient } from "@gwap/names-sdk";
// Use your authority keypair to init the registry PDA
```

### 5. Configure Helius webhook
After devnet deploy, create a webhook at https://dev.helius.xyz pointing to:
```
POST https://your-api.com/indexer/webhook
```
Set `HELIUS_WEBHOOK_SECRET` in your API env.

---

## Development

```bash
# All packages in parallel
pnpm dev

# Individual
pnpm --filter @gwap/names-api dev
pnpm --filter @gwap/names-frontend dev
```

---

## Deployment

| Package  | Platform        |
|----------|-----------------|
| API      | Railway / Render |
| Frontend | Vercel          |
| Program  | Solana devnet → mainnet |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/names/resolve/:name` | Resolve name → record |
| GET | `/names/available/:name` | Check availability |
| GET | `/names/search?q=` | Search names |
| GET | `/names/owner/:wallet` | Names by wallet |
| GET | `/names/primary/:wallet` | Primary name |
| POST | `/names/register/tx` | Build unsigned register tx |
| POST | `/metadata` | Upload metadata to IPFS |
| POST | `/indexer/webhook` | Helius webhook receiver |

---

## SDK Usage

```ts
import { GnsClient } from "@gwap/names-sdk";
import { Connection } from "@solana/web3.js";

const client = new GnsClient(new Connection("https://api.devnet.solana.com"));

// Resolve name → wallet
const record = await client.resolve("papi");

// Reverse resolve wallet → primary name
const name = await client.reverseResolve(wallet);

// Check availability
const available = await client.isAvailable("papi");

// Build register instruction (for server-side tx construction)
const ix = await client.buildRegisterNameIx({ name, owner, metadataUri });
```

---

## Program Instructions

| Instruction | Description |
|-------------|-------------|
| `initialize_registry` | One-time setup — sets fee + treasury |
| `register_name` | Mint a name, pay fee, init PDAs |
| `transfer_name` | Atomic owner swap + reverse record update |
| `update_metadata` | Update IPFS URI on existing name |
| `set_primary_name` | Set which name resolves from wallet |
| `release_name` | Close accounts, reclaim rent |
| `update_registry_config` | Authority-gated fee/treasury update |

---

Built by Papi Gwap · GWAP Ecosystem · Grind With A Purpose
