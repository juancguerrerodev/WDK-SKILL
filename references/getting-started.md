# Getting Started with WDK

This guide walks you through setting up Tether's Wallet Development Kit (WDK) from scratch.

## Prerequisites

- Node.js 18 or higher
- npm, yarn, or pnpm
- Basic understanding of async/await in JavaScript

## Step 1: Create a New Project

```bash
# Create a new directory
mkdir my-wallet-app
cd my-wallet-app

# Initialize npm
npm init -y

# Initialize TypeScript (recommended)
npm install typescript ts-node @types/node
npx tsc --init
```

## Step 2: Install WDK

Install the core WDK package and the wallet modules you need:

```bash
# Core package
npm install @tetherto/wdk

# Wallet modules (install what you need)
npm install @tetherto/wdk-wallet-evm    # Ethereum, Polygon, Arbitrum
npm install @tetherto/wdk-wallet-ton    # TON
npm install @tetherto/wdk-wallet-btc    # Bitcoin
npm install @tetherto/wdk-wallet-tron   # TRON
npm install @tetherto/wdk-wallet-sol    # Solana
```

## Step 3: Create Your First Wallet

Create a file called `index.ts`:

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

async function main() {
  // Initialize with a 12-word seed phrase
  // IMPORTANT: Never hardcode this in production!
  const seed = process.env.WALLET_SEED || 'your twelve word seed phrase goes here for testing only';

  // Create WDK instance and register wallets
  const wdk = new WDK(seed)
    .registerWallet('ethereum', WalletManagerEvm, {
      rpcUrl: 'https://eth.llamarpc.com',
      chainId: 1,
    });

  // Get the first Ethereum account
  const account = await wdk.getAccount('ethereum', 0);

  // Get the wallet address
  const address = await account.getAddress();
  console.log('Wallet address:', address);

  // Get the balance
  const balance = await account.getBalance();
  console.log('Balance:', balance);
}

main().catch(console.error);
```

## Step 4: Run Your Wallet

```bash
# Set your seed phrase (use a test seed for development!)
export WALLET_SEED="your test seed phrase here"

# Run with ts-node
npx ts-node index.ts
```

## Step 5: Add More Chains

Extend your wallet to support multiple blockchains:

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { WalletManagerTon } from '@tetherto/wdk-wallet-ton';

const wdk = new WDK(seed)
  // Ethereum mainnet
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
    chainId: 1,
  })
  // Polygon
  .registerWallet('polygon', WalletManagerEvm, {
    rpcUrl: 'https://polygon.llamarpc.com',
    chainId: 137,
  })
  // TON
  .registerWallet('ton', WalletManagerTon, {
    rpcUrl: 'https://toncenter.com/api/v2',
  });

// Now you can access any chain
const ethAccount = await wdk.getAccount('ethereum', 0);
const polygonAccount = await wdk.getAccount('polygon', 0);
const tonAccount = await wdk.getAccount('ton', 0);
```

## Step 6: Add Services (Optional)

Add token swaps, bridges, or lending:

```typescript
import { SwapProtocolParaswap } from '@tetherto/wdk-swap-paraswap';
import { BridgeProtocolUSDT0 } from '@tetherto/wdk-bridge-usdt0';

wdk
  .registerProtocol('paraswap', SwapProtocolParaswap, {})
  .registerProtocol('usdt0', BridgeProtocolUSDT0, {});

// Use services
const account = await wdk.getAccount('ethereum', 0);
const swap = account.getSwapProtocol('paraswap');
const bridge = account.getBridgeProtocol('usdt0');
```

## Environment Variables

Create a `.env` file:

```bash
# Seed phrase (NEVER commit this!)
WALLET_SEED=your twelve word seed phrase

# RPC endpoints
ETH_RPC_URL=https://eth.llamarpc.com
POLYGON_RPC_URL=https://polygon.llamarpc.com
TON_RPC_URL=https://toncenter.com/api/v2

# Optional: API keys for services
PARASWAP_API_KEY=your_api_key
```

Load environment variables:

```typescript
import 'dotenv/config';
// or
import * as dotenv from 'dotenv';
dotenv.config();
```

## Security Best Practices

1. **Never hardcode seed phrases** - Always use environment variables
2. **Use .gitignore** - Add `.env` to your `.gitignore` file
3. **Test on testnets first** - Use Sepolia, Mumbai before mainnet
4. **Validate addresses** - Always validate recipient addresses
5. **Implement spending limits** - Add safeguards in your application

## Next Steps

- Read the [API Reference](./api-reference.md)
- Check [platform-specific guides](./platforms/)
- Learn about [operations](./operations/)

## Resources

- [WDK Documentation](https://docs.wallet.tether.io/)
- [WDK GitHub](https://github.com/tetherto/wdk-core)
- [Discord Community](https://discord.gg/arYXDhHB2w)
