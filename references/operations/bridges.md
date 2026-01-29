# Cross-Chain Bridge Operations

Guide for bridging assets across chains with WDK via USDT0.

## Setup

### Install Bridge Module

```bash
npm install @tetherto/wdk-bridge-usdt0
```

### Register Protocol

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { BridgeProtocolUSDT0 } from '@tetherto/wdk-bridge-usdt0';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
    chainId: 1,
  })
  .registerWallet('polygon', WalletManagerEvm, {
    rpcUrl: 'https://polygon.llamarpc.com',
    chainId: 137,
  })
  .registerProtocol('usdt0', BridgeProtocolUSDT0, {});
```

## Basic Bridge

### Bridge Assets to Another Chain

```typescript
const account = await wdk.getAccount('ethereum', 0);
const bridge = account.getBridgeProtocol('usdt0');

// Bridge 1000 USDT from Ethereum to Polygon
const txHash = await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000', // 1000 USDT (6 decimals)
  recipient: await account.getAddress(), // Same address on destination
});

console.log('Bridge transaction:', txHash);
```

### Bridge to Different Recipient

```typescript
const txHash = await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000',
  recipient: '0xDifferentAddress...', // Different address on Polygon
});
```

## Supported Chains

| Chain | Chain ID | Supported |
|-------|----------|-----------|
| Ethereum | 1 | Yes |
| Polygon | 137 | Yes |
| Arbitrum | 42161 | Yes |
| Optimism | 10 | Yes |
| BSC | 56 | Yes |
| Avalanche | 43114 | Yes |

## Get Bridge Quote

### Estimate Fees and Time

```typescript
const quote = await bridge.getQuote({
  destChain: 'polygon',
  amount: '1000000000',
});

console.log('Bridge quote:');
console.log('  Amount:', quote.amount);
console.log('  Fee:', quote.fee);
console.log('  Receive:', quote.receiveAmount);
console.log('  Estimated time:', quote.estimatedTime, 'minutes');
```

## Check Bridge Status

### Track Cross-Chain Transfer

```typescript
// After initiating bridge
const txHash = await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000',
  recipient: recipientAddress,
});

// Check status
const status = await bridge.getBridgeStatus(txHash);

console.log('Bridge status:', status.state);
// 'pending' | 'processing' | 'completed' | 'failed'

console.log('Source chain confirmed:', status.sourceConfirmed);
console.log('Destination chain confirmed:', status.destConfirmed);

if (status.destTxHash) {
  console.log('Destination tx:', status.destTxHash);
}
```

### Poll for Completion

```typescript
async function waitForBridge(txHash: string): Promise<void> {
  while (true) {
    const status = await bridge.getBridgeStatus(txHash);

    if (status.state === 'completed') {
      console.log('Bridge completed!');
      console.log('Destination tx:', status.destTxHash);
      return;
    }

    if (status.state === 'failed') {
      throw new Error('Bridge failed: ' + status.error);
    }

    console.log('Bridge status:', status.state);
    await new Promise(resolve => setTimeout(resolve, 30000)); // Wait 30s
  }
}
```

## Token Approval

### Approve USDT for Bridge

```typescript
// Check current allowance
const allowance = await bridge.getAllowance();

if (BigInt(allowance) < BigInt(amount)) {
  // Approve bridge contract
  const approveTx = await bridge.approve();
  console.log('Approval tx:', approveTx);

  // Wait for confirmation
  await account.waitForTransaction(approveTx);
}

// Now bridge
const bridgeTx = await bridge.bridge({
  destChain: 'polygon',
  amount: amount,
  recipient: recipient,
});
```

## Bridge from Different Chains

### Polygon to Ethereum

```typescript
const polygonAccount = await wdk.getAccount('polygon', 0);
const bridge = polygonAccount.getBridgeProtocol('usdt0');

const txHash = await bridge.bridge({
  destChain: 'ethereum',
  amount: '1000000000',
  recipient: await polygonAccount.getAddress(),
});
```

### Arbitrum to Polygon

```typescript
const arbAccount = await wdk.getAccount('arbitrum', 0);
const bridge = arbAccount.getBridgeProtocol('usdt0');

const txHash = await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000',
  recipient: recipientAddress,
});
```

## Error Handling

```typescript
try {
  const txHash = await bridge.bridge({
    destChain: 'polygon',
    amount: '1000000000',
    recipient: recipientAddress,
  });
} catch (error) {
  switch (error.code) {
    case 'INSUFFICIENT_BALANCE':
      console.error('Not enough USDT to bridge');
      break;
    case 'INSUFFICIENT_ALLOWANCE':
      console.error('USDT not approved for bridge');
      break;
    case 'UNSUPPORTED_CHAIN':
      console.error('Destination chain not supported');
      break;
    case 'AMOUNT_TOO_LOW':
      console.error('Bridge amount below minimum');
      break;
    case 'AMOUNT_TOO_HIGH':
      console.error('Bridge amount exceeds maximum');
      break;
    case 'BRIDGE_PAUSED':
      console.error('Bridge is temporarily paused');
      break;
    default:
      console.error('Bridge failed:', error.message);
  }
}
```

## Complete Example

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { BridgeProtocolUSDT0 } from '@tetherto/wdk-bridge-usdt0';

async function bridgeUSDT() {
  // Setup WDK with multiple chains
  const wdk = new WDK(process.env.WALLET_SEED!)
    .registerWallet('ethereum', WalletManagerEvm, {
      rpcUrl: process.env.ETH_RPC_URL!,
      chainId: 1,
    })
    .registerWallet('polygon', WalletManagerEvm, {
      rpcUrl: process.env.POLYGON_RPC_URL!,
      chainId: 137,
    })
    .registerProtocol('usdt0', BridgeProtocolUSDT0, {});

  // Get Ethereum account
  const ethAccount = await wdk.getAccount('ethereum', 0);
  const bridge = ethAccount.getBridgeProtocol('usdt0');
  const myAddress = await ethAccount.getAddress();

  console.log('Bridging from:', myAddress);

  // 1. Get quote
  const quote = await bridge.getQuote({
    destChain: 'polygon',
    amount: '1000000000', // 1000 USDT
  });

  console.log('Quote:');
  console.log('  Send: 1000 USDT');
  console.log('  Fee:', quote.fee);
  console.log('  Receive:', quote.receiveAmount);
  console.log('  Time:', quote.estimatedTime, 'min');

  // 2. Check and approve
  const allowance = await bridge.getAllowance();
  if (BigInt(allowance) < BigInt('1000000000')) {
    console.log('Approving USDT...');
    const approveTx = await bridge.approve();
    await ethAccount.waitForTransaction(approveTx);
    console.log('Approved');
  }

  // 3. Execute bridge
  console.log('Bridging...');
  const txHash = await bridge.bridge({
    destChain: 'polygon',
    amount: '1000000000',
    recipient: myAddress,
  });

  console.log('Bridge initiated:', txHash);

  // 4. Wait for completion
  console.log('Waiting for bridge completion...');
  while (true) {
    const status = await bridge.getBridgeStatus(txHash);

    if (status.state === 'completed') {
      console.log('Bridge complete!');
      console.log('Polygon tx:', status.destTxHash);
      break;
    }

    if (status.state === 'failed') {
      throw new Error('Bridge failed');
    }

    console.log('Status:', status.state);
    await new Promise(r => setTimeout(r, 30000));
  }

  // 5. Check balance on Polygon
  const polygonAccount = await wdk.getAccount('polygon', 0);
  const balance = await polygonAccount.getBalance();
  console.log('Polygon USDT balance:', balance);
}

bridgeUSDT().catch(console.error);
```

## Best Practices

1. **Always get a quote first** - Check fees and times before bridging
2. **Verify recipient address** - Double-check the destination address
3. **Monitor the transfer** - Track status until completion
4. **Handle failures gracefully** - Bridge operations can fail for various reasons
5. **Consider gas on destination** - Ensure you have gas on the destination chain
