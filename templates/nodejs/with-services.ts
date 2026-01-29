/**
 * WDK Wallet with Services - Node.js Template
 *
 * A complete wallet with swap, bridge, and lending capabilities.
 *
 * Usage:
 *   1. Copy this file to your project
 *   2. Run: npm install @tetherto/wdk @tetherto/wdk-wallet-evm \
 *           @tetherto/wdk-swap-paraswap @tetherto/wdk-bridge-usdt0 \
 *           @tetherto/wdk-lending-aave dotenv
 *   3. Create .env file with required variables
 *   4. Run: npx ts-node with-services.ts
 */

import 'dotenv/config';
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { SwapProtocolParaswap } from '@tetherto/wdk-swap-paraswap';
import { BridgeProtocolUSDT0 } from '@tetherto/wdk-bridge-usdt0';
import { LendingProtocolAave } from '@tetherto/wdk-lending-aave';

// Token addresses (Ethereum mainnet)
const TOKENS = {
  USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  DAI: '0x6B175474E89094C44Da98b954EesqfdDFe44fBCbEF',
  WETH: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
};

// Aave V3 Pool
const AAVE_POOL = '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2';

// Validate seed
const seed = process.env.WALLET_SEED;
if (!seed) {
  console.error('Error: WALLET_SEED environment variable is required');
  process.exit(1);
}

// Initialize WDK with all services
const wdk = new WDK(seed)
  // Chains
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: process.env.ETH_RPC_URL || 'https://eth.llamarpc.com',
    chainId: 1,
  })
  .registerWallet('polygon', WalletManagerEvm, {
    rpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon.llamarpc.com',
    chainId: 137,
  })
  // Services
  .registerProtocol('paraswap', SwapProtocolParaswap, {
    apiKey: process.env.PARASWAP_API_KEY,
  })
  .registerProtocol('usdt0', BridgeProtocolUSDT0, {})
  .registerProtocol('aave', LendingProtocolAave, {
    poolAddress: AAVE_POOL,
  });

// ============ Wallet Functions ============

async function getWalletInfo() {
  const account = await wdk.getAccount('ethereum', 0);
  const address = await account.getAddress();
  const balance = await account.getBalance();

  console.log('\n=== Wallet Info ===');
  console.log('Address:', address);
  console.log('ETH Balance:', (parseFloat(balance) / 1e18).toFixed(6), 'ETH');

  return { address, balance };
}

// ============ Swap Functions ============

async function getSwapQuote(
  srcToken: string,
  destToken: string,
  amount: string
) {
  const account = await wdk.getAccount('ethereum', 0);
  const swap = account.getSwapProtocol('paraswap');

  const quote = await swap.getQuote({
    srcToken,
    destToken,
    amount,
  });

  console.log('\n=== Swap Quote ===');
  console.log('Input:', amount);
  console.log('Output:', quote.destAmount);
  console.log('Price Impact:', quote.priceImpact, '%');

  return quote;
}

async function executeSwap(
  srcToken: string,
  destToken: string,
  amount: string,
  slippage: number = 1
) {
  const account = await wdk.getAccount('ethereum', 0);
  const swap = account.getSwapProtocol('paraswap');

  // Check and approve
  const allowance = await swap.getAllowance(srcToken);
  if (BigInt(allowance) < BigInt(amount)) {
    console.log('Approving token...');
    await swap.approve(srcToken);
  }

  console.log('Executing swap...');
  const txHash = await swap.swap({
    srcToken,
    destToken,
    amount,
    slippage,
  });

  console.log('Swap transaction:', txHash);
  return txHash;
}

// ============ Bridge Functions ============

async function getBridgeQuote(destChain: string, amount: string) {
  const account = await wdk.getAccount('ethereum', 0);
  const bridge = account.getBridgeProtocol('usdt0');

  const quote = await bridge.getQuote({
    destChain,
    amount,
  });

  console.log('\n=== Bridge Quote ===');
  console.log('Amount:', amount);
  console.log('Fee:', quote.fee);
  console.log('Receive:', quote.receiveAmount);
  console.log('Time:', quote.estimatedTime, 'min');

  return quote;
}

async function executeBridge(destChain: string, amount: string, recipient?: string) {
  const account = await wdk.getAccount('ethereum', 0);
  const bridge = account.getBridgeProtocol('usdt0');

  // Check and approve
  const allowance = await bridge.getAllowance();
  if (BigInt(allowance) < BigInt(amount)) {
    console.log('Approving USDT...');
    await bridge.approve();
  }

  const recipientAddr = recipient || (await account.getAddress());

  console.log('Executing bridge...');
  const txHash = await bridge.bridge({
    destChain,
    amount,
    recipient: recipientAddr,
  });

  console.log('Bridge transaction:', txHash);
  return txHash;
}

// ============ Lending Functions ============

async function getLendingPositions() {
  const account = await wdk.getAccount('ethereum', 0);
  const lending = account.getLendingProtocol('aave');

  const accountData = await lending.getUserAccountData();

  console.log('\n=== Lending Positions ===');
  console.log('Total Collateral:', accountData.totalCollateralUSD, 'USD');
  console.log('Total Debt:', accountData.totalDebtUSD, 'USD');
  console.log('Available to Borrow:', accountData.availableBorrowsUSD, 'USD');
  console.log('Health Factor:', accountData.healthFactor);

  return accountData;
}

async function supplyToLending(asset: string, amount: string) {
  const account = await wdk.getAccount('ethereum', 0);
  const lending = account.getLendingProtocol('aave');

  // Approve
  console.log('Approving asset...');
  await lending.approve(asset);

  console.log('Supplying to Aave...');
  const txHash = await lending.supply({ asset, amount });

  console.log('Supply transaction:', txHash);
  return txHash;
}

async function borrowFromLending(asset: string, amount: string) {
  const account = await wdk.getAccount('ethereum', 0);
  const lending = account.getLendingProtocol('aave');

  console.log('Borrowing from Aave...');
  const txHash = await lending.borrow({
    asset,
    amount,
    interestRateMode: 2, // Variable
  });

  console.log('Borrow transaction:', txHash);
  return txHash;
}

// ============ Main ============

async function main() {
  console.log('WDK Wallet with Services\n');

  // Display wallet info
  await getWalletInfo();

  // Example operations (uncomment to use):

  // Swap 100 USDC to USDT
  // await getSwapQuote(TOKENS.USDC, TOKENS.USDT, '100000000');
  // await executeSwap(TOKENS.USDC, TOKENS.USDT, '100000000');

  // Bridge 100 USDT to Polygon
  // await getBridgeQuote('polygon', '100000000');
  // await executeBridge('polygon', '100000000');

  // Lending operations
  // await getLendingPositions();
  // await supplyToLending(TOKENS.USDC, '100000000');
  // await borrowFromLending(TOKENS.USDT, '50000000');
}

main().catch(console.error);
