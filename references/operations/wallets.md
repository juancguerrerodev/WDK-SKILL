# Wallet Operations

Guide for creating and managing wallets with WDK.

## Creating a Wallet

### Generate New Seed Phrase

```typescript
import { generateMnemonic } from 'bip39';

// Generate a new 12-word seed phrase
const seed = generateMnemonic();
console.log('New seed:', seed);
// Store securely!
```

### Initialize WDK with Seed

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
  });
```

## Account Derivation

### By Index

WDK uses BIP44 standard derivation. Account index 0 is the first account.

```typescript
// Get first account (index 0)
const account0 = await wdk.getAccount('ethereum', 0);

// Get second account (index 1)
const account1 = await wdk.getAccount('ethereum', 1);

// Get any account by index
const account99 = await wdk.getAccount('ethereum', 99);
```

### By Derivation Path

For advanced use cases, specify a custom BIP32 path:

```typescript
// Custom derivation path
const account = await wdk.getAccountByPath('ethereum', "44'/60'/0'/0/0");

// TON uses different paths
const tonAccount = await wdk.getAccountByPath('ton', "1'/2/3");
```

## Account Information

### Get Address

```typescript
const account = await wdk.getAccount('ethereum', 0);
const address = await account.getAddress();
console.log('Address:', address);
// 0x742d35Cc6634C0532925a3b844Bc9e7595f...
```

### Get Balance

```typescript
const balance = await account.getBalance();
console.log('Balance (wei):', balance);
// 1000000000000000000 (1 ETH)

// For human-readable format:
const ethBalance = parseFloat(balance) / 1e18;
console.log('Balance (ETH):', ethBalance);
```

### Get Token Balance (ERC-20)

```typescript
const tokenAddress = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'; // USDC
const tokenBalance = await account.getTokenBalance(tokenAddress);
console.log('USDC Balance:', tokenBalance);
```

## Multi-Chain Wallets

Register multiple chains and access them:

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { WalletManagerTon } from '@tetherto/wdk-wallet-ton';
import { WalletManagerBtc } from '@tetherto/wdk-wallet-btc';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
    chainId: 1,
  })
  .registerWallet('polygon', WalletManagerEvm, {
    rpcUrl: 'https://polygon.llamarpc.com',
    chainId: 137,
  })
  .registerWallet('arbitrum', WalletManagerEvm, {
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    chainId: 42161,
  })
  .registerWallet('ton', WalletManagerTon, {
    rpcUrl: 'https://toncenter.com/api/v2',
  })
  .registerWallet('bitcoin', WalletManagerBtc, {
    network: 'mainnet',
  });

// Access each chain
const ethAccount = await wdk.getAccount('ethereum', 0);
const polygonAccount = await wdk.getAccount('polygon', 0);
const tonAccount = await wdk.getAccount('ton', 0);
const btcAccount = await wdk.getAccount('bitcoin', 0);
```

## Wallet Information by Chain

### Ethereum/EVM Chains

```typescript
const account = await wdk.getAccount('ethereum', 0);

// Get address (0x format)
const address = await account.getAddress();

// Get balance in wei
const balance = await account.getBalance();

// Get transaction count (nonce)
const nonce = await account.getTransactionCount();
```

### TON

```typescript
const account = await wdk.getAccount('ton', 0);

// Get address (TON format)
const address = await account.getAddress();

// Get balance in nanotons
const balance = await account.getBalance();
```

### Bitcoin

```typescript
const account = await wdk.getAccount('bitcoin', 0);

// Get address
const address = await account.getAddress();

// Get balance in satoshis
const balance = await account.getBalance();

// Get UTXOs
const utxos = await account.getUtxos();
```

## Best Practices

### Secure Seed Storage

```typescript
// Node.js - Use environment variables
const seed = process.env.WALLET_SEED;

// React Native - Use secure store
import * as SecureStore from 'expo-secure-store';
const seed = await SecureStore.getItemAsync('wallet_seed');

// Browser - Use encrypted storage (not localStorage!)
// Consider using a password-encrypted storage solution
```

### Account Caching

```typescript
class WalletManager {
  private wdk: WDK;
  private accountCache: Map<string, any> = new Map();

  constructor(seed: string) {
    this.wdk = new WDK(seed)
      .registerWallet('ethereum', WalletManagerEvm, { rpcUrl: '...' });
  }

  async getAccount(chain: string, index: number) {
    const key = `${chain}:${index}`;
    if (!this.accountCache.has(key)) {
      const account = await this.wdk.getAccount(chain, index);
      this.accountCache.set(key, account);
    }
    return this.accountCache.get(key);
  }
}
```

### Error Handling

```typescript
try {
  const account = await wdk.getAccount('ethereum', 0);
  const balance = await account.getBalance();
} catch (error) {
  if (error.code === 'NETWORK_ERROR') {
    console.error('Network unreachable');
  } else if (error.code === 'INVALID_SEED') {
    console.error('Invalid seed phrase');
  } else {
    console.error('Unexpected error:', error);
  }
}
```
