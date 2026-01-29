# WDK for Node.js

Guide for using WDK in Node.js and TypeScript server applications.

## Installation

```bash
npm install @tetherto/wdk @tetherto/wdk-wallet-evm
```

## Basic Setup

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import 'dotenv/config';

const wdk = new WDK(process.env.WALLET_SEED!)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: process.env.ETH_RPC_URL || 'https://eth.llamarpc.com',
  });

async function main() {
  const account = await wdk.getAccount('ethereum', 0);
  console.log('Address:', await account.getAddress());
}

main();
```

## Express.js Integration

```typescript
// src/services/wallet.service.ts
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

class WalletService {
  private wdk: WDK;

  constructor(seed: string) {
    this.wdk = new WDK(seed)
      .registerWallet('ethereum', WalletManagerEvm, {
        rpcUrl: process.env.ETH_RPC_URL!,
      });
  }

  async getBalance(accountIndex: number): Promise<string> {
    const account = await this.wdk.getAccount('ethereum', accountIndex);
    return account.getBalance();
  }

  async sendTransaction(
    accountIndex: number,
    to: string,
    value: string
  ): Promise<string> {
    const account = await this.wdk.getAccount('ethereum', accountIndex);
    return account.sendTransaction({ to, value });
  }
}

export const walletService = new WalletService(process.env.WALLET_SEED!);
```

```typescript
// src/routes/wallet.routes.ts
import { Router } from 'express';
import { walletService } from '../services/wallet.service';

const router = Router();

router.get('/balance/:index', async (req, res) => {
  try {
    const balance = await walletService.getBalance(parseInt(req.params.index));
    res.json({ balance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/send', async (req, res) => {
  try {
    const { accountIndex, to, value } = req.body;
    const txHash = await walletService.sendTransaction(accountIndex, to, value);
    res.json({ txHash });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
```

## Fastify Integration

```typescript
import Fastify from 'fastify';
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

const fastify = Fastify({ logger: true });

const wdk = new WDK(process.env.WALLET_SEED!)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: process.env.ETH_RPC_URL!,
  });

fastify.get('/balance/:index', async (request) => {
  const { index } = request.params as { index: string };
  const account = await wdk.getAccount('ethereum', parseInt(index));
  const balance = await account.getBalance();
  return { balance };
});

fastify.listen({ port: 3000 });
```

## CLI Application

```typescript
#!/usr/bin/env node
import { Command } from 'commander';
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

const program = new Command();

program
  .name('my-wallet')
  .description('CLI wallet powered by WDK')
  .version('1.0.0');

program
  .command('balance')
  .description('Get wallet balance')
  .option('-i, --index <number>', 'Account index', '0')
  .action(async (options) => {
    const wdk = new WDK(process.env.WALLET_SEED!)
      .registerWallet('ethereum', WalletManagerEvm, {
        rpcUrl: process.env.ETH_RPC_URL!,
      });

    const account = await wdk.getAccount('ethereum', parseInt(options.index));
    const balance = await account.getBalance();
    console.log(`Balance: ${balance} wei`);
  });

program
  .command('send')
  .description('Send transaction')
  .requiredOption('-t, --to <address>', 'Recipient address')
  .requiredOption('-v, --value <amount>', 'Amount in wei')
  .option('-i, --index <number>', 'Account index', '0')
  .action(async (options) => {
    const wdk = new WDK(process.env.WALLET_SEED!)
      .registerWallet('ethereum', WalletManagerEvm, {
        rpcUrl: process.env.ETH_RPC_URL!,
      });

    const account = await wdk.getAccount('ethereum', parseInt(options.index));
    const txHash = await account.sendTransaction({
      to: options.to,
      value: options.value,
    });
    console.log(`Transaction sent: ${txHash}`);
  });

program.parse();
```

## Environment Configuration

```bash
# .env
WALLET_SEED=your twelve word seed phrase here

# Ethereum
ETH_RPC_URL=https://eth.llamarpc.com

# Polygon
POLYGON_RPC_URL=https://polygon.llamarpc.com

# Other chains...
```

## Best Practices

1. **Use a service layer** - Encapsulate WDK logic in service classes
2. **Singleton pattern** - Create WDK instance once, reuse across requests
3. **Error handling** - Always catch and handle errors appropriately
4. **Validation** - Validate addresses and amounts before transactions
5. **Logging** - Log all transactions for audit trails
6. **Rate limiting** - Implement rate limits on transaction endpoints
