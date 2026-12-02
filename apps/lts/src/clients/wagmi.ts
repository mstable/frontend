/* eslint-disable @typescript-eslint/no-explicit-any */
import '@rainbow-me/rainbowkit/styles.css';

import {
  getAlchemyRpcProvider,
  getPublicRpcProvider,
} from '@frontend/shared-utils';
import { SafeConnector } from '@gnosis.pm/safe-apps-wagmi';
import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import {
  argentWallet,
  braveWallet,
  coinbaseWallet,
  imTokenWallet,
  injectedWallet,
  metaMaskWallet,
  rainbowWallet,
  walletConnectWallet,
} from '@rainbow-me/rainbowkit/wallets';
import { configureChains, createClient } from 'wagmi';
import { arbitrum, mainnet, optimism, polygon } from 'wagmi/chains';

import type { Chain as RainbowKitChain, Wallet } from '@rainbow-me/rainbowkit';
import type { Chain, Connector } from 'wagmi';

const optimismWithCustomIconUrl = {
  ...optimism,
  // https://www.rainbowkit.com/docs/custom-chains
  iconUrl:
    'https://firebasestorage.googleapis.com/v0/b/toros-leverage-bots.appspot.com/o/images%2Ficons%2Fnetworks%2Foptimism-network.png?alt=media&token=dc1a451a-1c89-4df3-b86f-9a3712068e4c',
} as const satisfies RainbowKitChain;

const POLLING_INTERVAL = 15_000;

export const { chains, provider } = configureChains(
  [mainnet, polygon, optimismWithCustomIconUrl, arbitrum],
  [
    // The key is a free-plan one, which errors once its month is used up
    getAlchemyRpcProvider({
      apiKey: process.env['NX_ALCHEMY_MAIN_API_KEY'],
    }) as any,
    getPublicRpcProvider() as any,
  ],
  { pollingInterval: POLLING_INTERVAL },
);

const gnosisSafeWallet = ({ chains }: { chains: Chain[] }): Wallet => ({
  id: 'safe',
  name: 'Gnosis Safe',
  iconUrl:
    'https://raw.githubusercontent.com/safe-global/safe-react/dev/src/assets/logo.svg',
  iconBackground: '#ffffff',
  createConnector: () => ({
    connector: new SafeConnector({ chains }) as Connector<any, any, any>,
  }),
});

const projectId =
  process.env['NX_WALLET_CONNECT_PROJECT_ID'] ??
  '3f4efb414b934af2cd6a6a764443e06e';

const connectors = connectorsForWallets([
  {
    groupName: 'Recommended',
    wallets: [
      metaMaskWallet({ chains, shimDisconnect: true, projectId }),
      // ledgerWallet({ chains, projectId }),
      walletConnectWallet({ chains, projectId }),
      coinbaseWallet({ appName: 'mStable', chains }),
    ],
  },
  {
    groupName: 'Others',
    wallets: [
      injectedWallet({ chains, shimDisconnect: true }),
      gnosisSafeWallet({ chains }),
      rainbowWallet({ chains, projectId }),
      braveWallet({ chains, shimDisconnect: true }),
      argentWallet({ chains, projectId }),
      imTokenWallet({ chains, projectId }),
    ],
  },
]);

export const wagmiClient = createClient({
  autoConnect: true,
  connectors,
  provider,
});
