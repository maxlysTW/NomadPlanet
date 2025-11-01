export type NetworkKey = 'localhost' | 'arbitrumSepolia' | 'zircuit';

type AbiFragment = string;

export interface ContractsConfig {
  SPOD?: string;
  Treasury?: string;
  FundraisingSale?: string;
  RevenueSplitter?: string;
  AssetRegistry721?: string;
  VaultFactory?: string;
  BasicKYCGate?: string;
  FixedPriceFractionSale?: string;
}

export interface NetworkConfig {
  chainId: number;
  name: string;
  rpcUrls?: string[];
  blockExplorerUrls?: string[];
  contracts: ContractsConfig;
  ABI: Record<string, AbiFragment[]>;
}

export const MULTICHAIN_CONFIG: Record<NetworkKey, NetworkConfig> = {
  localhost: {
    chainId: 31337,
    name: 'Hardhat Local',
    rpcUrls: ['http://127.0.0.1:8545'],
    blockExplorerUrls: [],
    contracts: {
      SPOD: '0x95401dc811bb5740090279Ba06cfA8fcF6113778',
      Treasury: '0xf5059a5D33d5853360D16C683c16e67980206f36',
      FundraisingSale: '0x998abeb3E57409262aE5b751f60747921B33613E',
      AssetRegistry721: '0x68B1D87F95878fE05B998F19b66F4baba5De1aed',
      VaultFactory: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c',
      BasicKYCGate: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e',
    },
    ABI: {
      SPOD: [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
        'function totalSupply() view returns (uint256)',
        'function balanceOf(address) view returns (uint256)',
      ],
      Treasury: [
        'function getAvailableBalance() view returns (uint256)',
        'function getFundingStats() view returns (uint256,uint256,uint256,uint256,uint256,uint256,uint256)',
      ],
      FundraisingSale: [
        'function getSaleInfo() view returns (bool,uint256,uint256,uint256,uint256,uint256,uint256)',
      ],
      AssetRegistry721: [
        'function getNextTokenId() view returns (uint256)',
        'function balanceOf(address) view returns (uint256)',
      ],
      VaultFactory: [
        'function fractionalize(uint256 tokenId) external returns (address,address,uint256)',
      ],
      BasicKYCGate: [
        'function isKYCed(address) view returns (bool)',
      ],
      FRACTION_TOKEN_ABI: [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function balanceOf(address) view returns (uint256)',
      ],
    },
  },
  arbitrumSepolia: {
    chainId: 421614,
    name: 'Arbitrum Sepolia',
    rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
    blockExplorerUrls: ['https://sepolia.arbiscan.io/'],
    contracts: {
      SPOD: '0xFa851Efe8426aD3a16fC37bC56860A6aC5733742',
      Treasury: '0xb87a6f8D07f86D9204aEDE40429BF244177f616D',
      FundraisingSale: '0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD',
      RevenueSplitter: '0x7645113A136378884Ac42593CB02Ec4792779Dd1',
      AssetRegistry721: '0xe7daAC41801405ccdC64831E1d620df2a692e53d',
      VaultFactory: '0xAAa4c3245D69126760076EE965066900E7Efd5E4',
      BasicKYCGate: '0x290Ea766Ca99a7adA124c2291257491A9899dA2A',
      FixedPriceFractionSale: '0x6e385E9fA3A8Ad838d018C721Bc78dc550aaCf47',
    },
    ABI: {
      SPOD: [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
        'function totalSupply() view returns (uint256)',
        'function balanceOf(address) view returns (uint256)',
      ],
    },
  },
  zircuit: {
    chainId: 48898,
    name: 'Zircuit Garfield Testnet',
    rpcUrls: [],
    blockExplorerUrls: [],
    contracts: {
      SPOD: '0x546b7ECD71e642915A435Cc6ddFb539B4FcfF347',
      Treasury: '0x5F47657e021Fb20C5576d0b8d26CEaf04020e506',
      FundraisingSale: '0x48F86eA8D9a2a688434e8979EbF25D9f80539B96',
      RevenueSplitter: '0x8Dbc38880c66a18Defb5E37977b2bD3957825550',
      AssetRegistry721: '0x13Efd1281d954c649af70d3C443eC3F9C1998178',
      VaultFactory: '0xB3258c2fE59381c8C504a7f89b15c70Baa9359Bc',
      BasicKYCGate: '0xeF1d31E06A36d76dee19419A2e5Ee51979243326',
      FixedPriceFractionSale: '0x4e9441a755f4E63606BEd1a2f26Cf270490e70A4',
    },
    ABI: {
      SPOD: [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
        'function totalSupply() view returns (uint256)',
        'function balanceOf(address) view returns (uint256)',
      ],
    },
  },
};

export function pickNetworkByChainId(chainId: number): NetworkKey {
  if (chainId === MULTICHAIN_CONFIG.localhost.chainId) return 'localhost';
  if (chainId === MULTICHAIN_CONFIG.arbitrumSepolia.chainId) return 'arbitrumSepolia';
  if (chainId === MULTICHAIN_CONFIG.zircuit.chainId) return 'zircuit';
  return 'arbitrumSepolia';
}


