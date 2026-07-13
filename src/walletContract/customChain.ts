import { defineChain } from 'viem'
 
export const gode_chain = defineChain({
  id: 5500,
  name: 'Gode Chain',
  network: 'Gode Chain',
  nativeCurrency: {
    decimals: 18,
    name: 'GODE',
    symbol: 'GODE',
  },
  rpcUrls: {
    public: { http: ['https://rpc.godechain.com','https://rpc.godechain03.com','https://rpc.godechain02.com'] },
    default: { http: ['https://rpc.godechain.com','https://rpc.godechain03.com','https://rpc.godechain02.com'] },
  },
  blockExplorers: {
    etherscan: { name: 'GodeChain', url: 'https://explorer.godechain.com/' },
    default: { name: 'GodeChain', url: 'https://explorer.godechain.com/' },
  },
})

export const bsc_tst_chain = defineChain({
  id: 97,
  name: 'Binance Smart Chain Testnet',
  network: 'bsc-testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'BNB',
    symbol: 'tBNB',
  },
  rpcUrls: {
    public: { http: ['https://data-seed-prebsc-2-s2.binance.org:8545','https://data-seed-prebsc-2-s2.binance.org:8545'] },
    default: { http: ['https://data-seed-prebsc-2-s2.binance.org:8545','https://data-seed-prebsc-2-s2.binance.org:8545'] },
  },
  blockExplorers: {
    etherscan: { name: 'BscScan', url: 'https://testnet.bscscan.com' },
    default: { name: 'BscScan', url: 'https://testnet.bscscan.com' },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 17422483,
    },
  },
})

export const bsc_net = defineChain({
  id: 56,
  name: 'BNB Smart Chain',
  network: 'bsc',
  nativeCurrency: {
    decimals: 18,
    name: 'BNB',
    symbol: 'BNB',
  },
  rpcUrls: {
    public: {
      http: [
        'https://bsc-dataseed.binance.org',
        'https://bsc-seed.cashcow.global',
      ],
    },
    default: {
      http: [
        'https://bsc-dataseed.binance.org',
        'https://bsc-seed.cashcow.global',
      ],
    },
  },
  blockExplorers: {
    etherscan: { name: 'BscScan', url: 'https://bscscan.com' },
    default: { name: 'BscScan', url: 'https://bscscan.com' },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 15921452,
    },
  },
})


export const auv_chain = defineChain({
  id: 42170,
  name: 'Auvera',
  network: 'AuvraChain',
  nativeCurrency: {
    decimals: 18,
    name: 'AUV',
    symbol: 'AUV',
  },
  rpcUrls: {
    public: { http: ['https://auv-seed-dev.auverachain.com'] },
    default: { http: ['https://auv-seed-dev.auverachain.com'] },
  },
  blockExplorers: {
    etherscan: { name: 'Blockscout', url: 'https://demo.auvscan.com' },
    default: { name: 'Blockscout', url: 'https://demo.auvscan.com' },
  },
  contracts: {
    multicall3: {
      address: '0xD8D56FC1FB72637fbc1271a4d0B4312d59b60434',
      // Aligns with wevm/viem `xLayer` chain definition
      blockCreated: 0,
    },
  },
})

/** OKX X Layer — used as third bridge-side chain alongside BSC and Auvera. */
export const xlayer_chain = defineChain({
  id: 196,
  name: 'X Layer',
  network: 'X Layer',
  nativeCurrency: {
    decimals: 18,
    name: 'OKB',
    symbol: 'OKB',
  },
  rpcUrls: {
    public: { http: ['https://xlayerrpc.okx.com','https://rpc.xlayer.tech'] },
    default: { http: ['https://xlayerrpc.okx.com','https://rpc.xlayer.tech'] },
  },
  blockExplorers: {
    etherscan: { name: 'xlayerScan', url: 'https://web3.okx.com/explorer/x-layer' },
    default: { name: 'xlayerScan', url: 'https://web3.okx.com/explorer/x-layer' },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 0,
    },
  },
})
