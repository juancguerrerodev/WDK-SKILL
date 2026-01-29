# WDK Skill - Claude Code Plugin

A Claude Code plugin for integrating Tether's Wallet Development Kit (WDK) into any project.

## Installation

This plugin is included in the WDK Skill repository. To use it:

1. Clone the repository
2. The plugin will be automatically available in Claude Code

Or install directly:
```bash
claude plugins add wdk-skill
```

## Usage

```bash
# Full installation wizard
/wdk init

# Or just
/wdk

# Specific operations
/wdk wallet    # Wallet management
/wdk send      # Send transactions
/wdk swap      # Token swaps
/wdk bridge    # Cross-chain bridges
/wdk lend      # DeFi lending
```

## What It Does

- **Detects project type** - Node.js, React Native, or Browser
- **Installs dependencies** - WDK core and wallet modules
- **Creates configuration** - wdk.config.ts with your chain setup
- **Generates templates** - Ready-to-use code for common operations
- **Provides guidance** - Step-by-step help for any WDK operation

## Supported Platforms

- Node.js / TypeScript
- React Native / Expo
- Browser / React / Vanilla JS

## Supported Blockchains

- Ethereum, Polygon, Arbitrum, Optimism (EVM)
- TON
- Bitcoin
- TRON
- Solana

## Supported Services

- Token Swaps (ParaSwap)
- Cross-Chain Bridges (USDT0)
- DeFi Lending (Aave)

## Resources

- [WDK Documentation](https://docs.wallet.tether.io/)
- [WDK GitHub](https://github.com/tetherto/wdk-core)
- [Agent Skills Spec](https://agentskills.io)
