/**
 * Basic WDK Wallet - Node.js Template
 *
 * A simple single-chain wallet implementation.
 *
 * Usage:
 *   1. Copy this file to your project
 *   2. Run: npm install @tetherto/wdk @tetherto/wdk-wallet-evm dotenv
 *   3. Create .env file with WALLET_SEED and ETH_RPC_URL
 *   4. Run: npx ts-node basic-wallet.ts
 */

import 'dotenv/config';
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

// Configuration
const config = {
  seed: process.env.WALLET_SEED!,
  rpcUrl: process.env.ETH_RPC_URL || 'https://eth.llamarpc.com',
  chainId: 1,
};

// Validate configuration
if (!config.seed) {
  console.error('Error: WALLET_SEED environment variable is required');
  process.exit(1);
}

// Initialize WDK
const wdk = new WDK(config.seed).registerWallet('ethereum', WalletManagerEvm, {
  rpcUrl: config.rpcUrl,
  chainId: config.chainId,
});

// Wallet functions
async function getWalletInfo(accountIndex: number = 0) {
  const account = await wdk.getAccount('ethereum', accountIndex);
  const address = await account.getAddress();
  const balance = await account.getBalance();

  return {
    address,
    balance,
    balanceEth: (parseFloat(balance) / 1e18).toFixed(6),
  };
}

async function sendTransaction(
  to: string,
  amountEth: string,
  accountIndex: number = 0
) {
  const account = await wdk.getAccount('ethereum', accountIndex);
  const value = (parseFloat(amountEth) * 1e18).toString();

  console.log(`Sending ${amountEth} ETH to ${to}...`);

  const txHash = await account.sendTransaction({ to, value });
  console.log(`Transaction sent: ${txHash}`);

  return txHash;
}

// Main
async function main() {
  console.log('WDK Basic Wallet\n');

  // Get wallet info
  const info = await getWalletInfo();
  console.log('Wallet Address:', info.address);
  console.log('Balance:', info.balanceEth, 'ETH');
  console.log('Balance (wei):', info.balance);

  // Example: Send transaction (uncomment to use)
  // const txHash = await sendTransaction('0xRecipient...', '0.01');
}

main().catch(console.error);
