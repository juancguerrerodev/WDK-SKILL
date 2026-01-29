---
description: WDK integration wizard - set up wallets, send transactions, swap tokens, bridge assets, and DeFi lending
argument-hint: Optional command (init, wallet, send, swap, bridge, lend)
---

# WDK Skill - Wallet Development Kit Integration

You are helping a developer integrate Tether's Wallet Development Kit (WDK) into their project. WDK is an open-source toolkit for building secure, multi-chain, self-custodial wallets.

## Available Commands

Based on the argument provided, perform the appropriate action:

| Command | Action |
|---------|--------|
| `init` or no argument | Run the full installation wizard |
| `wallet` | Help create or manage wallets |
| `send` | Help send a transaction |
| `swap` | Help execute a token swap |
| `bridge` | Help bridge assets cross-chain |
| `lend` | Help with DeFi lending operations |

---

## Installation Wizard (init)

When user runs `/wdk init` or just `/wdk`:

### Step 1: Detect Project Type

Analyze the project to determine:
- Is there a `package.json`? → Node.js project
- Is there an `app.json` or `expo` in package.json? → React Native/Expo
- Is there only `index.html`? → Browser project
- No project files? → Offer to create new project

### Step 2: Ask About Requirements

Ask the user:
1. Which blockchains do you need? (Ethereum, Polygon, TON, Bitcoin, TRON, Solana)
2. Do you need any services? (Swaps, Bridges, Lending)

### Step 3: Install Dependencies

Based on the project type and requirements, install packages:

**Node.js:**
```bash
npm install @tetherto/wdk
npm install @tetherto/wdk-wallet-evm    # For Ethereum/Polygon/Arbitrum
npm install @tetherto/wdk-wallet-ton    # For TON
npm install @tetherto/wdk-wallet-btc    # For Bitcoin
npm install @tetherto/wdk-wallet-tron   # For TRON
npm install @tetherto/wdk-wallet-sol    # For Solana
```

**React Native/Expo:**
```bash
npx expo install @tetherto/wdk @tetherto/wdk-wallet-evm
```

### Step 4: Create Configuration

Create a `wdk.config.ts` file with:
- WDK initialization
- Wallet registrations for chosen chains
- Service registrations if needed

### Step 5: Create Environment Template

Create `.env.example` with:
- WALLET_SEED placeholder
- RPC URLs for each chain

### Step 6: Provide Next Steps

Tell the user:
1. Copy `.env.example` to `.env`
2. Add their seed phrase (for development only!)
3. Import `createWDK` from the config file
4. Start building!

---

## Wallet Operations (wallet)

When user runs `/wdk wallet`:

Help with:
- Creating new wallets (generate seed phrase)
- Getting wallet addresses
- Checking balances
- Deriving accounts

Provide code examples for their specific use case.

---

## Send Transaction (send)

When user runs `/wdk send`:

1. Ask which chain they want to send on
2. Ask for recipient address
3. Ask for amount
4. Provide code to execute the transaction
5. Explain gas estimation and transaction status

---

## Token Swap (swap)

When user runs `/wdk swap`:

1. Ensure ParaSwap protocol is set up
2. Ask for source token and destination token
3. Ask for amount
4. Provide code to:
   - Get a quote first
   - Check and set approval
   - Execute the swap

---

## Cross-Chain Bridge (bridge)

When user runs `/wdk bridge`:

1. Ensure USDT0 bridge protocol is set up
2. Ask for source and destination chains
3. Ask for amount
4. Provide code to:
   - Get bridge quote
   - Check approval
   - Execute bridge
   - Monitor status

---

## DeFi Lending (lend)

When user runs `/wdk lend`:

1. Ensure Aave protocol is set up
2. Ask what operation: supply, borrow, repay, or withdraw
3. Provide code for the specific operation
4. Explain health factor and liquidation risks

---

## Reference Documentation

For detailed documentation, refer to:
- `references/getting-started.md` - Setup guide
- `references/api-reference.md` - Full API docs
- `references/platforms/` - Platform-specific guides
- `references/operations/` - Operation guides
- `templates/` - Ready-to-use code templates

---

## Key Code Patterns

### Initialize WDK

```typescript
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

const wdk = new WDK(seed)
  .registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
  });
```

### Get Account

```typescript
const account = await wdk.getAccount('ethereum', 0);
const address = await account.getAddress();
const balance = await account.getBalance();
```

### Send Transaction

```typescript
const txHash = await account.sendTransaction({
  to: '0xRecipient...',
  value: '1000000000000000000', // 1 ETH in wei
});
```

### Token Swap

```typescript
const swap = account.getSwapProtocol('paraswap');
await swap.swap({
  srcToken: USDC_ADDRESS,
  destToken: USDT_ADDRESS,
  amount: '1000000000',
  slippage: 1,
});
```

### Bridge

```typescript
const bridge = account.getBridgeProtocol('usdt0');
await bridge.bridge({
  destChain: 'polygon',
  amount: '1000000000',
  recipient: address,
});
```

---

## Resources

- **WDK Documentation**: https://docs.wallet.tether.io/
- **WDK GitHub**: https://github.com/tetherto/wdk-core
- **Discord Community**: https://discord.gg/arYXDhHB2w
