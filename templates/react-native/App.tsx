/**
 * WDK Wallet - React Native Template
 *
 * A basic wallet app template using Expo.
 *
 * Setup:
 *   1. Create Expo project: npx create-expo-app my-wallet
 *   2. Copy this file to your project
 *   3. Run: npx expo install @tetherto/wdk @tetherto/wdk-wallet-evm expo-secure-store
 *   4. Run: npx expo start
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { WDK } from '@tetherto/wdk';
import { WalletManagerEvm } from '@tetherto/wdk-wallet-evm';

// ============ Types ============

interface WalletContextType {
  wdk: WDK | null;
  isLoading: boolean;
  login: (seed: string) => Promise<void>;
  logout: () => Promise<void>;
}

interface AccountInfo {
  address: string;
  balance: string;
  balanceFormatted: string;
}

// ============ Context ============

const WalletContext = createContext<WalletContextType>({
  wdk: null,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
});

function useWallet() {
  return useContext(WalletContext);
}

// ============ WDK Setup ============

function createWDK(seed: string): WDK {
  return new WDK(seed).registerWallet('ethereum', WalletManagerEvm, {
    rpcUrl: 'https://eth.llamarpc.com',
    chainId: 1,
  });
}

// ============ Provider ============

function WalletProvider({ children }: { children: React.ReactNode }) {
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
    <WalletContext.Provider value={{ wdk, isLoading, login, logout }}>
      {children}
    </WalletContext.Provider>
  );
}

// ============ Screens ============

function LoginScreen() {
  const { login } = useWallet();
  const [seed, setSeed] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!seed.trim() || seed.split(' ').length < 12) {
      Alert.alert('Error', 'Please enter a valid 12-word seed phrase');
      return;
    }

    setLoading(true);
    try {
      await login(seed.trim());
    } catch (error) {
      Alert.alert('Error', 'Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>WDK Wallet</Text>
        <Text style={styles.subtitle}>Enter your seed phrase to connect</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter 12-word seed phrase"
          value={seed}
          onChangeText={setSeed}
          secureTextEntry
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Connect</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.warning}>
          Never enter your real seed phrase on untrusted apps.
        </Text>
      </View>
    </SafeAreaView>
  );
}

function WalletScreen() {
  const { wdk, logout } = useWallet();
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendTo, setSendTo] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadAccount();
  }, [wdk]);

  async function loadAccount() {
    if (!wdk) return;

    try {
      const acc = await wdk.getAccount('ethereum', 0);
      const address = await acc.getAddress();
      const balance = await acc.getBalance();
      const balanceFormatted = (parseFloat(balance) / 1e18).toFixed(6);

      setAccount({ address, balance, balanceFormatted });
    } catch (error) {
      Alert.alert('Error', 'Failed to load account');
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    if (!wdk || !sendTo || !sendAmount) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setSending(true);
    try {
      const acc = await wdk.getAccount('ethereum', 0);
      const value = (parseFloat(sendAmount) * 1e18).toString();
      const txHash = await acc.sendTransaction({ to: sendTo, value });

      Alert.alert('Success', `Transaction sent: ${txHash.slice(0, 20)}...`);
      setSendTo('');
      setSendAmount('');
      loadAccount();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#0066cc" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>My Wallet</Text>

        {/* Balance Card */}
        <View style={styles.card}>
          <Text style={styles.label}>Address</Text>
          <Text style={styles.address} numberOfLines={1}>
            {account?.address}
          </Text>

          <Text style={styles.label}>Balance</Text>
          <Text style={styles.balance}>{account?.balanceFormatted} ETH</Text>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={loadAccount}
          >
            <Text style={styles.buttonTextSecondary}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Send Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Send ETH</Text>

          <TextInput
            style={styles.input}
            placeholder="Recipient address (0x...)"
            value={sendTo}
            onChangeText={setSendTo}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Amount (ETH)"
            value={sendAmount}
            onChangeText={setSendAmount}
            keyboardType="decimal-pad"
          />

          <TouchableOpacity
            style={[styles.button, sending && styles.buttonDisabled]}
            onPress={handleSend}
            disabled={sending}
          >
            {sending ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Send</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={[styles.button, styles.buttonDanger]}
          onPress={logout}
        >
          <Text style={styles.buttonText}>Disconnect</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============ App ============

export default function App() {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  );
}

function AppContent() {
  const { wdk, isLoading } = useWallet();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#0066cc" />
      </SafeAreaView>
    );
  }

  return wdk ? <WalletScreen /> : <LoginScreen />;
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    marginTop: 10,
  },
  address: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'monospace',
  },
  balance: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: 'white',
  },
  button: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonSecondary: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#0066cc',
  },
  buttonDanger: {
    backgroundColor: '#cc0000',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#0066cc',
    fontSize: 16,
    fontWeight: '600',
  },
  warning: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
});
