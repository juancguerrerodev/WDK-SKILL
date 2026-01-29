# WDK for React Native

Guide for building mobile wallets with WDK and React Native/Expo.

## Installation

```bash
# Using Expo
npx expo install @tetherto/wdk @tetherto/wdk-wallet-evm

# Using React Native CLI
npm install @tetherto/wdk @tetherto/wdk-wallet-evm
```

## Secure Storage Setup

Install secure storage for seed phrase:

```bash
npx expo install expo-secure-store
# or for React Native CLI
npm install react-native-keychain
```

## Basic Setup

```typescript
// src/lib/wdk.ts
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

export function createWDK(seed: string): WDK {
  return new WDK(seed)
    .registerWallet('ethereum', WalletManagerEvm, {
      rpcUrl: 'https://eth.llamarpc.com',
      chainId: 1,
    })
    .registerWallet('polygon', WalletManagerEvm, {
      rpcUrl: 'https://polygon.llamarpc.com',
      chainId: 137,
    });
}
```

## Wallet Context

```typescript
// src/contexts/WalletContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { WDK } from '@tetherto/wdk';
import { createWDK } from '../lib/wdk';

interface WalletContextType {
  wdk: WDK | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (seed: string) => Promise<void>;
  logout: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wdk, setWdk] = useState<WDK | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWallet();
  }, []);

  async function loadWallet() {
    try {
      const seed = await SecureStore.getItemAsync('wallet_seed');
      if (seed) {
        setWdk(createWDK(seed));
      }
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(seed: string) {
    await SecureStore.setItemAsync('wallet_seed', seed);
    setWdk(createWDK(seed));
  }

  async function logout() {
    await SecureStore.deleteItemAsync('wallet_seed');
    setWdk(null);
  }

  return (
    <WalletContext.Provider
      value={{
        wdk,
        isLoading,
        isAuthenticated: !!wdk,
        login,
        logout,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
```

## Custom Hooks

```typescript
// src/hooks/useAccount.ts
import { useState, useEffect } from 'react';
import { useWallet } from '../contexts/WalletContext';

interface Account {
  address: string;
  balance: string;
}

export function useAccount(chain: string, index: number = 0) {
  const { wdk } = useWallet();
  const [account, setAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!wdk) return;

    async function loadAccount() {
      try {
        setIsLoading(true);
        const acc = await wdk.getAccount(chain, index);
        const address = await acc.getAddress();
        const balance = await acc.getBalance();
        setAccount({ address, balance });
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    loadAccount();
  }, [wdk, chain, index]);

  return { account, isLoading, error };
}
```

```typescript
// src/hooks/useTransaction.ts
import { useState } from 'react';
import { useWallet } from '../contexts/WalletContext';

export function useTransaction(chain: string, accountIndex: number = 0) {
  const { wdk } = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function send(to: string, value: string): Promise<string | null> {
    if (!wdk) return null;

    try {
      setIsLoading(true);
      setError(null);
      const account = await wdk.getAccount(chain, accountIndex);
      const txHash = await account.sendTransaction({ to, value });
      return txHash;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  return { send, isLoading, error };
}
```

## Components

```typescript
// src/components/WalletBalance.tsx
import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAccount } from '../hooks/useAccount';

interface Props {
  chain: string;
}

export function WalletBalance({ chain }: Props) {
  const { account, isLoading, error } = useAccount(chain);

  if (isLoading) {
    return <ActivityIndicator />;
  }

  if (error) {
    return <Text style={styles.error}>Error: {error.message}</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Address</Text>
      <Text style={styles.address} numberOfLines={1} ellipsizeMode="middle">
        {account?.address}
      </Text>
      <Text style={styles.label}>Balance</Text>
      <Text style={styles.balance}>{account?.balance}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  label: { fontSize: 12, color: '#666', marginTop: 8 },
  address: { fontSize: 14, fontFamily: 'monospace' },
  balance: { fontSize: 24, fontWeight: 'bold' },
  error: { color: 'red' },
});
```

```typescript
// src/components/SendTransaction.tsx
import React, { useState } from 'react';
import { View, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { useTransaction } from '../hooks/useTransaction';

interface Props {
  chain: string;
}

export function SendTransaction({ chain }: Props) {
  const [to, setTo] = useState('');
  const [value, setValue] = useState('');
  const { send, isLoading } = useTransaction(chain);

  async function handleSend() {
    const txHash = await send(to, value);
    if (txHash) {
      Alert.alert('Success', `Transaction: ${txHash}`);
      setTo('');
      setValue('');
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Recipient Address"
        value={to}
        onChangeText={setTo}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Amount (in wei)"
        value={value}
        onChangeText={setValue}
        keyboardType="numeric"
      />
      <Button
        title={isLoading ? 'Sending...' : 'Send'}
        onPress={handleSend}
        disabled={isLoading || !to || !value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
});
```

## App Entry Point

```typescript
// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { WalletProvider } from './src/contexts/WalletContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <WalletProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </WalletProvider>
  );
}
```

## Security Considerations

1. **Secure Storage** - Always use expo-secure-store or react-native-keychain
2. **Biometric Auth** - Consider adding biometric authentication
3. **PIN Protection** - Implement a PIN for app access
4. **Screen Lock** - Lock sensitive screens when app backgrounds
5. **Clipboard Protection** - Clear clipboard after copying addresses

## Expo Configuration

```json
// app.json
{
  "expo": {
    "name": "My Wallet",
    "slug": "my-wallet",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.mywallet"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.yourcompany.mywallet"
    }
  }
}
```
