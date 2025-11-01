// Blockchain interactions disabled; replaced by backend API integration.
export function getBrowserProvider(): never { throw new Error('Web3 disabled: use backend API') }
export async function getSigner(): Promise<never> { throw new Error('Web3 disabled: use backend API') }
export async function assertNetwork(): Promise<void> { return }
export async function getContracts(): Promise<never> { throw new Error('Web3 disabled: use backend API') }
export async function ensureAllowance(): Promise<void> { return }
export function parseUnitsSafe(): never { throw new Error('Web3 disabled: use backend API') }



