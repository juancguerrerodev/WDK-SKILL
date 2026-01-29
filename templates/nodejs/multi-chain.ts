/**
 * Multi-Chain WDK Wallet - Node.js Template
 *
 * A wallet supporting multiple blockchains.
 *
 * Usage:
 *   1. Copy this file to your project
 *   2. Run: npm install @tetherto/wdk @tetherto/wdk-wallet-evm @tetherto/wdk-wallet-ton dotenv
 *   3. Create .env file with required variables
 *   4. Run: npx ts-node multi-chain.ts
 */

import 'dotenv/config';
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
// import { WalletManagerTon } from '@tetherto/wdk-wallet-ton';
// import { WalletManagerBtc } from '@tetherto/wdk-wallet-btc';

// Chain configurations
const chains = {
  ethereum: {
    rpcUrl: process.env.ETH_RPC_URL || 'https://eth.llamarpc.com',
    chainId: 1,
    symbol: 'ETH',
    decimals: 18,
  },
  polygon: {
    rpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon.llamarpc.com',
    chainId: 137,
    symbol: 'MATIC',
    decimals: 18,
  },
  arbitrum: {
    rpcUrl: process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc',
    chainId: 42161,
    symbol: 'ETH',
    decimals: 18,
  },
  optimism: {
    rpcUrl: process.env.OPTIMISM_RPC_URL || 'https://mainnet.optimism.io',
    chainId: 10,
    symbol: 'ETH',
    decimals: 18,
  },
};

// Validate seed
const seed = process.env.WALLET_SEED;
if (!seed) {
  console.error('Error: WALLET_SEED environment variable is required');
  process.exit(1);
}

// Initialize WDK with multiple chains
const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: chains.ethereum.rpcUrl,
    chainId: chains.ethereum.chainId,
  })
  .registerWallet('polygon', WalletManagerEvm, {
    rpcUrl: chains.polygon.rpcUrl,
    chainId: chains.polygon.chainId,
  })
  .registerWallet('arbitrum', WalletManagerEvm, {
    rpcUrl: chains.arbitrum.rpcUrl,
    chainId: chains.arbitrum.chainId,
  })
  .registerWallet('optimism', WalletManagerEvm, {
    rpcUrl: chains.optimism.rpcUrl,
    chainId: chains.optimism.chainId,
  });

// Types
interface ChainBalance {
  chain: string;
  address: string;
  balance: string;
  formatted: string;
  symbol: string;
}

// Get balances across all chains
async function getAllBalances(accountIndex: number = 0): Promise<ChainBalance[]> {
  const balances: ChainBalance[] = [];

  for (const [chainName, chainConfig] of Object.entries(chains)) {
    try {
      const account = await wdk.getAccount(chainName, accountIndex);
      const address = await account.getAddress();
      const balance = await account.getBalance();
      const formatted = (parseFloat(balance) / Math.pow(10, chainConfig.decimals)).toFixed(6);

      balances.push({
        chain: chainName,
        address,
        balance,
        formatted,
        symbol: chainConfig.symbol,
      });
    } catch (error) {
      console.error(`Error fetching ${chainName} balance:`, error);
    }
  }

  return balances;
}

// Send transaction on specific chain
async function sendOnChain(
  chain: string,
  to: string,
  amount: string,
  accountIndex: number = 0
): Promise<string> {
  const chainConfig = chains[chain as keyof typeof chains];
  if (!chainConfig) {
    throw new Error(`Unknown chain: ${chain}`);
  }

  const account = await wdk.getAccount(chain, accountIndex);
  const value = (parseFloat(amount) * Math.pow(10, chainConfig.decimals)).toString();

  console.log(`Sending ${amount} ${chainConfig.symbol} on ${chain} to ${to}...`);

  const txHash = await account.sendTransaction({ to, value });
  console.log(`Transaction sent: ${txHash}`);

  return txHash;
}

// Get total portfolio value (simplified - just sums balances)
async function getTotalBalance(accountIndex: number = 0): Promise<void> {
  const balances = await getAllBalances(accountIndex);

  console.log('\n=== Multi-Chain Wallet ===\n');

  for (const b of balances) {
    console.log(`${b.chain.toUpperCase()}`);
    console.log(`  Address: ${b.address}`);
    console.log(`  Balance: ${b.formatted} ${b.symbol}`);
    console.log('');
  }
}

// Main
async function main() {
  await getTotalBalance();

  // Example: Send on Polygon (uncomment to use)
  // await sendOnChain('polygon', '0xRecipient...', '1.0');
}

main().catch(console.error);
