# Transaction Operations

Guide for sending transactions with WDK.

## Basic Transaction

### Send Native Token (ETH, MATIC, etc.)

```typescript
const account = await wdk.getAccount('ethereum', 0);

const txHash = await account.sendTransaction({
  to: '0xRecipientAddress...',
  value: '1000000000000000000', // 1 ETH in wei
});

console.log('Transaction hash:', txHash);
```

### Send with Custom Gas

```typescript
const txHash = await account.sendTransaction({
  to: '0xRecipientAddress...',
  value: '1000000000000000000',
  gasLimit: '21000',
  gasPrice: '20000000000', // 20 gwei
});
```

### Send with EIP-1559 (Type 2)

```typescript
const txHash = await account.sendTransaction({
  to: '0xRecipientAddress...',
  value: '1000000000000000000',
  gasLimit: '21000',
  maxFeePerGas: '30000000000', // 30 gwei
  maxPriorityFeePerGas: '2000000000', // 2 gwei
});
```

## Token Transfers

### ERC-20 Token Transfer

```typescript
const tokenAddress = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'; // USDC
const recipientAddress = '0xRecipient...';
const amount = '1000000000'; // 1000 USDC (6 decimals)

// Encode the transfer function call
const data = encodeTransfer(recipientAddress, amount);

const txHash = await account.sendTransaction({
  to: tokenAddress,
  value: '0',
  data: data,
});
```

### Using ethers.js for Encoding

```typescript
import { ethers } from 'ethers';

const erc20Interface = new ethers.Interface([
  'function transfer(address to, uint256 amount)',
]);

const data = erc20Interface.encodeFunctionData('transfer', [
  recipientAddress,
  amount,
]);

const txHash = await account.sendTransaction({
  to: tokenAddress,
  value: '0',
  data: data,
});
```

## Gas Estimation

### Get Current Fee Rates

```typescript
const feeRates = await wdk.getFeeRates('ethereum');
console.log('Fee rates:', feeRates);
// {
//   slow: { gasPrice: '15000000000' },
//   medium: { gasPrice: '20000000000' },
//   fast: { gasPrice: '30000000000' }
// }
```

### Estimate Gas for Transaction

```typescript
const gasEstimate = await account.estimateGas({
  to: '0xRecipient...',
  value: '1000000000000000000',
  data: '0x...',
});

console.log('Estimated gas:', gasEstimate);
```

## Transaction Status

### Wait for Confirmation

```typescript
const txHash = await account.sendTransaction({
  to: '0xRecipient...',
  value: '1000000000000000000',
});

// Wait for transaction to be mined
const receipt = await account.waitForTransaction(txHash);
console.log('Transaction mined in block:', receipt.blockNumber);
console.log('Status:', receipt.status === 1 ? 'Success' : 'Failed');
```

### Check Transaction Status

```typescript
const receipt = await account.getTransactionReceipt(txHash);

if (receipt === null) {
  console.log('Transaction pending...');
} else if (receipt.status === 1) {
  console.log('Transaction successful');
} else {
  console.log('Transaction failed');
}
```

## Chain-Specific Transactions

### TON

```typescript
const account = await wdk.getAccount('ton', 0);

const txHash = await account.sendTransaction({
  to: 'EQD...', // TON address format
  value: '1000000000', // 1 TON in nanotons
  message: 'Hello', // Optional message
});
```

### Bitcoin

```typescript
const account = await wdk.getAccount('bitcoin', 0);

const txHash = await account.sendTransaction({
  to: 'bc1q...', // Bitcoin address
  value: '100000', // Amount in satoshis
  feeRate: 10, // sat/vB
});
```

### TRON

```typescript
const account = await wdk.getAccount('tron', 0);

const txHash = await account.sendTransaction({
  to: 'T...', // TRON address
  value: '1000000', // Amount in SUN (1 TRX = 1,000,000 SUN)
});
```

## Batch Transactions

### Send Multiple Transactions

```typescript
const recipients = [
  { to: '0xAddr1...', value: '1000000000000000000' },
  { to: '0xAddr2...', value: '2000000000000000000' },
  { to: '0xAddr3...', value: '3000000000000000000' },
];

for (const tx of recipients) {
  const txHash = await account.sendTransaction(tx);
  console.log(`Sent to ${tx.to}: ${txHash}`);
  // Wait for each to be mined before sending next
  await account.waitForTransaction(txHash);
}
```

## Error Handling

```typescript
try {
  const txHash = await account.sendTransaction({
    to: '0xRecipient...',
    value: '1000000000000000000',
  });
} catch (error) {
  switch (error.code) {
    case 'INSUFFICIENT_FUNDS':
      console.error('Not enough balance for transaction + gas');
      break;
    case 'NONCE_TOO_LOW':
      console.error('Transaction nonce conflict');
      break;
    case 'GAS_LIMIT_EXCEEDED':
      console.error('Transaction would exceed block gas limit');
      break;
    case 'NETWORK_ERROR':
      console.error('Network connection failed');
      break;
    case 'REJECTED':
      console.error('Transaction rejected by network');
      break;
    default:
      console.error('Transaction failed:', error.message);
  }
}
```

## Transaction Utilities

### Convert Units

```typescript
// ETH to Wei
function toWei(eth: string): string {
  return (parseFloat(eth) * 1e18).toString();
}

// Wei to ETH
function fromWei(wei: string): string {
  return (parseFloat(wei) / 1e18).toString();
}

// Gwei to Wei
function gweiToWei(gwei: string): string {
  return (parseFloat(gwei) * 1e9).toString();
}
```

### Validate Address

```typescript
function isValidAddress(address: string, chain: string): boolean {
  switch (chain) {
    case 'ethereum':
    case 'polygon':
    case 'arbitrum':
      return /^0x[a-fA-F0-9]{40}$/.test(address);
    case 'bitcoin':
      return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(address);
    case 'ton':
      return /^(EQ|UQ)[a-zA-Z0-9_-]{46}$/.test(address);
    default:
      return false;
  }
}
```
