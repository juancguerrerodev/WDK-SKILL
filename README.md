# WDK Skill - Wallet Development Kit Integration

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-green.svg)](https://agentskills.io)
[![WDK](https://img.shields.io/badge/WDK-Tether-00A3E0.svg)](https://docs.wallet.tether.io/)

> **Build self-custodial wallets with AI assistance.**
> A universal Agent Skill for integrating Tether's Wallet Development Kit into any project.

---

## What is WDK Skill?

WDK Skill is an [Agent Skill](https://agentskills.io) that helps developers integrate **Tether's Wallet Development Kit (WDK)** into any project. It works with Claude Code, Cursor, VS Code, OpenAI Codex, Gemini CLI, and 20+ other AI coding assistants.

### What it does:

- **Installation Wizard** - Set up WDK from scratch with guided steps
- **Integration Helper** - Add wallet capabilities to existing projects
- **Operations Guide** - Execute transactions, swaps, bridges, and more

### Supported Platforms:

- Node.js / TypeScript
- React Native / Expo
- Browser / Vanilla JS

### Supported Blockchains:

| Chain | Module |
|-------|--------|
| Ethereum | `@tetherto/wdk-wallet-evm` |
| Polygon | `@tetherto/wdk-wallet-evm` |
| Arbitrum | `@tetherto/wdk-wallet-evm` |
| TON | `@tetherto/wdk-wallet-ton` |
| Bitcoin | `@tetherto/wdk-wallet-btc` |
| TRON | `@tetherto/wdk-wallet-tron` |
| Solana | `@tetherto/wdk-wallet-sol` |

---

## Quick Start

### Using with Claude Code

```bash
# Install the skill
claude plugins add wdk-skill

# Use the skill
claude> /wdk init
```

### Using with Other Agents

Copy the `SKILL.md` file to your agent's skills directory, or point your agent to this repository.

### Manual Integration

```bash
# Install WDK
npm install @tetherto/wdk @tetherto/wdk-wallet-evm

# Initialize in your code
```

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

const wdk = new WDK('your twelve word seed phrase')
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
  });

const account = await wdk.getAccount('ethereum', 0);
const balance = await account.getBalance();
```

---

## Repository Structure

```
wdk-skill/
├── SKILL.md              # Main skill file (Agent Skills standard)
├── README.md             # This file
├── LICENSE               # Apache 2.0
│
├── scripts/              # Automation scripts
│   ├── install-wdk.js
│   ├── setup-nodejs.js
│   ├── setup-react-native.js
│   └── setup-browser.js
│
├── references/           # Detailed documentation
│   ├── getting-started.md
│   ├── api-reference.md
│   ├── platforms/
│   │   ├── nodejs.md
│   │   ├── react-native.md
│   │   └── browser.md
│   └── operations/
│       ├── wallets.md
│       ├── transactions.md
│       ├── swaps.md
│       ├── bridges.md
│       └── lending.md
│
├── templates/            # Ready-to-use code templates
│   ├── nodejs/
│   ├── react-native/
│   └── browser/
│
└── .claude/              # Claude Code plugin
    └── plugins/
        └── wdk-skill/
```

---

## Compatible Agents

WDK Skill follows the [Agent Skills specification](https://agentskills.io) and works with:

| Agent | Status |
|-------|--------|
| Claude Code | Supported |
| Cursor | Supported |
| VS Code (Copilot) | Supported |
| OpenAI Codex | Supported |
| Gemini CLI | Supported |
| Goose | Supported |
| Roo Code | Supported |
| And 15+ more... | Supported |

---

## Features

### Installation Wizard

When you ask to set up WDK, the skill will:

1. Detect your project type (Node.js, React Native, Browser)
2. Install the appropriate dependencies
3. Create configuration files
4. Set up environment variables
5. Generate starter code

### Integration Helper

Add WDK capabilities to existing projects:

- Express/Fastify APIs
- React/Next.js apps
- React Native/Expo mobile apps
- Vanilla JavaScript

### Operations Guide

Get help with common operations:

- **Wallets** - Create, import, derive accounts
- **Transactions** - Send, receive, estimate gas
- **Swaps** - Token exchanges via ParaSwap
- **Bridges** - Cross-chain transfers via USDT0
- **Lending** - DeFi operations via Aave

---

## Examples

### Create a Multi-Chain Wallet

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';
import { WalletManagerTon } from '@tetherto/wdk-wallet-ton';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, { rpcUrl: ETH_RPC })
  .registerWallet('polygon', WalletManagerEvm, { rpcUrl: POLYGON_RPC, chainId: 137 })
  .registerWallet('ton', WalletManagerTon, { rpcUrl: TON_RPC });

// Get accounts
const ethAccount = await wdk.getAccount('ethereum', 0);
const polygonAccount = await wdk.getAccount('polygon', 0);
const tonAccount = await wdk.getAccount('ton', 0);
```

### Execute a Token Swap

```typescript
import { SwapProtocolParaswap } from '@tetherto/wdk-swap-paraswap';

wdk.registerProtocol('paraswap', SwapProtocolParaswap, {});

const account = await wdk.getAccount('ethereum', 0);
const swap = account.getSwapProtocol('paraswap');

await swap.swap({
  srcToken: USDC_ADDRESS,
  destToken: USDT_ADDRESS,
  amount: '1000000000',
  slippage: 1,
});
```

### Bridge Assets Cross-Chain

```typescript
import { BridgeProtocolUSDT0 } from '@tetherto/wdk-bridge-usdt0';

wdk.registerProtocol('usdt0', BridgeProtocolUSDT0, {});

const account = await wdk.getAccount('ethereum', 0);
const bridge = account.getBridgeProtocol('usdt0');

await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000',
  recipient: recipientAddress,
});
```

---

## Resources

- **WDK Documentation**: https://docs.wallet.tether.io/
- **WDK GitHub**: https://github.com/tetherto/wdk-core
- **Agent Skills Spec**: https://agentskills.io
- **Discord Community**: https://discord.gg/arYXDhHB2w

---

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/awesome`)
3. Commit changes (`git commit -m 'Add awesome feature'`)
4. Push to branch (`git push origin feature/awesome`)
5. Open a Pull Request

---

## License

Apache 2.0 - See [LICENSE](LICENSE) for details.

---

**Built for developers, by developers.**
*Integrate self-custodial wallets into any project with AI assistance.*
