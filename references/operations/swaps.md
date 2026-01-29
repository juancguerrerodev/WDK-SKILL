# Token Swap Operations

Guide for executing token swaps with WDK via ParaSwap.

## Setup

### Install Swap Module

```bash
npm install @tetherto/wdk-swap-paraswap
```

### Register Protocol

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { SwapProtocolParaswap } from '@tetherto/wdk-swap-paraswap';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
  })
  .registerProtocol('paraswap', SwapProtocolParaswap, {
    apiKey: process.env.PARASWAP_API_KEY, // Optional
  });
```

## Basic Swap

### Execute a Swap

```typescript
const account = await wdk.getAccount('ethereum', 0);
const swap = account.getSwapProtocol('paraswap');

// Swap 1000 USDC for USDT
const txHash = await swap.swap({
  srcToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
  destToken: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
  amount: '1000000000', // 1000 USDC (6 decimals)
  slippage: 1, // 1% slippage tolerance
});

console.log('Swap transaction:', txHash);
```

## Get Quote

### Get Swap Rate Before Executing

```typescript
const quote = await swap.getQuote({
  srcToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
  destToken: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
  amount: '1000000000', // 1000 USDC
});

console.log('Expected output:', quote.destAmount);
console.log('Price impact:', quote.priceImpact);
console.log('Gas estimate:', quote.gasEstimate);
```

## Common Token Addresses

### Ethereum Mainnet

```typescript
const TOKENS = {
  // Stablecoins
  USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  DAI: '0x6B175474E89094C44Da98b954EesqfdDFe44fBCbEF',

  // Wrapped tokens
  WETH: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  WBTC: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',

  // Other
  LINK: '0x514910771AF9Ca656af840dff83E8264EcF986CA',
  UNI: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
};
```

### Polygon

```typescript
const POLYGON_TOKENS = {
  USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
  USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
  DAI: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
  WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
  WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
};
```

## Advanced Swap Options

### With Recipient Address

```typescript
const txHash = await swap.swap({
  srcToken: USDC_ADDRESS,
  destToken: USDT_ADDRESS,
  amount: '1000000000',
  slippage: 1,
  recipient: '0xDifferentRecipient...', // Send output to different address
});
```

### With Deadline

```typescript
const txHash = await swap.swap({
  srcToken: USDC_ADDRESS,
  destToken: USDT_ADDRESS,
  amount: '1000000000',
  slippage: 1,
  deadline: Math.floor(Date.now() / 1000) + 600, // 10 minutes
});
```

### Exact Output Swap

```typescript
// Get exactly 1000 USDT, paying whatever USDC is needed
const txHash = await swap.swapExactOutput({
  srcToken: USDC_ADDRESS,
  destToken: USDT_ADDRESS,
  destAmount: '1000000000', // Exact amount to receive
  slippage: 1,
});
```

## Token Approval

### Check Allowance

```typescript
const allowance = await swap.getAllowance(USDC_ADDRESS);
console.log('Current allowance:', allowance);
```

### Approve Token

```typescript
// Approve unlimited spending
const approveTx = await swap.approve(USDC_ADDRESS);
console.log('Approval transaction:', approveTx);

// Or approve specific amount
const approveTx = await swap.approve(USDC_ADDRESS, '1000000000');
```

## Multi-Hop Swaps

ParaSwap automatically finds the best route, including multi-hop:

```typescript
// This might route through multiple pools for best rate
// e.g., LINK -> WETH -> USDT
const txHash = await swap.swap({
  srcToken: TOKENS.LINK,
  destToken: TOKENS.USDT,
  amount: '10000000000000000000', // 10 LINK
  slippage: 1,
});
```

## Error Handling

```typescript
try {
  const txHash = await swap.swap({
    srcToken: USDC_ADDRESS,
    destToken: USDT_ADDRESS,
    amount: '1000000000',
    slippage: 0.5,
  });
} catch (error) {
  switch (error.code) {
    case 'INSUFFICIENT_BALANCE':
      console.error('Not enough tokens to swap');
      break;
    case 'INSUFFICIENT_ALLOWANCE':
      console.error('Token not approved, call approve() first');
      break;
    case 'SLIPPAGE_EXCEEDED':
      console.error('Price moved too much, increase slippage');
      break;
    case 'NO_ROUTE':
      console.error('No swap route found for this pair');
      break;
    case 'PRICE_IMPACT_TOO_HIGH':
      console.error('Swap amount too large, causes high price impact');
      break;
    default:
      console.error('Swap failed:', error.message);
  }
}
```

## Complete Example

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { SwapProtocolParaswap } from '@tetherto/wdk-swap-paraswap';

const USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';

async function swapTokens() {
  const wdk = new WDK(process.env.WALLET_SEED!)
    .registerWallet('ethereum', WalletManagerEvm, {
      rpcUrl: process.env.ETH_RPC_URL!,
    })
    .registerProtocol('paraswap', SwapProtocolParaswap, {});

  const account = await wdk.getAccount('ethereum', 0);
  const swap = account.getSwapProtocol('paraswap');

  // 1. Get quote first
  const quote = await swap.getQuote({
    srcToken: USDC,
    destToken: USDT,
    amount: '1000000000', // 1000 USDC
  });

  console.log('Quote:');
  console.log('  Input: 1000 USDC');
  console.log('  Output:', quote.destAmount, 'USDT');
  console.log('  Price impact:', quote.priceImpact, '%');

  // 2. Check and set approval
  const allowance = await swap.getAllowance(USDC);
  if (BigInt(allowance) < BigInt('1000000000')) {
    console.log('Approving USDC...');
    await swap.approve(USDC);
  }

  // 3. Execute swap
  console.log('Executing swap...');
  const txHash = await swap.swap({
    srcToken: USDC,
    destToken: USDT,
    amount: '1000000000',
    slippage: 1,
  });

  console.log('Swap complete:', txHash);
}

swapTokens().catch(console.error);
```
