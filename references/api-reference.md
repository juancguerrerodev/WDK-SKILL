# WDK API Reference

Complete API reference for the Wallet Development Kit.

## Core Classes

### WDK

The main entry point for WDK.

```typescript
import { WDK } from '@tetherto/wdk';

const wdk = new WDK(seed: string);
```

#### Constructor

| Parameter | Type | Description |
|-----------|------|-------------|
| `seed` | `string` | 12-word BIP39 mnemonic seed phrase |

#### Methods

##### `registerWallet(name, manager, config)`

Register a blockchain wallet.

```typescript
wdk.registerWallet('ethereum', WalletManagerEvm, {
  rpcUrl: 'https://eth.llamarpc.com',
  chainId: 1,
});
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `name` | `string` | Unique identifier for this wallet |
| `manager` | `WalletManager` | Wallet manager class |
| `config` | `object` | Configuration options |

Returns: `WDK` (for chaining)

##### `registerProtocol(name, protocol, config)`

Register a protocol service (swap, bridge, lending).

```typescript
wdk.registerProtocol('paraswap', SwapProtocolParaswap, {});
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `name` | `string` | Unique identifier for this protocol |
| `protocol` | `Protocol` | Protocol class |
| `config` | `object` | Configuration options |

Returns: `WDK` (for chaining)

##### `registerMiddleware(middleware)`

Attach custom middleware to accounts.

```typescript
wdk.registerMiddleware(myMiddleware);
```

Returns: `WDK` (for chaining)

##### `getAccount(wallet, index)`

Get an account by wallet name and index.

```typescript
const account = await wdk.getAccount('ethereum', 0);
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `wallet` | `string` | Registered wallet name |
| `index` | `number` | Account index (0-based) |

Returns: `Promise<Account>`

##### `getAccountByPath(wallet, path)`

Get an account by BIP32 derivation path.

```typescript
const account = await wdk.getAccountByPath('ton', "1'/2/3");
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `wallet` | `string` | Registered wallet name |
| `path` | `string` | BIP32 derivation path |

Returns: `Promise<Account>`

##### `getFeeRates(wallet)`

Get current network fee rates.

```typescript
const fees = await wdk.getFeeRates('ethereum');
```

Returns: `Promise<FeeRates>`

---

### Account

Represents a single blockchain account.

#### Methods

##### `getAddress()`

Get the account's public address.

```typescript
const address = await account.getAddress();
```

Returns: `Promise<string>`

##### `getBalance()`

Get the account's native token balance.

```typescript
const balance = await account.getBalance();
```

Returns: `Promise<string>` (in smallest unit, e.g., wei)

##### `sendTransaction(params)`

Send a transaction.

```typescript
const txHash = await account.sendTransaction({
  to: '0xRecipient...',
  value: '1000000000000000000', // 1 ETH in wei
  data: '0x...', // Optional: contract call data
  gasLimit: '21000', // Optional
  gasPrice: '20000000000', // Optional
});
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `to` | `string` | Recipient address |
| `value` | `string` | Amount in smallest unit |
| `data` | `string?` | Contract call data (optional) |
| `gasLimit` | `string?` | Gas limit (optional) |
| `gasPrice` | `string?` | Gas price (optional) |

Returns: `Promise<string>` (transaction hash)

##### `getSwapProtocol(name)`

Get a registered swap protocol.

```typescript
const swap = account.getSwapProtocol('paraswap');
```

Returns: `SwapProtocol`

##### `getBridgeProtocol(name)`

Get a registered bridge protocol.

```typescript
const bridge = account.getBridgeProtocol('usdt0');
```

Returns: `BridgeProtocol`

##### `getLendingProtocol(name)`

Get a registered lending protocol.

```typescript
const lending = account.getLendingProtocol('aave');
```

Returns: `LendingProtocol`

---

## Wallet Managers

### WalletManagerEvm

For Ethereum-compatible chains (Ethereum, Polygon, Arbitrum, etc.)

```typescript
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

wdk.registerWallet('ethereum', WalletManagerEvm, {
  rpcUrl: 'https://eth.llamarpc.com',
  chainId: 1,
});
```

#### Config Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `rpcUrl` | `string` | Yes | RPC endpoint URL |
| `chainId` | `number` | No | Chain ID (auto-detected if omitted) |

### WalletManagerTon

For TON blockchain.

```typescript
import { WalletManagerTon } from '@tetherto/wdk-wallet-ton';

wdk.registerWallet('ton', WalletManagerTon, {
  rpcUrl: 'https://toncenter.com/api/v2',
});
```

### WalletManagerBtc

For Bitcoin.

```typescript
import { WalletManagerBtc } from '@tetherto/wdk-wallet-btc';

wdk.registerWallet('bitcoin', WalletManagerBtc, {
  network: 'mainnet', // or 'testnet'
});
```

### WalletManagerTron

For TRON.

```typescript
import { WalletManagerTron } from '@tetherto/wdk-wallet-tron';

wdk.registerWallet('tron', WalletManagerTron, {
  fullNode: 'https://api.trongrid.io',
});
```

### WalletManagerSol

For Solana.

```typescript
import { WalletManagerSol } from '@tetherto/wdk-wallet-sol';

wdk.registerWallet('solana', WalletManagerSol, {
  rpcUrl: 'https://api.mainnet-beta.solana.com',
});
```

---

## Protocols

### SwapProtocolParaswap

Token swap via ParaSwap.

```typescript
import { SwapProtocolParaswap } from '@tetherto/wdk-swap-paraswap';

wdk.registerProtocol('paraswap', SwapProtocolParaswap, {
  apiKey: 'optional_api_key',
});

const swap = account.getSwapProtocol('paraswap');

await swap.swap({
  srcToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
  destToken: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
  amount: '1000000000', // 1000 USDC
  slippage: 1, // 1%
});
```

### BridgeProtocolUSDT0

Cross-chain bridge via USDT0.

```typescript
import { BridgeProtocolUSDT0 } from '@tetherto/wdk-bridge-usdt0';

wdk.registerProtocol('usdt0', BridgeProtocolUSDT0, {});

const bridge = account.getBridgeProtocol('usdt0');

await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000',
  recipient: '0xRecipientOnPolygon...',
});
```

### LendingProtocolAave

DeFi lending via Aave.

```typescript
import { LendingProtocolAave } from '@tetherto/wdk-lending-aave';

wdk.registerProtocol('aave', LendingProtocolAave, {
  poolAddress: '0x...',
});

const lending = account.getLendingProtocol('aave');

// Supply assets
await lending.supply({
  asset: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
  amount: '1000000000',
});

// Borrow assets
await lending.borrow({
  asset: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
  amount: '500000000',
});

// Repay
await lending.repay({
  asset: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  amount: '500000000',
});

// Withdraw
await lending.withdraw({
  asset: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  amount: '1000000000',
});
```

---

## Error Handling

WDK throws descriptive errors. Always wrap operations in try/catch:

```typescript
try {
  await account.sendTransaction({ to, value });
} catch (error) {
  if (error.code === 'INSUFFICIENT_FUNDS') {
    console.log('Not enough balance');
  } else if (error.code === 'NETWORK_ERROR') {
    console.log('Network unreachable');
  } else {
    console.log('Transaction failed:', error.message);
  }
}
```

---

## TypeScript Support

WDK is written in TypeScript and provides full type definitions:

```typescript
import { WDK, Account, FeeRates } from '@tetherto/wdk';
import type { TransactionParams, SwapParams } from '@tetherto/wdk';
```
