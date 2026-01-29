# WDK for Browser

Guide for using WDK in browser-based applications.

## Installation

### Using npm/bundlers

```bash
npm install @tetherto/wdk @tetherto/wdk-wallet-evm
```

### Using CDN

```html
<script src="https://unpkg.com/@tetherto/wdk/dist/wdk.browser.js"></script>
<script src="https://unpkg.com/@tetherto/wdk-wallet-evm/dist/wdk-wallet-evm.browser.js"></script>
```

## React Setup

```typescript
// src/lib/wdk.ts
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

export function createWDK(seed: string): WDK {
  return new WDK(seed)
    .registerWallet('ethereum', WalletManagerEvm, {
      rpcUrl: import.meta.env.VITE_ETH_RPC_URL || 'https://eth.llamarpc.com',
    })
    .registerWallet('polygon', WalletManagerEvm, {
      rpcUrl: import.meta.env.VITE_POLYGON_RPC_URL || 'https://polygon.llamarpc.com',
      chainId: 137,
    });
}
```

## React Context

```typescript
// src/contexts/WalletContext.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { WDK } from '@tetherto/wdk';
import { createWDK } from '../lib/wdk';

interface WalletContextType {
  wdk: WDK | null;
  isConnected: boolean;
  connect: (seed: string) => void;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wdk, setWdk] = useState<WDK | null>(null);

  const connect = useCallback((seed: string) => {
    // WARNING: In production, never store seeds in localStorage!
    // Use a proper encrypted storage solution
    const instance = createWDK(seed);
    setWdk(instance);
  }, []);

  const disconnect = useCallback(() => {
    setWdk(null);
  }, []);

  return (
    <WalletContext.Provider
      value={{
        wdk,
        isConnected: !!wdk,
        connect,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
```

## React Hooks

```typescript
// src/hooks/useAccount.ts
import { useState, useEffect } from 'react';
import { useWallet } from '../contexts/WalletContext';

export function useAccount(chain: string, index: number = 0) {
  const { wdk } = useWallet();
  const [address, setAddress] = useState<string>('');
  const [balance, setBalance] = useState<string>('0');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!wdk) return;

    async function load() {
      setLoading(true);
      try {
        const account = await wdk.getAccount(chain, index);
        setAddress(await account.getAddress());
        setBalance(await account.getBalance());
      } catch (error) {
        console.error('Failed to load account:', error);
      }
      setLoading(false);
    }

    load();
  }, [wdk, chain, index]);

  const refresh = async () => {
    if (!wdk) return;
    const account = await wdk.getAccount(chain, index);
    setBalance(await account.getBalance());
  };

  return { address, balance, loading, refresh };
}
```

```typescript
// src/hooks/useSend.ts
import { useState, useCallback } from 'react';
import { useWallet } from '../contexts/WalletContext';

export function useSend(chain: string, index: number = 0) {
  const { wdk } = useWallet();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const send = useCallback(
    async (to: string, value: string) => {
      if (!wdk) return;

      setLoading(true);
      setError(null);
      setTxHash(null);

      try {
        const account = await wdk.getAccount(chain, index);
        const hash = await account.sendTransaction({ to, value });
        setTxHash(hash);
        return hash;
      } catch (err) {
        setError((err as Error).message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [wdk, chain, index]
  );

  return { send, loading, error, txHash };
}
```

## React Components

```tsx
// src/components/ConnectWallet.tsx
import React, { useState } from 'react';
import { useWallet } from '../contexts/WalletContext';

export function ConnectWallet() {
  const { isConnected, connect, disconnect } = useWallet();
  const [seed, setSeed] = useState('');

  if (isConnected) {
    return (
      <button onClick={disconnect} className="btn btn-secondary">
        Disconnect
      </button>
    );
  }

  return (
    <div className="connect-form">
      <input
        type="password"
        placeholder="Enter seed phrase"
        value={seed}
        onChange={(e) => setSeed(e.target.value)}
        className="input"
      />
      <button onClick={() => connect(seed)} className="btn btn-primary">
        Connect
      </button>
    </div>
  );
}
```

```tsx
// src/components/WalletDashboard.tsx
import React from 'react';
import { useAccount } from '../hooks/useAccount';
import { SendForm } from './SendForm';

export function WalletDashboard() {
  const { address, balance, loading, refresh } = useAccount('ethereum', 0);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="card">
        <h2>Ethereum Wallet</h2>
        <div className="address">
          <label>Address</label>
          <code>{address}</code>
        </div>
        <div className="balance">
          <label>Balance</label>
          <span>{balance} wei</span>
          <button onClick={refresh}>Refresh</button>
        </div>
      </div>

      <SendForm chain="ethereum" />
    </div>
  );
}
```

```tsx
// src/components/SendForm.tsx
import React, { useState } from 'react';
import { useSend } from '../hooks/useSend';

interface Props {
  chain: string;
}

export function SendForm({ chain }: Props) {
  const [to, setTo] = useState('');
  const [value, setValue] = useState('');
  const { send, loading, error, txHash } = useSend(chain);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await send(to, value);
  };

  return (
    <form onSubmit={handleSubmit} className="send-form">
      <h3>Send Transaction</h3>

      <div className="form-group">
        <label>Recipient</label>
        <input
          type="text"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="0x..."
        />
      </div>

      <div className="form-group">
        <label>Amount (wei)</label>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="1000000000000000000"
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Sending...' : 'Send'}
      </button>

      {error && <div className="error">{error}</div>}
      {txHash && (
        <div className="success">
          Transaction: <a href={`https://etherscan.io/tx/${txHash}`}>{txHash}</a>
        </div>
      )}
    </form>
  );
}
```

## Vanilla JavaScript

```html
<!DOCTYPE html>
<html>
<head>
  <title>WDK Wallet</title>
  <script src="https://unpkg.com/@tetherto/wdk/dist/wdk.browser.js"></script>
  <script src="https://unpkg.com/@tetherto/wdk-wallet-evm/dist/wdk-wallet-evm.browser.js"></script>
</head>
<body>
  <div id="app">
    <input type="password" id="seed" placeholder="Seed phrase">
    <button onclick="connect()">Connect</button>

    <div id="wallet" style="display: none;">
      <p>Address: <span id="address"></span></p>
      <p>Balance: <span id="balance"></span></p>

      <input type="text" id="recipient" placeholder="Recipient">
      <input type="text" id="amount" placeholder="Amount">
      <button onclick="send()">Send</button>
    </div>
  </div>

  <script>
    let wdk = null;
    let account = null;

    async function connect() {
      const seed = document.getElementById('seed').value;

      wdk = new WDK.WDK(seed)
        .registerWallet('ethereum', WDKWalletEvm.WalletManagerEvm, {
          rpcUrl: 'https://eth.llamarpc.com',
        });

      account = await wdk.getAccount('ethereum', 0);

      document.getElementById('address').textContent = await account.getAddress();
      document.getElementById('balance').textContent = await account.getBalance();
      document.getElementById('wallet').style.display = 'block';
    }

    async function send() {
      const to = document.getElementById('recipient').value;
      const value = document.getElementById('amount').value;

      try {
        const txHash = await account.sendTransaction({ to, value });
        alert('Transaction sent: ' + txHash);
      } catch (error) {
        alert('Error: ' + error.message);
      }
    }
  </script>
</body>
</html>
```

## Next.js Setup

```typescript
// app/providers.tsx
'use client';

import { WalletProvider } from '@/contexts/WalletContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return <WalletProvider>{children}</WalletProvider>;
}
```

```typescript
// app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

## Security Considerations

1. **Never store seeds in localStorage** - Use encrypted storage
2. **Use HTTPS** - Always serve over secure connections
3. **Content Security Policy** - Implement strict CSP headers
4. **Session timeout** - Clear wallet state after inactivity
5. **User confirmation** - Always confirm before signing transactions
