# DeFi Lending Operations

Guide for DeFi lending operations with WDK via Aave.

## Setup

### Install Lending Module

```bash
npm install @tetherto/wdk-lending-aave
```

### Register Protocol

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { LendingProtocolAave } from '@tetherto/wdk-lending-aave';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
  })
  .registerProtocol('aave', LendingProtocolAave, {
    poolAddress: '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2', // Aave V3 Pool
  });
```

## Supply (Deposit)

### Supply Assets to Earn Interest

```typescript
const account = await wdk.getAccount('ethereum', 0);
const lending = account.getLendingProtocol('aave');

// Supply 1000 USDC
const txHash = await lending.supply({
  asset: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
  amount: '1000000000', // 1000 USDC (6 decimals)
});

console.log('Supply transaction:', txHash);
```

### Supply with Referral

```typescript
const txHash = await lending.supply({
  asset: USDC_ADDRESS,
  amount: '1000000000',
  referralCode: 0, // Optional referral code
});
```

## Borrow

### Borrow Against Collateral

```typescript
// First, you need collateral (supplied assets)
// Then you can borrow

const txHash = await lending.borrow({
  asset: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
  amount: '500000000', // 500 USDT
  interestRateMode: 2, // 1 = stable, 2 = variable
});

console.log('Borrow transaction:', txHash);
```

### Check Borrowing Power

```typescript
const accountData = await lending.getUserAccountData();

console.log('Total collateral (USD):', accountData.totalCollateralUSD);
console.log('Total debt (USD):', accountData.totalDebtUSD);
console.log('Available to borrow (USD):', accountData.availableBorrowsUSD);
console.log('Health factor:', accountData.healthFactor);
```

## Repay

### Repay Borrowed Assets

```typescript
// Repay 500 USDT
const txHash = await lending.repay({
  asset: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
  amount: '500000000',
  interestRateMode: 2,
});

console.log('Repay transaction:', txHash);
```

### Repay Full Debt

```typescript
// Use max uint256 to repay entire debt
const txHash = await lending.repay({
  asset: USDT_ADDRESS,
  amount: '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
  interestRateMode: 2,
});
```

## Withdraw

### Withdraw Supplied Assets

```typescript
// Withdraw 500 USDC
const txHash = await lending.withdraw({
  asset: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  amount: '500000000',
});

console.log('Withdraw transaction:', txHash);
```

### Withdraw All

```typescript
const txHash = await lending.withdraw({
  asset: USDC_ADDRESS,
  amount: '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
});
```

## Get Positions

### Check Your Positions

```typescript
const positions = await lending.getUserPositions();

for (const position of positions) {
  console.log('Asset:', position.asset);
  console.log('  Supplied:', position.supplied);
  console.log('  Borrowed:', position.borrowed);
  console.log('  Supply APY:', position.supplyAPY, '%');
  console.log('  Borrow APY:', position.borrowAPY, '%');
}
```

## Get Reserve Data

### Check Pool Information

```typescript
const reserveData = await lending.getReserveData(USDC_ADDRESS);

console.log('USDC Reserve:');
console.log('  Total supplied:', reserveData.totalSupply);
console.log('  Total borrowed:', reserveData.totalBorrow);
console.log('  Supply APY:', reserveData.supplyAPY, '%');
console.log('  Variable borrow APY:', reserveData.variableBorrowAPY, '%');
console.log('  Stable borrow APY:', reserveData.stableBorrowAPY, '%');
console.log('  Utilization rate:', reserveData.utilizationRate, '%');
```

## Token Approval

### Approve Assets for Supply/Repay

```typescript
// Check allowance
const allowance = await lending.getAllowance(USDC_ADDRESS);

if (BigInt(allowance) < BigInt(amount)) {
  const approveTx = await lending.approve(USDC_ADDRESS);
  await account.waitForTransaction(approveTx);
}
```

## Health Factor Management

### Monitor Health Factor

```typescript
const accountData = await lending.getUserAccountData();

// Health factor below 1 means liquidation
if (parseFloat(accountData.healthFactor) < 1.5) {
  console.warn('Warning: Health factor is low!');
  console.log('Consider repaying debt or adding collateral');
}
```

### Simulate Position Changes

```typescript
// Check how borrowing more would affect health factor
const simulation = await lending.simulateBorrow({
  asset: USDT_ADDRESS,
  amount: '500000000',
});

console.log('Current health factor:', simulation.currentHealthFactor);
console.log('New health factor:', simulation.newHealthFactor);

if (parseFloat(simulation.newHealthFactor) < 1.2) {
  console.log('Warning: This borrow would lower health factor significantly');
}
```

## Error Handling

```typescript
try {
  const txHash = await lending.borrow({
    asset: USDT_ADDRESS,
    amount: '500000000',
    interestRateMode: 2,
  });
} catch (error) {
  switch (error.code) {
    case 'INSUFFICIENT_COLLATERAL':
      console.error('Not enough collateral to borrow this amount');
      break;
    case 'BORROWING_DISABLED':
      console.error('Borrowing is disabled for this asset');
      break;
    case 'HEALTH_FACTOR_TOO_LOW':
      console.error('Borrow would result in liquidation');
      break;
    case 'INVALID_INTEREST_RATE_MODE':
      console.error('Invalid interest rate mode');
      break;
    default:
      console.error('Lending operation failed:', error.message);
  }
}
```

## Complete Example

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { LendingProtocolAave } from '@tetherto/wdk-lending-aave';

const USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';

async function lendingExample() {
  const wdk = new WDK(process.env.WALLET_SEED!)
    .registerWallet('ethereum', WalletManagerEvm, {
      rpcUrl: process.env.ETH_RPC_URL!,
    })
    .registerProtocol('aave', LendingProtocolAave, {
      poolAddress: '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2',
    });

  const account = await wdk.getAccount('ethereum', 0);
  const lending = account.getLendingProtocol('aave');

  // 1. Supply USDC as collateral
  console.log('Supplying 1000 USDC...');
  await lending.approve(USDC);
  const supplyTx = await lending.supply({
    asset: USDC,
    amount: '1000000000',
  });
  await account.waitForTransaction(supplyTx);
  console.log('Supplied');

  // 2. Check account data
  const accountData = await lending.getUserAccountData();
  console.log('Available to borrow:', accountData.availableBorrowsUSD);
  console.log('Health factor:', accountData.healthFactor);

  // 3. Borrow USDT
  console.log('Borrowing 500 USDT...');
  const borrowTx = await lending.borrow({
    asset: USDT,
    amount: '500000000',
    interestRateMode: 2, // Variable rate
  });
  await account.waitForTransaction(borrowTx);
  console.log('Borrowed');

  // 4. Check positions
  const positions = await lending.getUserPositions();
  console.log('Positions:', positions);

  // 5. Later: Repay and withdraw
  console.log('Repaying 500 USDT...');
  await lending.approve(USDT);
  const repayTx = await lending.repay({
    asset: USDT,
    amount: '500000000',
    interestRateMode: 2,
  });
  await account.waitForTransaction(repayTx);

  console.log('Withdrawing 1000 USDC...');
  const withdrawTx = await lending.withdraw({
    asset: USDC,
    amount: '1000000000',
  });
  await account.waitForTransaction(withdrawTx);

  console.log('Done!');
}

lendingExample().catch(console.error);
```

## Aave Pool Addresses

| Network | Pool Address |
|---------|--------------|
| Ethereum | `0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2` |
| Polygon | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` |
| Arbitrum | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` |
| Optimism | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` |
| Avalanche | `0x794a61358D6845594F94dc1DB02A252b5b4814aD` |
