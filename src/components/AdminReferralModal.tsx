import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  RefreshCw,
  Send,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  Download,
  ExternalLink
} from 'lucide-react';
import { Address, Transaction } from '@multiversx/sdk-core';
import { useGetAccount } from '@multiversx/sdk-dapp/out/react/account/useGetAccount';
import { useGetLoginInfo } from '@multiversx/sdk-dapp/out/react/loginInfo/useGetLoginInfo';
import { useGetNetworkConfig } from '@multiversx/sdk-dapp/out/react/network/useGetNetworkConfig';
import { getAccountProvider } from '@multiversx/sdk-dapp/out/providers/helpers/accountProvider';
import { refreshAccount } from '@multiversx/sdk-dapp/out/utils/account/refreshAccount';
import { TransactionManager } from '@multiversx/sdk-dapp/out/managers/TransactionManager';
import { ADMIN_WALLET_ADDRESS, USDC_TOKEN_ID } from '../config/multiversx';

interface AdminReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ReferrerPayoutRow {
  referrerAddress: string;
  referrerHerotag: string | null;
  referredUsers: number;
  pendingMints: number;
  paidMints: number;
  pendingUsdc: number;
  paidUsdc: number;
  pendingUsdcRaw: string;
  paidUsdcRaw: string;
  pendingTxHashes: string[];
}

interface ReferralRecord {
  referee_address: string;
  referrer_address: string;
  referrer_code: string;
  referrer_herotag: string | null;
  referrer_octos_count: number;
  created_at: string;
}

interface ReferralMintRecord {
  tx_hash: string;
  minter_address: string;
  referrer_address: string;
  mint_quantity: number;
  rewardUsdc: number;
  status: 'pending' | 'paid';
  tx_timestamp: string;
  payout_tx_hash: string | null;
  paid_at: string | null;
}

interface AdminPayoutsPayload {
  totalReferrals: number;
  totalMints: number;
  totalPendingUsdc: number;
  totalPaidUsdc: number;
  referrers: ReferrerPayoutRow[];
  referrals: ReferralRecord[];
  mints: ReferralMintRecord[];
}

function toEvenHex(strOrBigInt: string | bigint): string {
  if (typeof strOrBigInt === 'bigint') {
    const hex = strOrBigInt.toString(16);
    return hex.length % 2 === 0 ? hex : `0${hex}`;
  }
  const bytes = new TextEncoder().encode(strOrBigInt);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function shortAddr(addr: string) {
  if (!addr || addr.length < 18) return addr;
  return `${addr.slice(0, 10)}...${addr.slice(-6)}`;
}

export const AdminReferralModal: React.FC<AdminReferralModalProps> = ({ isOpen, onClose }) => {
  const { address, nonce: accountNonce } = useGetAccount();
  const { tokenLogin } = useGetLoginInfo();
  const { network } = useGetNetworkConfig();

  const [activeTab, setActiveTab] = useState<'payouts' | 'mints' | 'referrals'>('payouts');
  const [data, setData] = useState<AdminPayoutsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [payingAddress, setPayingAddress] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null);
  const [manualMarkRow, setManualMarkRow] = useState<ReferrerPayoutRow | null>(null);
  const [manualTxHash, setManualTxHash] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isAuthorizedAdmin = (address || '').toLowerCase() === ADMIN_WALLET_ADDRESS;
  const nativeAuthToken = tokenLogin?.nativeAuthToken || '';

  const loadPayouts = useCallback(async () => {
    if (!isAuthorizedAdmin || !nativeAuthToken) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/payouts', {
        headers: {
          Authorization: `Bearer ${nativeAuthToken}`
        }
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not load admin payouts.');
      }
      setData(json as AdminPayoutsPayload);
    } catch (err: any) {
      setError(
        err?.message ||
          'Failed to load payouts (ensure SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are set on Vercel).'
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAuthorizedAdmin, nativeAuthToken]);

  useEffect(() => {
    if (isOpen && isAuthorizedAdmin) {
      loadPayouts();
    }
  }, [isOpen, isAuthorizedAdmin, loadPayouts]);

  if (!isOpen || !isAuthorizedAdmin) return null;

  const handleCopy = (value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedAddr(value);
    setTimeout(() => setCopiedAddr(null), 1600);
  };

  const handleSyncMints = async () => {
    if (!nativeAuthToken) {
      setError('Missing NativeAuth session token. Please reconnect your admin wallet.');
      return;
    }
    setIsSyncing(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch('/api/referral/sync-mints', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${nativeAuthToken}`
        }
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Sync failed');
      }
      setNotice(
        `Sync complete: ${json.syncedCount || 0} new mint reward(s) added (${json.totalChecked || 0} contract txs checked).`
      );
      await loadPayouts();
    } catch (err: any) {
      setError(err?.message || 'Failed to sync on-chain mints.');
    } finally {
      setIsSyncing(false);
    }
  };

  const markRowPaidOnServer = async (row: ReferrerPayoutRow, payoutTxHash: string) => {
    const markRes = await fetch('/api/admin/mark-paid', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${nativeAuthToken}`
      },
      body: JSON.stringify({
        referrerAddress: row.referrerAddress,
        txHashes: row.pendingTxHashes,
        payoutTxHash: payoutTxHash.trim()
      })
    });
    if (!markRes.ok) {
      const markErr = await markRes.json().catch(() => ({}));
      throw new Error(markErr?.error || 'Failed to mark payout as paid in Supabase.');
    }
  };

  const handlePayUsdc = async (row: ReferrerPayoutRow) => {
    if (!address || !nativeAuthToken) return;
    const rawAmount = BigInt(row.pendingUsdcRaw || '0');
    if (rawAmount <= 0n || row.pendingTxHashes.length === 0) return;

    setPayingAddress(row.referrerAddress);
    setError(null);
    setNotice(null);

    try {
      await refreshAccount();

      // Build ESDTTransfer@<USDC-c76f1f hex>@<rawAmount hex>
      const txData = `ESDTTransfer@${toEvenHex(USDC_TOKEN_ID)}@${toEvenHex(rawAmount)}`;

      const tx = new Transaction({
        nonce: BigInt(accountNonce),
        value: 0n,
        receiver: Address.newFromBech32(row.referrerAddress),
        sender: Address.newFromBech32(address),
        gasLimit: 500_000n,
        chainID: network.chainId || '1',
        data: new TextEncoder().encode(txData)
      });

      const provider = getAccountProvider();
      const signedTxs = await provider.signTransactions([tx]);

      const txManager = TransactionManager.getInstance();
      const sentTxs = await txManager.send(signedTxs);

      await txManager.track(sentTxs, {
        transactionsDisplayInfo: {
          processingMessage: `Sending ${row.pendingUsdc.toFixed(2)} USDC to ${row.referrerHerotag ? '@' + row.referrerHerotag : shortAddr(row.referrerAddress)}...`,
          successMessage: `Paid ${row.pendingUsdc.toFixed(2)} USDC referral reward!`,
          errorMessage: 'USDC payout transaction failed'
        }
      });

      const payoutTxHash =
        (sentTxs as any)?.[0]?.hash ||
        (signedTxs as any)?.[0]?.getHash?.()?.toString?.() ||
        '';

      if (payoutTxHash) {
        await markRowPaidOnServer(row, String(payoutTxHash));
      }

      setNotice(`Payout of ${row.pendingUsdc.toFixed(2)} USDC confirmed & marked paid.`);
      await loadPayouts();
    } catch (err: any) {
      setError(err?.message || 'USDC payout cancelled or failed.');
    } finally {
      setPayingAddress(null);
    }
  };

  const handleConfirmManualPaid = async () => {
    if (!manualMarkRow || !manualTxHash.trim()) return;
    setPayingAddress(manualMarkRow.referrerAddress);
    setError(null);
    setNotice(null);
    try {
      await markRowPaidOnServer(manualMarkRow, manualTxHash.trim());
      setNotice(`Manually marked ${manualMarkRow.pendingUsdc.toFixed(2)} USDC as paid.`);
      setManualMarkRow(null);
      setManualTxHash('');
      await loadPayouts();
    } catch (err: any) {
      setError(err?.message || 'Could not mark payout as paid.');
    } finally {
      setPayingAddress(null);
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const header = 'Referrer Address,Herotag,Invited Users,Pending Mints,Pending USDC,Paid Mints,Paid USDC\n';
    const lines = data.referrers.map((r) =>
      [
        r.referrerAddress,
        r.referrerHerotag || '',
        r.referredUsers,
        r.pendingMints,
        r.pendingUsdc.toFixed(2),
        r.paidMints,
        r.paidUsdc.toFixed(2)
      ].join(',')
    );
    const blob = new Blob([header + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `octos_whale_referral_payouts_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1200 }} onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '820px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '26px'
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={22} color="#2DD4BF" />
            <div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                color: 'var(--text-main)',
                margin: 0
              }}>
                Whale Referral Admin Panel
              </h3>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Admin: {shortAddr(ADMIN_WALLET_ADDRESS)} • NativeAuth Protected • 1 USDC / Mint
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="ocean-close-btn"
            aria-label="Close admin panel"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary KPIs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '10px',
          marginBottom: '16px'
        }}>
          <div style={{
            padding: '12px 14px',
            borderRadius: '14px',
            background: 'rgba(6, 16, 32, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.22)'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Referred Wallets</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#67E8F9' }}>
              {data?.totalReferrals ?? 0}
            </div>
          </div>

          <div style={{
            padding: '12px 14px',
            borderRadius: '14px',
            background: 'rgba(6, 16, 32, 0.85)',
            border: '1px solid rgba(167, 139, 250, 0.28)'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Confirmed Mints</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#C4B5FD' }}>
              {data?.totalMints ?? 0}
            </div>
          </div>

          <div style={{
            padding: '12px 14px',
            borderRadius: '14px',
            background: 'rgba(6, 16, 32, 0.85)',
            border: '1px solid rgba(250, 204, 21, 0.28)'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Pending Payouts</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#FDE047' }}>
              {(data?.totalPendingUsdc ?? 0).toFixed(2)} USDC
            </div>
          </div>

          <div style={{
            padding: '12px 14px',
            borderRadius: '14px',
            background: 'rgba(6, 16, 32, 0.85)',
            border: '1px solid rgba(45, 212, 191, 0.28)'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Paid</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#5EEAD4' }}>
              {(data?.totalPaidUsdc ?? 0).toFixed(2)} USDC
            </div>
          </div>
        </div>

        {/* Tabs + Action Buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setActiveTab('payouts')}
              className={`tab-btn ${activeTab === 'payouts' ? 'active' : ''}`}
              style={{ padding: '6px 13px', fontSize: '0.8rem' }}
            >
              Whale Payouts ({data?.referrers.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mints')}
              className={`tab-btn ${activeTab === 'mints' ? 'active' : ''}`}
              style={{ padding: '6px 13px', fontSize: '0.8rem' }}
            >
              Mint Log ({data?.mints.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('referrals')}
              className={`tab-btn ${activeTab === 'referrals' ? 'active' : ''}`}
              style={{ padding: '6px 13px', fontSize: '0.8rem' }}
            >
              All Referrals ({data?.referrals.length ?? 0})
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {data && data.referrers.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="btn-cartoon btn-neutral"
                style={{ padding: '8px 13px', fontSize: '0.8rem', borderRadius: '11px', gap: '6px' }}
              >
                <Download size={14} color="#22D3EE" />
                <span>CSV</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSyncMints}
              disabled={isSyncing || isLoading}
              className="btn-cartoon btn-primary"
              style={{ padding: '8px 14px', fontSize: '0.82rem', borderRadius: '11px', gap: '7px' }}
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : undefined} />
              <span>{isSyncing ? 'Syncing...' : 'Sync On-Chain Mints'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            marginBottom: '14px',
            borderRadius: '14px',
            background: 'rgba(244, 63, 94, 0.14)',
            border: '1px solid rgba(251, 113, 133, 0.4)',
            color: '#FDA4AF',
            fontSize: '0.8rem'
          }}>
            <AlertCircle size={16} color="#FB7185" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            marginBottom: '14px',
            borderRadius: '14px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(45, 212, 191, 0.45)',
            color: '#A7F3D0',
            fontSize: '0.8rem'
          }}>
            <CheckCircle2 size={16} color="#2DD4BF" style={{ flexShrink: 0 }} />
            <span>{notice}</span>
          </div>
        )}

        {/* Manual Mark-Paid Inline Drawer */}
        {manualMarkRow && (
          <div style={{
            padding: '14px',
            marginBottom: '14px',
            borderRadius: '16px',
            background: 'rgba(14, 116, 144, 0.22)',
            border: '1px solid rgba(34, 211, 238, 0.45)'
          }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#CFFAFE', marginBottom: '8px' }}>
              Mark {manualMarkRow.pendingUsdc.toFixed(2)} USDC as Paid Manually for{' '}
              {manualMarkRow.referrerHerotag ? `@${manualMarkRow.referrerHerotag}` : shortAddr(manualMarkRow.referrerAddress)}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={manualTxHash}
                onChange={(e) => setManualTxHash(e.target.value)}
                placeholder="Paste MultiversX USDC payout txHash..."
                className="ocean-input"
                style={{ flex: 1, minWidth: '220px', padding: '8px 12px', fontSize: '0.8rem', fontFamily: 'monospace' }}
              />
              <button
                type="button"
                onClick={handleConfirmManualPaid}
                disabled={!manualTxHash.trim() || payingAddress !== null}
                className="btn-cartoon btn-primary"
                style={{ padding: '8px 14px', fontSize: '0.8rem', borderRadius: '10px' }}
              >
                Confirm Paid
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualMarkRow(null);
                  setManualTxHash('');
                }}
                className="btn-cartoon btn-neutral"
                style={{ padding: '8px 12px', fontSize: '0.8rem', borderRadius: '10px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Tab Body */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Loading referral data from Supabase...
          </div>
        ) : activeTab === 'payouts' ? (
          !data || data.referrers.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '28px',
              borderRadius: '16px',
              background: 'rgba(6, 16, 32, 0.72)',
              border: '1px dashed rgba(56, 189, 248, 0.22)',
              color: 'var(--text-muted)',
              fontSize: '0.86rem'
            }}>
              No Whale referrals recorded yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.referrers.map((row) => (
                <div
                  key={row.referrerAddress}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    background: 'rgba(6, 16, 32, 0.85)',
                    border: '1px solid rgba(56, 189, 248, 0.2)'
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                        {row.referrerHerotag ? `@${row.referrerHerotag}` : shortAddr(row.referrerAddress)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(row.referrerAddress)}
                        title="Copy full Whale address"
                        style={{
                          background: 'rgba(15, 34, 62, 0.9)',
                          border: '1px solid rgba(56, 189, 248, 0.25)',
                          borderRadius: '6px',
                          padding: '3px 6px',
                          color: copiedAddr === row.referrerAddress ? '#2DD4BF' : '#7DD3FC',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}
                      >
                        {copiedAddr === row.referrerAddress ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </div>
                    <div style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                      {row.referrerAddress}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#7DD3FC', marginTop: '3px' }}>
                      {row.referredUsers} invited • {row.pendingMints} pending mints • {row.paidUsdc.toFixed(2)} USDC paid
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      color: row.pendingUsdc > 0 ? '#FDE047' : '#64748B',
                      marginRight: '4px'
                    }}>
                      {row.pendingUsdc.toFixed(2)} USDC
                    </span>

                    <button
                      type="button"
                      onClick={() => handlePayUsdc(row)}
                      disabled={row.pendingUsdc <= 0 || payingAddress !== null}
                      className="btn-cartoon btn-lilac"
                      style={{
                        padding: '8px 13px',
                        fontSize: '0.78rem',
                        borderRadius: '10px',
                        gap: '5px',
                        opacity: row.pendingUsdc <= 0 ? 0.45 : 1
                      }}
                    >
                      <Send size={13} />
                      <span>{payingAddress === row.referrerAddress ? 'Signing...' : 'Pay USDC'}</span>
                    </button>

                    {row.pendingUsdc > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setManualMarkRow(row);
                          setManualTxHash('');
                        }}
                        disabled={payingAddress !== null}
                        className="btn-cartoon btn-neutral"
                        style={{
                          padding: '8px 11px',
                          fontSize: '0.76rem',
                          borderRadius: '10px'
                        }}
                      >
                        Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'mints' ? (
          !data || data.mints.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No confirmed referral mints synced yet. Click &quot;Sync On-Chain Mints&quot; to scan the contract.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.mints.map((m) => (
                <div
                  key={m.tx_hash}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'rgba(6, 16, 32, 0.82)',
                    border: '1px solid rgba(56, 189, 248, 0.18)',
                    fontSize: '0.78rem'
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                      Minter: <span style={{ fontFamily: 'monospace', color: '#67E8F9' }}>{shortAddr(m.minter_address)}</span>
                      {' → '}
                      Whale: <span style={{ fontFamily: 'monospace', color: '#5EEAD4' }}>{shortAddr(m.referrer_address)}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <span>{m.mint_quantity} mint(s) • +{m.rewardUsdc.toFixed(2)} USDC</span>
                      <a
                        href={`https://explorer.multiversx.com/transactions/${m.tx_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#7DD3FC', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                      >
                        <span>Mint Tx</span>
                        <ExternalLink size={11} />
                      </a>
                      {m.payout_tx_hash && (
                        <a
                          href={`https://explorer.multiversx.com/transactions/${m.payout_tx_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#6EE7B7', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                        >
                          <span>Payout Tx</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>

                  <span style={{
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: m.status === 'paid' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                    border: `1px solid ${m.status === 'paid' ? '#2DD4BF' : '#FBBF24'}`,
                    color: m.status === 'paid' ? '#6EE7B7' : '#FDE68A',
                    textTransform: 'uppercase'
                  }}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )
        ) : (
          !data || data.referrals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No referred wallets registered yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.referrals.map((r) => (
                <div
                  key={r.referee_address}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'rgba(6, 16, 32, 0.82)',
                    border: '1px solid rgba(56, 189, 248, 0.18)',
                    fontSize: '0.78rem'
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                      Invited: <span style={{ fontFamily: 'monospace', color: '#67E8F9' }}>{shortAddr(r.referee_address)}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Referrer: <strong style={{ color: '#5EEAD4' }}>{r.referrer_herotag ? `@${r.referrer_herotag}` : shortAddr(r.referrer_address)}</strong> ({r.referrer_octos_count} Octos)
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {new Date(r.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};
