#!/usr/bin/env node

/**
 * WDK Installation Script
 *
 * Detects project type and installs appropriate WDK packages.
 *
 * Usage:
 *   node install-wdk.js [options]
 *
 * Options:
 *   --chains <chains>   Comma-separated list of chains (ethereum,ton,bitcoin,tron,solana)
 *   --services <svc>    Comma-separated list of services (swap,bridge,lending)
 *   --platform <plat>   Force platform (nodejs,react-native,browser)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Package mappings
const WALLET_PACKAGES = {
  ethereum: '@tetherto/wdk-wallet-evm',
  polygon: '@tetherto/wdk-wallet-evm',
  arbitrum: '@tetherto/wdk-wallet-evm',
  ton: '@tetherto/wdk-wallet-ton',
  bitcoin: '@tetherto/wdk-wallet-btc',
  tron: '@tetherto/wdk-wallet-tron',
  solana: '@tetherto/wdk-wallet-sol',
};

const SERVICE_PACKAGES = {
  swap: '@tetherto/wdk-swap-paraswap',
  bridge: '@tetherto/wdk-bridge-usdt0',
  lending: '@tetherto/wdk-lending-aave',
};

// Detect project type
function detectPlatform() {
  const cwd = process.cwd();

  // Check for React Native / Expo
  if (fs.existsSync(path.join(cwd, 'app.json'))) {
    const appJson = JSON.parse(fs.readFileSync(path.join(cwd, 'app.json'), 'utf8'));
    if (appJson.expo) return 'react-native';
  }

  // Check for package.json (Node.js)
  if (fs.existsSync(path.join(cwd, 'package.json'))) {
    const pkg = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8'));
    if (pkg.dependencies?.['react-native'] || pkg.dependencies?.expo) {
      return 'react-native';
    }
    return 'nodejs';
  }

  // Check for browser project
  if (fs.existsSync(path.join(cwd, 'index.html'))) {
    return 'browser';
  }

  return 'nodejs'; // Default
}

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    chains: ['ethereum'],
    services: [],
    platform: null,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--chains' && args[i + 1]) {
      options.chains = args[i + 1].split(',').map(c => c.trim().toLowerCase());
      i++;
    } else if (args[i] === '--services' && args[i + 1]) {
      options.services = args[i + 1].split(',').map(s => s.trim().toLowerCase());
      i++;
    } else if (args[i] === '--platform' && args[i + 1]) {
      options.platform = args[i + 1].toLowerCase();
      i++;
    }
  }

  return options;
}

// Get unique packages to install
function getPackages(chains, services) {
  const packages = new Set(['@tetherto/wdk']);

  for (const chain of chains) {
    if (WALLET_PACKAGES[chain]) {
      packages.add(WALLET_PACKAGES[chain]);
    }
  }

  for (const service of services) {
    if (SERVICE_PACKAGES[service]) {
      packages.add(SERVICE_PACKAGES[service]);
    }
  }

  return Array.from(packages);
}

// Install packages
function installPackages(packages, platform) {
  const packageList = packages.join(' ');

  console.log(`\nInstalling WDK packages for ${platform}...`);
  console.log(`Packages: ${packageList}\n`);

  try {
    if (platform === 'react-native') {
      execSync(`npx expo install ${packageList}`, { stdio: 'inherit' });
    } else {
      execSync(`npm install ${packageList}`, { stdio: 'inherit' });
    }
    console.log('\nWDK packages installed successfully!');
  } catch (error) {
    console.error('\nError installing packages:', error.message);
    process.exit(1);
  }
}

// Create configuration file
function createConfig(chains, services, platform) {
  const configPath = path.join(process.cwd(), 'wdk.config.ts');

  if (fs.existsSync(configPath)) {
    console.log('\nwdk.config.ts already exists, skipping...');
    return;
  }

  const imports = ["import { WDK } from '@tetherto/wdk';"];
  const registrations = [];

  // Add wallet imports and registrations
  const addedWalletPackages = new Set();
  for (const chain of chains) {
    const pkg = WALLET_PACKAGES[chain];
    if (pkg && !addedWalletPackages.has(pkg)) {
      const managerName = pkg.includes('evm') ? 'WalletManagerEvm' :
                          pkg.includes('ton') ? 'WalletManagerTon' :
                          pkg.includes('btc') ? 'WalletManagerBtc' :
                          pkg.includes('tron') ? 'WalletManagerTron' :
                          pkg.includes('sol') ? 'WalletManagerSol' : 'WalletManager';
      imports.push(`import { ${managerName} } from '${pkg}';`);
      addedWalletPackages.add(pkg);
    }

    const managerName = WALLET_PACKAGES[chain]?.includes('evm') ? 'WalletManagerEvm' :
                        WALLET_PACKAGES[chain]?.includes('ton') ? 'WalletManagerTon' :
                        WALLET_PACKAGES[chain]?.includes('btc') ? 'WalletManagerBtc' :
                        WALLET_PACKAGES[chain]?.includes('tron') ? 'WalletManagerTron' :
                        WALLET_PACKAGES[chain]?.includes('sol') ? 'WalletManagerSol' : null;

    if (managerName) {
      const envVar = `${chain.toUpperCase()}_RPC_URL`;
      registrations.push(`  .registerWallet('${chain}', ${managerName}, {
    rpcUrl: process.env.${envVar} || 'https://${chain}.llamarpc.com',
  })`);
    }
  }

  // Add service imports
  for (const service of services) {
    const pkg = SERVICE_PACKAGES[service];
    if (pkg) {
      const protocolName = service === 'swap' ? 'SwapProtocolParaswap' :
                           service === 'bridge' ? 'BridgeProtocolUSDT0' :
                           service === 'lending' ? 'LendingProtocolAave' : 'Protocol';
      imports.push(`import { ${protocolName} } from '${pkg}';`);
      registrations.push(`  .registerProtocol('${service}', ${protocolName}, {})`);
    }
  }

  const config = `${imports.join('\n')}

/**
 * Create and configure a WDK instance
 * @param seed - 12-word mnemonic seed phrase
 */
export function createWDK(seed: string): WDK {
  const wdk = new WDK(seed)
${registrations.join('\n')};

  return wdk;
}

/**
 * Example usage:
 *
 * const wdk = createWDK(process.env.WALLET_SEED!);
 * const account = await wdk.getAccount('ethereum', 0);
 * const balance = await account.getBalance();
 */
`;

  fs.writeFileSync(configPath, config);
  console.log('\nCreated wdk.config.ts');
}

// Create .env.example file
function createEnvExample(chains) {
  const envPath = path.join(process.cwd(), '.env.example');

  if (fs.existsSync(envPath)) {
    console.log('.env.example already exists, skipping...');
    return;
  }

  const envVars = ['# WDK Configuration', 'WALLET_SEED=your twelve word seed phrase here', ''];

  for (const chain of chains) {
    envVars.push(`${chain.toUpperCase()}_RPC_URL=https://${chain}.llamarpc.com`);
  }

  fs.writeFileSync(envPath, envVars.join('\n') + '\n');
  console.log('Created .env.example');
}

// Main
function main() {
  console.log('WDK Installation Script');
  console.log('========================\n');

  const options = parseArgs();
  const platform = options.platform || detectPlatform();

  console.log(`Detected platform: ${platform}`);
  console.log(`Chains: ${options.chains.join(', ')}`);
  console.log(`Services: ${options.services.length > 0 ? options.services.join(', ') : 'none'}`);

  const packages = getPackages(options.chains, options.services);
  installPackages(packages, platform);
  createConfig(options.chains, options.services, platform);
  createEnvExample(options.chains);

  console.log('\n========================');
  console.log('WDK setup complete!');
  console.log('\nNext steps:');
  console.log('1. Copy .env.example to .env and fill in your values');
  console.log('2. Import createWDK from wdk.config.ts');
  console.log('3. Start building your wallet!');
}

main();
