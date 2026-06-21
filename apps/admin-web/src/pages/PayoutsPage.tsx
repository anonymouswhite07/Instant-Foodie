import React, { useEffect, useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { DataTable } from '../components/ui/DataTable.js';
import { Badge } from '../components/ui/Badge.js';
import { api } from '../services/api.js';
import { DollarSign, CheckCircle2, XCircle, Phone, Calendar, Award, AlertCircle } from 'lucide-react';

interface WithdrawalRequest {
  _id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface RiderPayout {
  _id: string;
  name: string;
  phone: string;
  earnings: {
    total: number;
    withdrawn: number;
  };
  withdrawalRequests: WithdrawalRequest[];
}

// Flattened row format for simple DataTable display
interface PayoutRow {
  riderId: string;
  riderName: string;
  riderPhone: string;
  requestId: string;
  amount: number;
  riderBalance: number;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const PayoutsPage = () => {
  const [payoutRows, setPayoutRows] = useState<PayoutRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayouts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const res = await api.get<any>('/admin/payouts');
      if (res.success && res.data) {
        // Flatten nested rider withdrawal requests
        const flattened: PayoutRow[] = [];
        res.data.forEach((rider: RiderPayout) => {
          rider.withdrawalRequests.forEach((req) => {
            if (req.status === 'pending') {
              flattened.push({
                riderId: rider._id,
                riderName: rider.name,
                riderPhone: rider.phone,
                requestId: req._id,
                amount: req.amount,
                riderBalance: rider.earnings?.total || 0,
                createdAt: req.createdAt,
                status: req.status
              });
            }
          });
        });
        setPayoutRows(flattened);
      } else {
        throw new Error(res.message || 'Failed to retrieve withdrawals');
      }
    } catch (err: any) {
      console.error(err);
      setError('Backend connection failed. Displaying simulated pending payout withdrawals.');
      
      // Sandbox fallback data for pristine aesthetics
      setPayoutRows([
        {
          riderId: 'r1',
          riderName: 'Rajesh Kumar',
          riderPhone: '+919988776655',
          requestId: 'w1',
          amount: 3500,
          riderBalance: 4200,
          createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          status: 'pending'
        },
        {
          riderId: 'r2',
          riderName: 'Amit Patel',
          riderPhone: '+919876123456',
          requestId: 'w2',
          amount: 2500,
          riderBalance: 2500,
          createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
          status: 'pending'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, []);

  const handleProcessWithdrawal = async (row: PayoutRow, approved: boolean) => {
    try {
      // Optimistic state update
      setPayoutRows(prev => prev.filter(r => r.requestId !== row.requestId));

      await api.put('/admin/payouts/approve', {
        riderId: row.riderId,
        requestId: row.requestId,
        approved
      });
    } catch (err) {
      console.error('Failed to process payout decision:', err);
      fetchPayouts();
    }
  };

  const columns = [
    {
      header: 'Delivery Courier Details',
      render: (row: PayoutRow) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 shrink-0 font-bold">
            {row.riderName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="font-extrabold text-white text-sm leading-none mb-1.5">{row.riderName}</h4>
            <div className="flex items-center gap-1 text-[9px] text-white/30 font-semibold tracking-wider uppercase">
              <Phone size={10} />
              <span>{row.riderPhone}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Requested Amount',
      render: (row: PayoutRow) => (
        <div className="text-white font-extrabold text-sm flex items-center gap-0.5">
          <span className="text-emerald-400">₹{row.amount.toLocaleString()}</span>
        </div>
      ),
    },
    {
      header: 'Agent Wallet Balance',
      render: (row: PayoutRow) => (
        <div className="text-xs text-white/60 font-semibold">
          Current: <span className="text-white">₹{row.riderBalance.toLocaleString()}</span>
        </div>
      ),
    },
    {
      header: 'Requested Date',
      render: (row: PayoutRow) => (
        <div className="flex items-center gap-1.5 text-xs text-white/40">
          <Calendar size={13} className="text-white/20 shrink-0" />
          <span>{new Date(row.createdAt).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      header: 'Logistics Checks',
      render: (row: PayoutRow) => {
        const canSettle = row.riderBalance >= row.amount;
        return (
          <Badge color={canSettle ? 'success' : 'danger'}>
            {canSettle ? 'sufficient funds' : 'insufficient balance'}
          </Badge>
        );
      },
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (row: PayoutRow) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => handleProcessWithdrawal(row, true)}
            disabled={row.riderBalance < row.amount}
            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 text-white text-xs font-bold transition-all disabled:opacity-40 flex items-center gap-1"
          >
            <CheckCircle2 size={13} />
            <span>Approve Payout</span>
          </button>
          <button
            onClick={() => handleProcessWithdrawal(row, false)}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-transparent text-rose-400 hover:text-white text-xs font-bold transition-all flex items-center gap-1"
          >
            <XCircle size={13} />
            <span>Decline</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer
      title="Payout Settlements"
      subtitle="Verify account balances, settle delivery courier withdraw requests, and approve direct payouts."
    >
      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-6 flex items-center gap-3">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <DataTable
        title="Pending Agent Withdrawals"
        data={payoutRows}
        columns={columns}
        loading={loading}
      />
    </PageContainer>
  );
};
