import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { StatCard } from '../components/ui/StatCard.js';
import { Badge } from '../components/ui/Badge.js';
import { useAuth } from '../hooks/useAuth.js';
import {
  DollarSign,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal.js';

// Demo data
const DEMO_PAYOUTS = [
  { id: 'p1', amount: 12500, status: 'completed', requestedAt: '2026-05-28T10:00:00Z', processedAt: '2026-05-29T14:00:00Z', method: 'Bank Transfer', accountEnding: '4521' },
  { id: 'p2', amount: 8700, status: 'completed', requestedAt: '2026-05-21T11:30:00Z', processedAt: '2026-05-22T16:00:00Z', method: 'Bank Transfer', accountEnding: '4521' },
  { id: 'p3', amount: 15200, status: 'completed', requestedAt: '2026-05-14T09:00:00Z', processedAt: '2026-05-15T12:00:00Z', method: 'Bank Transfer', accountEnding: '4521' },
  { id: 'p4', amount: 6300, status: 'pending', requestedAt: '2026-05-31T08:00:00Z', processedAt: null, method: 'Bank Transfer', accountEnding: '4521' },
  { id: 'p5', amount: 9800, status: 'completed', requestedAt: '2026-05-07T10:00:00Z', processedAt: '2026-05-08T15:00:00Z', method: 'Bank Transfer', accountEnding: '4521' },
];

const DEMO_TRANSACTIONS = [
  { id: 't1', type: 'credit', description: 'Order #1042 — Butter Chicken + Naan', amount: 877, date: '2026-05-31T18:30:00Z' },
  { id: 't2', type: 'credit', description: 'Order #1041 — Paneer Tikka + Dal', amount: 416, date: '2026-05-31T14:15:00Z' },
  { id: 't3', type: 'debit', description: 'Withdrawal — Bank Transfer ****4521', amount: 6300, date: '2026-05-31T08:00:00Z' },
  { id: 't4', type: 'credit', description: 'Order #1040 — Biryani', amount: 272, date: '2026-05-30T20:45:00Z' },
  { id: 't5', type: 'credit', description: 'Order #1039 — Fish Curry + Rice', amount: 408, date: '2026-05-30T13:00:00Z' },
  { id: 't6', type: 'credit', description: 'Order #1038 — Tandoori Chicken', amount: 357, date: '2026-05-30T19:30:00Z' },
  { id: 't7', type: 'credit', description: 'Order #1037 — Dal Makhani + Naan', amount: 238, date: '2026-05-29T21:00:00Z' },
  { id: 't8', type: 'debit', description: 'Withdrawal — Bank Transfer ****4521', amount: 12500, date: '2026-05-28T10:00:00Z' },
];

export const PayoutsPage = () => {
  const { restaurant } = useAuth();
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [payouts, setPayouts] = useState(DEMO_PAYOUTS);

  const availableBalance = 18420;
  const totalEarnings = 135000;
  const totalWithdrawn = 46500;
  const pendingAmount = payouts.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);

  const handleWithdraw = () => {
    const amount = Number(withdrawAmount);
    if (!amount || amount < 500 || amount > availableBalance) return;

    setPayouts(prev => [{
      id: `p${Date.now()}`,
      amount,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      processedAt: null,
      method: 'Bank Transfer',
      accountEnding: '4521',
    }, ...prev]);

    setShowWithdrawModal(false);
    setWithdrawAmount('');
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const formatTime = (d: string) => new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <PageContainer
      title="Payouts & Earnings"
      subtitle="Track your earnings and request withdrawals"
      action={
        <button
          onClick={() => setShowWithdrawModal(true)}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-bold text-sm rounded-2xl transition-all active:scale-95 shadow-lg shadow-brand-primary/20"
        >
          <Wallet size={18} />
          <span>Withdraw</span>
        </button>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Available Balance" value={`$${availableBalance.toLocaleString()}`} icon={Wallet} color="green" />
        <StatCard title="Total Earnings" value={`$${totalEarnings.toLocaleString()}`} icon={DollarSign} trend={14} trendLabel="this month" color="orange" />
        <StatCard title="Withdrawn" value={`$${totalWithdrawn.toLocaleString()}`} icon={ArrowUpRight} color="blue" />
        <StatCard title="Pending" value={`$${pendingAmount.toLocaleString()}`} icon={Clock} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payout History */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-4">Payout History</h3>
          <div className="space-y-3">
            {payouts.map((payout) => (
              <div key={payout.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/8 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    payout.status === 'completed'
                      ? 'bg-emerald-500/15 border-emerald-500/20'
                      : payout.status === 'pending'
                        ? 'bg-amber-500/15 border-amber-500/20'
                        : 'bg-rose-500/15 border-rose-500/20'
                  }`}>
                    {payout.status === 'completed' ? (
                      <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : payout.status === 'pending' ? (
                      <Clock size={18} className="text-amber-400" />
                    ) : (
                      <XCircle size={18} className="text-rose-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">${payout.amount.toLocaleString()}</p>
                    <p className="text-[10px] text-white/40">{payout.method} ****{payout.accountEnding}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={payout.status === 'completed' ? 'success' : payout.status === 'pending' ? 'warning' : 'error'}>
                    {payout.status}
                  </Badge>
                  <p className="text-[10px] text-white/30 mt-1">{formatDate(payout.requestedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-4">Recent Transactions</h3>
          <div className="space-y-2">
            {DEMO_TRANSACTIONS.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/8 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    tx.type === 'credit'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}>
                    {tx.type === 'credit' ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white/70 truncate">{tx.description}</p>
                    <p className="text-[10px] text-white/30">{formatDate(tx.date)} • {formatTime(tx.date)}</p>
                  </div>
                </div>
                <span className={`text-sm font-bold shrink-0 ${
                  tx.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {tx.type === 'credit' ? '+' : '-'}${tx.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Withdrawal Modal */}
      <Modal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        title="Request Withdrawal"
        size="sm"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/15 text-center">
            <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1">Available Balance</p>
            <p className="text-3xl font-extrabold text-white">${availableBalance.toLocaleString()}</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Withdrawal Amount ($)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Min $500"
                min={500}
                max={availableBalance}
                className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:outline-none focus:border-brand-primary transition-colors"
              />
            </div>
            <p className="text-[10px] text-white/30 mt-1">Minimum withdrawal: $500 • Processing time: 24-48 hours</p>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <p className="text-xs text-white/50 font-medium">Transfer to</p>
            <p className="text-sm text-white font-semibold">Bank Account ****4521</p>
          </div>

          <button
            onClick={handleWithdraw}
            disabled={!withdrawAmount || Number(withdrawAmount) < 500 || Number(withdrawAmount) > availableBalance}
            className="w-full py-4 bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white font-extrabold text-sm rounded-2xl transition-all active:scale-95 shadow-lg shadow-brand-primary/20 disabled:opacity-50"
          >
            Request Withdrawal
          </button>
        </div>
      </Modal>
    </PageContainer>
  );
};
