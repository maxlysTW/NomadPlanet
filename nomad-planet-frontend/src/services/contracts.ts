import { Contract, type Provider, type Signer } from 'ethers';
import { MULTICHAIN_CONFIG, type NetworkKey } from '@/config/multichain';

export function getContracts(network: NetworkKey, signerOrProvider: Signer | Provider) {
  const cfg = MULTICHAIN_CONFIG[network];
  const out: Record<string, Contract> = {};

  const { contracts, ABI } = cfg;
  const entries = Object.entries(contracts) as Array<[keyof typeof contracts, string]>;

  for (const [name, address] of entries) {
    if (!address || address === '0x0000000000000000000000000000000000000000') continue;
    const abi = (ABI as any)[name];
    if (abi && Array.isArray(abi)) {
      out[name as string] = new Contract(address, abi, signerOrProvider);
    }
  }

  return out;
}


