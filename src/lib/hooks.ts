import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { TIMELOCK_CONTRACT_ADDRESS, timelockAbi } from './config'
import { useAccount } from 'wagmi'

// Hook to get vault count for the connected user
export function useVaultCount() {
  const { vaults } = useAllVaults()

  // Return the count of non-empty vaults instead of calling the contract
  return {
    vaultCount: vaults ? BigInt(vaults.length) : undefined,
    isLoading: vaults === undefined,
    isError: false,
    refetch: () => {}, // We'll rely on the useAllVaults refetch
  }
}

// Hook to get total balance for the connected user
export function useTotalBalance() {
  const { address } = useAccount()
  
  const { data, isError, isLoading, refetch } = useReadContract({
    address: TIMELOCK_CONTRACT_ADDRESS,
    abi: timelockAbi,
    functionName: 'getTotalBalance',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    }
  })

  return {
    totalBalance: data as bigint | undefined,
    isLoading,
    isError,
    refetch,
  }
}

// Hook to get all vaults for the connected user
export function useAllVaults() {
  const { address } = useAccount()
  
  const { data, isError, isLoading, refetch } = useReadContract({
    address: TIMELOCK_CONTRACT_ADDRESS,
    abi: timelockAbi,
    functionName: 'getAllVaults',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    }
  })

  // Filter out empty vaults where amount is 0 (withdrawn vaults)
  const filteredVaults = data?.filter(vault => vault.amount > 0)

  return {
    vaults: filteredVaults as { amount: bigint; timestamp: bigint }[] | undefined,
    isLoading,
    isError,
    refetch,
  }
}

// Hook to get a specific vault
export function useVault(vaultId: bigint) {
  const { address } = useAccount()
  
  const { data, isError, isLoading, refetch } = useReadContract({
    address: TIMELOCK_CONTRACT_ADDRESS,
    abi: timelockAbi,
    functionName: 'getVault',
    args: address && vaultId !== undefined ? [address, vaultId] : undefined,
    query: {
      enabled: !!address && vaultId !== undefined,
    }
  })

  return {
    vault: data as { amount: bigint; timestamp: bigint } | undefined,
    isLoading,
    isError,
    refetch,
  }
}

// Hook for deposit function
export function useDeposit() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  const deposit = async (value: bigint) => {
    writeContract({
      address: TIMELOCK_CONTRACT_ADDRESS,
      abi: timelockAbi,
      functionName: 'deposit',
      value: value,
    })
  }

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ 
    hash 
  })

  return {
    deposit,
    isPending,
    isConfirming,
    isSuccess,
    hash,
    error,
  }
}

// Hook for withdraw function
export function useWithdraw() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  const withdraw = async (vaultId: bigint) => {
    writeContract({
      address: TIMELOCK_CONTRACT_ADDRESS,
      abi: timelockAbi,
      functionName: 'withdraw',
      args: [vaultId],
    })
  }

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ 
    hash 
  })

  return {
    withdraw,
    isPending,
    isConfirming,
    isSuccess,
    hash,
    error,
  }
}
