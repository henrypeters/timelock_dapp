import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { TIMELOCK_CONTRACT_ADDRESS, timelockAbi } from './config'
import { useAccount } from 'wagmi'

// Hook to get vault count for the connected user
export function useVaultCount() {
  const { address } = useAccount()
  
  const { data, isError, isLoading, refetch } = useReadContract({
    address: TIMELOCK_CONTRACT_ADDRESS,
    abi: timelockAbi,
    functionName: 'getVaultCount',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    }
  })

  return {
    vaultCount: data as bigint | undefined,
    isLoading,
    isError,
    refetch,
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

  return {
    vaults: data as { amount: bigint; unlockTime: bigint }[] | undefined,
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
    vault: data as { amount: bigint; unlockTime: bigint } | undefined,
    isLoading,
    isError,
    refetch,
  }
}

// Hook to get maximum unlock duration
export function useMaxUnlockDuration() {
  const { data, isError, isLoading } = useReadContract({
    address: TIMELOCK_CONTRACT_ADDRESS,
    abi: timelockAbi,
    functionName: 'MAX_UNLOCK_DURATION',
    args: [],
  })

  return {
    maxUnlockDuration: data as bigint | undefined,
    isLoading,
    isError,
  }
}

// Hook for deposit function (now takes unlockTime parameter)
export function useDeposit() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  const deposit = async (value: bigint, unlockTime: bigint) => {
    writeContract({
      address: TIMELOCK_CONTRACT_ADDRESS,
      abi: timelockAbi,
      functionName: 'deposit',
      args: [unlockTime],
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
