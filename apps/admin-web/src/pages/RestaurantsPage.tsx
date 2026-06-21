import React, { useEffect, useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { DataTable } from '../components/ui/DataTable.js';
import { Badge } from '../components/ui/Badge.js';
import { Modal } from '../components/ui/Modal.js';
import { api } from '../services/api.js';
import {
  UtensilsCrossed,
  Plus,
  Percent,
  CheckCircle,
  AlertCircle,
  MapPin,
  Mail,
  User,
  Star,
  Lock,
  Globe,
  Settings2
} from 'lucide-react';

interface RestaurantRecord {
  _id: string;
  name: string;
  description: string;
  logo?: string;
  banner?: string;
  owner: {
    name: string;
    email: string;
  };
  address: string;
  city: string;
  lat: number;
  lng: number;
  cuisines: string[];
  rating?: number;
  isOpen: boolean;
  isApproved: boolean;
  commission: number;
  createdAt: string;
}

export const RestaurantsPage = () => {
  const [restaurants, setRestaurants] = useState<RestaurantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'approved' | 'pending'>('approved');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantRecord | null>(null);
  const [commissionRstId, setCommissionRstId] = useState<string | null>(null);
  const [commissionVal, setCommissionVal] = useState<number>(15);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(28.6139);
  const [lng, setLng] = useState(77.2090);
  const [cuisines, setCuisines] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const query = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        approved: (activeTab === 'approved').toString(),
        ...(search && { search }),
      });

      const res = await api.get<any>(`/admin/restaurants?${query.toString()}`);
      if (res.success && res.data) {
        setRestaurants(res.data);
        if (res.pagination) {
          setTotalPages(res.pagination.pages);
        }
      } else {
        throw new Error(res.message || 'Failed to retrieve merchants');
      }
    } catch (err: any) {
      console.error(err);
      setError('Backend connection failed. Displaying simulated platform merchants.');
      
      // Sandbox fallback data for pristine aesthetics
      const mockRestaurants: RestaurantRecord[] = [
        {
          _id: 'rst1',
          name: 'The Burger Club',
          description: 'Premium gourmet burgers and thick shakes.',
          logo: '',
          banner: '',
          owner: { name: 'Manish Verma', email: 'owner.burger@foodie.com' },
          address: 'Connaught Place, Central Delhi',
          city: 'Delhi',
          lat: 28.6304,
          lng: 77.2177,
          cuisines: ['Burgers', 'American', 'Beverages'],
          rating: 4.6,
          isOpen: true,
          isApproved: true,
          commission: 15,
          createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
        },
        {
          _id: 'rst2',
          name: 'Wok & Roll',
          description: 'Delicious pan-Asian noodle dishes.',
          logo: '',
          banner: '',
          owner: { name: 'Lin Wong', email: 'owner.wok@foodie.com' },
          address: 'Koramangala 5th Block',
          city: 'Bangalore',
          lat: 12.9348,
          lng: 77.6189,
          cuisines: ['Chinese', 'Asian', 'Noodles'],
          rating: 4.3,
          isOpen: false,
          isApproved: true,
          commission: 18,
          createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
        },
        {
          _id: 'rst3',
          name: 'La Pizzeria',
          description: 'Fresh woodfired Italian pizzas.',
          logo: '',
          banner: '',
          owner: { name: 'Giovanni Rossi', email: 'owner.pizza@foodie.com' },
          address: 'Bandra West, Link Road',
          city: 'Mumbai',
          lat: 19.0607,
          lng: 72.8362,
          cuisines: ['Italian', 'Pizza', 'Pasta'],
          isOpen: false,
          isApproved: false,
          commission: 15,
          createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        }
      ];

      setRestaurants(mockRestaurants.filter(r => r.isApproved === (activeTab === 'approved')));
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, [page, activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 1) {
        fetchRestaurants();
      } else {
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleApproveStatus = async (id: string, approve: boolean) => {
    try {
      setRestaurants(prev => prev.filter(r => r._id !== id));
      setSelectedRestaurant(null);
      await api.put(`/admin/restaurants/${id}/approve`, { approved: approve });
    } catch (err) {
      console.error(err);
      fetchRestaurants();
    }
  };

  const handleUpdateCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commissionRstId) return;

    try {
      setRestaurants(prev =>
        prev.map(r => (r._id === commissionRstId ? { ...r, commission: commissionVal } : r))
      );
      setCommissionRstId(null);
      await api.put(`/admin/restaurants/${commissionRstId}/commission`, { commission: commissionVal });
    } catch (err) {
      console.error(err);
      fetchRestaurants();
    }
  };

  const handleCreateRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const cuisineList = cuisines.split(',').map(c => c.trim()).filter(Boolean);
      const payload = {
        name,
        description,
        city,
        address,
        lat: Number(lat),
        lng: Number(lng),
        cuisines: cuisineList,
        owner: {
          name: ownerName,
          email: ownerEmail,
          password: ownerPassword
        }
      };

      const res = await api.post<any>('/admin/restaurants', payload);
      if (res.success) {
        setShowCreateModal(false);
        fetchRestaurants();
        // Reset state
        setName('');
        setDescription('');
        setCity('');
        setAddress('');
        setCuisines('');
        setOwnerName('');
        setOwnerEmail('');
        setOwnerPassword('');
      } else {
        throw new Error(res.message || 'Creation failed');
      }
    } catch (err: any) {
      alert(err.message || 'Error creating restaurant. Try again.');
    } finally {
      setFormLoading(false);
    }
  };

  const columns = [
    {
      header: 'Merchant Details',
      render: (row: RestaurantRecord) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 shrink-0 font-bold">
            <UtensilsCrossed size={18} className="text-brand-primary" />
          </div>
          <div>
            <h4 className="font-extrabold text-white text-sm leading-tight">{row.name}</h4>
            <span className="text-[10px] text-white/30 font-semibold tracking-wider uppercase">{row.city}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Owner Profile',
      render: (row: RestaurantRecord) => (
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-1.5 text-white/80 font-bold">
            <User size={13} className="text-white/30 shrink-0" />
            <span>{row.owner.name}</span>
          </div>
          <div className="flex items-center gap-1.5 text-white/40 font-semibold">
            <Mail size={13} className="text-white/20 shrink-0" />
            <span>{row.owner.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Cuisine Catalog',
      render: (row: RestaurantRecord) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {row.cuisines.map((c, i) => (
            <span key={i} className="text-[9px] font-bold uppercase tracking-wide bg-white/5 text-white/60 px-1.5 py-0.5 rounded border border-white/5">
              {c}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Fee Cut',
      render: (row: RestaurantRecord) => (
        <button
          onClick={() => {
            setCommissionRstId(row._id);
            setCommissionVal(row.commission);
          }}
          className="px-2.5 py-1 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary hover:bg-brand-primary hover:text-white transition-all flex items-center gap-1 text-xs font-bold"
        >
          <Percent size={12} />
          <span>{row.commission}% Commission</span>
        </button>
      ),
    },
    ...(activeTab === 'approved'
      ? [
          {
            header: 'Status',
            render: (row: RestaurantRecord) => (
              <Badge color={row.isOpen ? 'success' : 'neutral'} pulse={row.isOpen}>
                {row.isOpen ? 'open' : 'closed'}
              </Badge>
            ),
          },
          {
            header: 'Rating',
            render: (row: RestaurantRecord) => (
              <div className="flex items-center gap-1 text-xs">
                <Star size={13} className="fill-amber-400 stroke-amber-400 shrink-0" />
                <span className="text-white/80 font-bold">{row.rating || 'N/A'}</span>
              </div>
            ),
          },
        ]
      : []),
    {
      header: 'Actions',
      className: 'text-right',
      render: (row: RestaurantRecord) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => setSelectedRestaurant(row)}
            className="px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 text-xs font-bold transition-all"
          >
            Manage
          </button>
          
          {activeTab === 'pending' && (
            <>
              <button
                onClick={() => handleApproveStatus(row._id, true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 text-white text-xs font-bold transition-all inline-flex items-center gap-1"
              >
                <CheckCircle size={13} />
                <span>Approve</span>
              </button>
              <button
                onClick={() => handleApproveStatus(row._id, false)}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-transparent text-rose-400 hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1"
              >
                <AlertCircle size={13} />
                <span>Reject</span>
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageContainer
      title="Merchant Directory"
      subtitle="Verify restaurant certifications, onboard global cuisines, and configure merchant commissions."
      action={
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 active:scale-[0.98] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-brand-primary/20 glow-orange flex items-center gap-2"
        >
          <Plus size={15} />
          Onboard Restaurant
        </button>
      }
    >
      {/* Tabs */}
      <div className="flex border-b border-white/5 pb-px mb-6">
        <button
          onClick={() => {
            setActiveTab('approved');
            setPage(1);
          }}
          className={`px-6 py-3 border-b-2 text-sm font-bold uppercase tracking-wider transition-all ${
            activeTab === 'approved'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-white/40 hover:text-white/80'
          }`}
        >
          Approved Kitchens
        </button>
        <button
          onClick={() => {
            setActiveTab('pending');
            setPage(1);
          }}
          className={`px-6 py-3 border-b-2 text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 relative ${
            activeTab === 'pending'
              ? 'border-brand-primary text-brand-primary'
              : 'border-transparent text-white/40 hover:text-white/80'
          }`}
        >
          <span>Pending Approvals</span>
          {activeTab === 'approved' && restaurants.length > 0 && (
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-brand-primary"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
            </span>
          )}
        </button>
      </div>

      <DataTable
        data={restaurants}
        columns={columns}
        loading={loading}
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by brand name, city..."
        pagination={{
          currentPage: page,
          totalPages: totalPages,
          onPageChange: setPage,
        }}
      />

      {/* Commission editor Modal */}
      {commissionRstId && (
        <Modal
          isOpen={!!commissionRstId}
          onClose={() => setCommissionRstId(null)}
          title="Configure Platform Cut"
        >
          <form onSubmit={handleUpdateCommission} className="space-y-4 py-2">
            <p className="text-xs text-white/50 leading-relaxed">
              Define the percentage share deducted from each fulfilled transaction for this merchant brand.
            </p>
            <div className="relative">
              <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 h-5 w-5" />
              <input
                type="number"
                required
                min={0}
                max={100}
                value={commissionVal}
                onChange={(e) => setCommissionVal(Number(e.target.value))}
                placeholder="Platform Cut (e.g. 15)"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-brand-primary hover:bg-brand-primary/95 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all"
            >
              Update Commission Settings
            </button>
          </form>
        </Modal>
      )}

      {/* Onboard Merchant Modal */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Merchant Onboarding wizard"
        >
          <form onSubmit={handleCreateRestaurant} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 py-2">
            {/* Store details */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-brand-primary">Brand Info</h5>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Restaurant Brand Name"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brand tagline / Cuisines summary"
                rows={2}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary resize-none"
              />
              <input
                type="text"
                required
                value={cuisines}
                onChange={(e) => setCuisines(e.target.value)}
                placeholder="Cuisines (separated by comma: Pizza, Italian)"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
              />
            </div>

            {/* Location details */}
            <div className="space-y-3 pt-2 border-t border-white/5">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-brand-primary">Brand Logistics</h5>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City Hub"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Physical street address"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="any"
                  required
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  placeholder="Latitude Coordinate"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
                <input
                  type="number"
                  step="any"
                  required
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  placeholder="Longitude Coordinate"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Owner credentials */}
            <div className="space-y-3 pt-2 border-t border-white/5">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-brand-primary">Owner Credentials</h5>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Manager / Owner full name"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
              />
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="Owner Login Email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
                <input
                  type="password"
                  required
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Owner Access Password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-4.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-brand-primary/20 hover:brightness-110 disabled:opacity-50 mt-4"
            >
              {formLoading ? 'Completing Onboarding...' : 'Onboard Merchant Brand'}
            </button>
          </form>
        </Modal>
      )}

      {/* Details Modal */}
      {selectedRestaurant && (
        <Modal
          isOpen={!!selectedRestaurant}
          onClose={() => setSelectedRestaurant(null)}
          title={`Merchant: ${selectedRestaurant.name}`}
        >
          <div className="space-y-6 py-2">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="h-16 w-16 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary text-2xl font-bold shrink-0">
                <UtensilsCrossed size={28} />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-white text-lg leading-tight">{selectedRestaurant.name}</h4>
                <div className="flex items-center gap-3">
                  <Badge color={selectedRestaurant.isApproved ? 'success' : 'warning'}>
                    {selectedRestaurant.isApproved ? 'Approved Merchant' : 'Pending Verification'}
                  </Badge>
                  {selectedRestaurant.rating && (
                    <div className="flex items-center gap-1 text-xs text-white/60">
                      <Star size={12} className="fill-amber-400 stroke-amber-400" />
                      <span>{selectedRestaurant.rating} Rating</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-1">
                <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Brand Tagline</span>
                <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">{selectedRestaurant.description}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-1">
                <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Commission Margin</span>
                <p className="text-sm font-semibold text-brand-primary">{selectedRestaurant.commission}% Cut</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-1">
                <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">City Hub</span>
                <p className="text-sm font-semibold text-white/80">{selectedRestaurant.city}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-1">
                <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Street Address</span>
                <p className="text-xs text-white/80 truncate leading-relaxed">{selectedRestaurant.address}</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/5">
              <h5 className="text-xs font-bold uppercase tracking-widest text-white/40">Brand Ownership</h5>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-1">
                  <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Manager Name</span>
                  <p className="text-sm font-semibold text-white/80">{selectedRestaurant.owner.name}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-1">
                  <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Manager Email</span>
                  <p className="text-sm font-semibold text-white/80 truncate">{selectedRestaurant.owner.email}</p>
                </div>
              </div>
            </div>

            {!selectedRestaurant.isApproved && (
              <div className="flex items-center gap-3 pt-4 border-t border-white/5 shrink-0">
                <button
                  onClick={() => handleApproveStatus(selectedRestaurant._id, true)}
                  className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs tracking-wider uppercase rounded-2xl transition-all shadow-lg"
                >
                  Approve Application
                </button>
                <button
                  onClick={() => handleApproveStatus(selectedRestaurant._id, false)}
                  className="flex-1 py-3.5 bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-transparent text-rose-400 hover:text-white font-extrabold text-xs tracking-wider uppercase rounded-2xl transition-all"
                >
                  Reject & Delete Brand
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </PageContainer>
  );
};
