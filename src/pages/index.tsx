'use client'

import { useState, useEffect } from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { 
  useVaultCount, 
  useTotalBalance, 
  useAllVaults, 
  useDeposit, 
  useWithdraw,
  useMaxUnlockDuration
} from '@/lib/hooks'
import { TIMELOCK_CONTRACT_ADDRESS } from '@/lib/config'

// Utility function to format ETH
function formatEther(value: bigint | undefined): string {
  if (value === undefined) return '0'
  const ethValue = Number(value) / 1e18
  return ethValue.toFixed(4)
}

// Utility function to format timestamp
function formatTimestamp(timestamp: bigint | undefined): string {
  if (timestamp === undefined) return 'N/A'
  const date = new Date(Number(timestamp) * 1000)
  return date.toLocaleString()
}

// Utility to convert ETH to wei
function parseEther(eth: string): bigint {
  return BigInt(Math.floor(parseFloat(eth) * 1e18))
}

// Utility to calculate unlock timestamp from duration in days
function calculateUnlockTime(days: number): bigint {
  const now = Math.floor(Date.now() / 1000)
  const unlockTime = now + (days * 24 * 60 * 60)
  return BigInt(unlockTime)
}

export default function Home() {
  const { address, isConnected, chainId } = useAccount()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)
  
  const { vaultCount, refetch: refetchVaultCount } = useVaultCount()
  const { totalBalance, refetch: refetchTotalBalance } = useTotalBalance()
  const { vaults, refetch: refetchVaults } = useAllVaults()
  const { maxUnlockDuration } = useMaxUnlockDuration()
  const { deposit, isPending: isDepositing, isConfirming: isDepositConfirming, isSuccess: isDepositSuccess, hash: depositHash } = useDeposit()
  const { withdraw, isPending: isWithdrawing, isConfirming: isWithdrawConfirming, isSuccess: isWithdrawSuccess, hash: withdrawHash } = useWithdraw()

  const [depositAmount, setDepositAmount] = useState('')
 const [withdrawVaultId, setWithdrawVaultId] = useState('')
 const [unlockDays, setUnlockDays] = useState('')
 const [maxDays, setMaxDays] = useState<number>(0)
 const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // Set mounted state after first render to avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Calculate max unlock days
  useEffect(() => {
    if (maxUnlockDuration) {
      setMaxDays(Number(maxUnlockDuration) / (24 * 60 * 60))
    }
  }, [maxUnlockDuration])

  // Refetch data when transaction is confirmed
  useEffect(() => {
    if (isDepositSuccess || isWithdrawSuccess) {
      refetchVaultCount()
      refetchTotalBalance()
      refetchVaults()
      setDepositAmount('')
      setWithdrawVaultId('')
      setUnlockDays('')
    }
  }, [isDepositSuccess, isWithdrawSuccess])

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!depositAmount || parseFloat(depositAmount) <= 0) return
    if (!unlockDays || parseFloat(unlockDays) <= 0) return
    
    const value = parseEther(depositAmount)
    const unlockTime = calculateUnlockTime(parseFloat(unlockDays))
    deposit(value, unlockTime)
  }

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!withdrawVaultId || parseInt(withdrawVaultId) < 0) return
    const vaultId = BigInt(withdrawVaultId)
    withdraw(vaultId)
  }

  // Render nothing or a placeholder on server to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Timelock Vault
              </h1>
              <div className="flex items-center gap-4">
                {/* Placeholder for ConnectButton to maintain layout */}
                <div className="h-10 w-32 bg-black/30 rounded-lg border border-white/10"></div>
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Placeholder content */}
          <div className="space-y-8">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm h-32"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 p-6 h-32"></div>
              <div className="rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 p-6 h-32"></div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Timelock Vault
            </h1>
            {isConnected && (
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <p className="font-mono font-semibold text-cyan-400 px-3">{formatEther(totalBalance)} ETH</p>
                </div>
                <div className="relative">
                  <p
                    className="font-mono font-semibold text-xs text-blue-400 cursor-pointer hover:text-blue-300 px-3 py-1 border border-blue-400/30 rounded-lg hover:border-blue-400/50 transition-colors"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </p>
                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-1 w-32 bg-black/80 border border-white/10 rounded-lg shadow-lg z-10 mt-2">
                      <button onClick={() => { disconnect(); setIsDropdownOpen(false); }}
                              className="w-full text-left px-3 py-2 text-sm text-white bg-transparent hover:bg-red-500/20">
                        Disconnect
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            {!isConnected && (
              <div className="flex items-center gap-4">
                <ConnectButton showBalance={false} />
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!isConnected ? (
          // Not connected state
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-center">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Welcome to Timelock Vault
              </h2>
              <p className="text-lg text-gray-400 mb-8">
                Connect your wallet to start depositing and managing your timelocked funds
              </p>
              <div className="inline-flex items-center justify-center">
                <ConnectButton />
              </div>
            </div>
          </div>
        ) : (
          // Connected state
          <div className="space-y-8">
            {/* Account Info */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-400">Connected Wallet</p>
                  <p className="font-mono text-lg text-cyan-400">{address?.slice(0, 6)}...{address?.slice(-4)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Network</p>
                  <p className="text-lg font-medium">{chainId === 11155111 ? 'Sepolia Testnet' : `Chain ID: ${chainId}`}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Contract</p>
                  <p className="font-mono text-xs text-blue-400">{TIMELOCK_CONTRACT_ADDRESS.slice(0, 10)}...</p>
                </div>
                {maxDays > 0 && (
                  <div>
                    <p className="text-sm text-gray-400">Max Lock Duration</p>
                    <p className="text-lg font-medium">{maxDays} days</p>
                  </div>
                )}
              </div>
            </div>

            {/* Balance Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Total Balance Card */}
              <div className="rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 p-6">
                <h3 className="text-lg font-semibold mb-2">Total Balance</h3>
                <p className="text-4xl font-bold text-cyan-400">
                  {formatEther(totalBalance)} <span className="text-2xl">ETH</span>
                </p>
              </div>

              {/* Vault Count Card */}
              <div className="rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 p-6">
                <h3 className="text-lg font-semibold mb-2">Total Vaults</h3>
                <p className="text-4xl font-bold text-blue-400">
                  {vaultCount?.toString() || '0'}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Deposit Form */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <h3 className="text-xl font-bold mb-4 text-green-400">Deposit ETH</h3>
                <form onSubmit={handleDeposit} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Amount (ETH)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      min="0"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      placeholder="0.0"
                      className="w-full rounded-lg bg-black/30 border border-white/20 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Lock Duration (Days)
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      max={maxDays || undefined}
                      value={unlockDays}
                      onChange={(e) => setUnlockDays(e.target.value)}
                      placeholder="Enter days"
                      className="w-full rounded-lg bg-black/30 border border-white/20 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                    {maxDays > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Maximum duration: {maxDays} days
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={!depositAmount || !unlockDays || isDepositing || isDepositConfirming}
                    className="w-full rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-3 font-semibold text-white hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isDepositing ? 'Signing...' : isDepositConfirming ? 'Depositing...' : 'Deposit'}
                  </button>
                  {isDepositSuccess && (
                    <p className="text-green-400 text-sm text-center">Deposit successful!</p>
                  )}
                </form>
              </div>

              {/* Withdraw Form */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <h3 className="text-xl font-bold mb-4 text-red-400">Withdraw ETH</h3>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Vault ID
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={withdrawVaultId}
                      onChange={(e) => setWithdrawVaultId(e.target.value)}
                      placeholder="Enter vault ID"
                      className="w-full rounded-lg bg-black/30 border border-white/20 px-4 py-3 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!withdrawVaultId || isWithdrawing || isWithdrawConfirming}
                    className="w-full rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-4 py-3 font-semibold text-white hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isWithdrawing ? 'Signing...' : isWithdrawConfirming ? 'Withdrawing...' : 'Withdraw'}
                  </button>
                  {isWithdrawSuccess && (
                    <p className="text-red-400 text-sm text-center">Withdrawal successful!</p>
                  )}
                </form>
              </div>
            </div>

            {/* Vaults List */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <h3 className="text-xl font-bold mb-4">Your Vaults</h3>
              {vaults && vaults.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-gray-400">Vault ID</th>
                        <th className="text-left py-3 px-4 text-gray-400">Amount</th>
                        <th className="text-left py-3 px-4 text-gray-400">Unlock Time</th>
                        <th className="text-left py-3 px-4 text-gray-400">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vaults.map((vault, index) => {
                        const now = Math.floor(Date.now() / 1000)
                        const isUnlocked = now >= Number(vault.unlockTime)
                        return (
                          <tr key={index} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-3 px-4">{index}</td>
                            <td className="py-3 px-4 font-mono text-cyan-400">
                              {formatEther(vault.amount)} ETH
                            </td>
                            <td className="py-3 px-4 text-gray-400">
                              {formatTimestamp(vault.unlockTime)}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                isUnlocked 
                                  ? 'bg-green-500/20 text-green-400' 
                                  : 'bg-yellow-500/20 text-yellow-400'
                              }`}>
                                {isUnlocked ? 'Unlocked' : 'Locked'}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p>No vaults found. Make your first deposit!</p>
                </div>
              )}
            </div>

            {/* Transaction Status */}
            {(isDepositSuccess || isWithdrawSuccess) && (
              <div className="rounded-2xl bg-green-500/10 border border-green-500/30 p-4">
                <p className="text-green-400 text-center">
                  Transaction completed successfully!
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 py-6">
        <div className="mx-auto max-w-7xl px-4 text-center text-gray-400">
          <p>Timelock Vault DApp - Interact with your time-locked deposits</p>
        </div>
      </footer>
    </div>
  )
}
