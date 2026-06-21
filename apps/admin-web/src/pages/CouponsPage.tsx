import React, { useEffect, useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { DataTable } from '../components/ui/DataTable.js';
import { Badge } from '../components/ui/Badge.js';
import { Modal } from '../components/ui/Modal.js';
import { api } from '../services/api.js';
import { Ticket, Plus, Trash2, Calendar, Percent, AlertCircle } from 'lucide-react';

interface CouponRecord {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  isActive: boolean;
  createdAt?: string;
}

export const CouponsPage = () => {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponRecord | null>(null);
  
  // Form states
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderValue, setMinOrderValue] = useState(200);
  const [maxDiscount, setMaxDiscount] = useState(100);
  const [usageLimit, setUsageLimit] = useState(100);
  const [expiryDate, setExpiryDate] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<any>('/admin/coupons');
      if (res.success && res.data) {
        setCoupons(res.data);
      } else {
        throw new Error(res.message || 'Failed to retrieve coupons');
      }
    } catch (err: any) {
      console.error(err);
      setError('Backend connection failed. Displaying simulated platform coupons.');
      
      // Sandbox fallback data for pristine aesthetics
      setCoupons([
        {
          _id: 'cp1',
          code: 'FOODIE50',
          discountType: 'percentage',
          discountValue: 50,
          minOrderValue: 200,
          maxDiscount: 100,
          usageLimit: 500,
          usedCount: 142,
          expiryDate: new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString(),
          isActive: true,
        },
        {
          _id: 'cp2',
          code: 'WELCOME150',
          discountType: 'fixed',
          discountValue: 150,
          minOrderValue: 499,
          maxDiscount: 150,
          usageLimit: 1000,
          usedCount: 842,
          expiryDate: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          isActive: false,
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setCode('');
    setDiscountType('percentage');
    setDiscountValue(10);
    setMinOrderValue(200);
    setMaxDiscount(100);
    setUsageLimit(100);
    setExpiryDate('');
    setIsActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (coupon: CouponRecord) => {
    setEditingCoupon(coupon);
    setCode(coupon.code);
    setDiscountType(coupon.discountType);
    setDiscountValue(coupon.discountValue);
    setMinOrderValue(coupon.minOrderValue);
    setMaxDiscount(coupon.maxDiscount);
    setUsageLimit(coupon.usageLimit);
    setExpiryDate(new Date(coupon.expiryDate).toISOString().substring(0, 10));
    setIsActive(coupon.isActive);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const payload = {
        code: code.toUpperCase().replace(/\s+/g, ''),
        discountType,
        discountValue,
        minOrderValue,
        maxDiscount,
        usageLimit,
        expiryDate: new Date(expiryDate).toISOString(),
        isActive,
      };

      let res;
      if (editingCoupon) {
        setCoupons(prev =>
          prev.map(c => (c._id === editingCoupon._id ? { ...c, ...payload } : c))
        );
        res = await api.put<any>(`/admin/coupons/${editingCoupon._id}`, payload);
      } else {
        res = await api.post<any>('/admin/coupons', payload);
      }
      setShowModal(false);
      fetchCoupons();
    } catch (err) {
      console.error(err);
      fetchCoupons();
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this discount coupon?')) return;

    try {
      setCoupons(prev => prev.filter(c => c._id !== id));
      await api.delete(`/admin/coupons/${id}`);
    } catch (err) {
      console.error(err);
      fetchCoupons();
    }
  };

  const columns = [
    {
      header: 'Coupon Code',
      render: (row: CouponRecord) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 shrink-0">
            <Ticket size={18} className="text-brand-primary" />
          </div>
          <div>
            <h4 className="font-extrabold text-white text-sm tracking-widest">{row.code}</h4>
            <span className="text-[9px] text-white/30 font-semibold tracking-wider uppercase">ID: {row._id}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Voucher Rate',
      render: (row: CouponRecord) => (
        <div className="space-y-1 text-xs">
          <div className="text-white/80 font-bold capitalize">
            {row.discountType === 'percentage' ? `${row.discountValue}% Off` : `₹${row.discountValue} Flat`}
          </div>
          <div className="text-[10px] text-white/30 font-semibold">
            Max Cut: ₹{row.maxDiscount}
          </div>
        </div>
      ),
    },
    {
      header: 'Usage Limits',
      render: (row: CouponRecord) => (
        <div className="space-y-1 text-xs">
          <div className="text-white/80 font-bold">
            Used: <span className="text-brand-primary">{row.usedCount}</span> / {row.usageLimit}
          </div>
          <div className="text-[10px] text-white/30 font-semibold">
            Min Order Threshold: ₹{row.minOrderValue}
          </div>
        </div>
      ),
    },
    {
      header: 'Expiry Date',
      render: (row: CouponRecord) => (
        <div className="flex items-center gap-1.5 text-xs text-white/40">
          <Calendar size={13} className="text-white/20 shrink-0" />
          <span>{new Date(row.expiryDate).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      header: 'Live State',
      render: (row: CouponRecord) => (
        <Badge color={row.isActive && new Date(row.expiryDate) > new Date() ? 'success' : 'danger'}>
          {row.isActive && new Date(row.expiryDate) > new Date() ? 'active' : 'expired / disabled'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (row: CouponRecord) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => handleOpenEdit(row)}
            className="px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 text-xs font-bold transition-all"
          >
            Edit
          </button>
          <button
            onClick={() => handleDelete(row._id)}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-transparent text-rose-400 hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1"
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer
      title="Discount Vouchers"
      subtitle="Publish promotional codes, define cart order limits, and audit coupon marketing campaign usage."
      action={
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 active:scale-[0.98] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-brand-primary/20 glow-orange flex items-center gap-2"
        >
          <Plus size={15} />
          Create Coupon
        </button>
      }
    >
      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-6 flex items-center gap-3">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <DataTable
        data={coupons}
        columns={columns}
        loading={loading}
      />

      {/* Create/Edit Coupon Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={editingCoupon ? 'Update Discount Coupon' : 'Create Discount Coupon'}
        >
          <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 py-2">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Voucher Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="PROMOCODE (e.g. FOODIE50)"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary font-mono tracking-widest"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Discount Type</label>
                <select
                  required
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as any)}
                  className="w-full px-3 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                >
                  <option value="percentage" className="bg-[#121214]">Percentage Share (%)</option>
                  <option value="fixed" className="bg-[#121214]">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Discount Rate</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  placeholder="Discount Rate"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Min Cart Threshold</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={minOrderValue}
                  onChange={(e) => setMinOrderValue(Number(e.target.value))}
                  placeholder="Min Order Value"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Max Cap Cut (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(Number(e.target.value))}
                  placeholder="Max Discount Value"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Voucher Global Limit</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(Number(e.target.value))}
                  placeholder="Usage limit count"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5">
              <div>
                <h5 className="font-bold text-white text-xs">Voucher Visibility</h5>
                <span className="text-[10px] text-white/30 font-medium">Allow customers to apply this coupon</span>
              </div>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-5 w-5 rounded-lg border-white/10 bg-white/5 text-brand-primary focus:ring-brand-primary"
              />
            </div>

            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-4.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all"
            >
              {formLoading ? 'Publishing settings...' : editingCoupon ? 'Save Changes' : 'Publish Coupon'}
            </button>
          </form>
        </Modal>
      )}
    </PageContainer>
  );
};
