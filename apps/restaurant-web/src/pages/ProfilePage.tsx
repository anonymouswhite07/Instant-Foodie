import React, { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer.js';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';
import {
  Store,
  MapPin,
  Phone,
  Mail,
  Clock,
  Camera,
  Save,
  Globe,
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface HoursForm {
  [day: string]: { open: string; close: string; closed: boolean };
}

export const ProfilePage = () => {
  const { restaurant, updateRestaurant } = useAuth();
  
  const [name, setName] = useState(restaurant?.name || 'My Restaurant');
  const [description, setDescription] = useState(restaurant?.description || 'Premium Indian cuisine crafted with love and authentic spices. Family recipes passed down through generations.');
  const [address, setAddress] = useState(restaurant?.address || '42 MG Road, Sector 14, Gurgaon, Haryana 122001');
  const [phone, setPhone] = useState(restaurant?.phone || '+91 98765 43210');
  const [cuisines, setCuisines] = useState(restaurant?.cuisines?.join(', ') || 'North Indian, Mughlai, Chinese');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [hours, setHours] = useState<HoursForm>(() => {
    const h: HoursForm = {};
    DAYS.forEach(d => {
      const dayHours = restaurant?.openingHours?.[d.toLowerCase()];
      h[d] = {
        open: dayHours?.open || '10:00',
        close: dayHours?.close || '22:00',
        closed: false,
      };
    });
    return h;
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      if (restaurant?._id) {
        const openingHours: Record<string, { open: string; close: string }> = {};
        Object.entries(hours).forEach(([day, vals]) => {
          if (!vals.closed) {
            openingHours[day.toLowerCase()] = { open: vals.open, close: vals.close };
          }
        });

        await api.put(`/restaurants/${restaurant._id}`, {
          name,
          description,
          address,
          phone,
          cuisines: cuisines.split(',').map(c => c.trim()),
          openingHours,
        });

        updateRestaurant({
          name,
          description,
          address,
          phone,
          cuisines: cuisines.split(',').map(c => c.trim()),
          openingHours,
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Failed to save profile:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer
      title="Restaurant Profile"
      subtitle="Update your restaurant information and hours"
      action={
        <button
          onClick={handleSave}
          disabled={saving}
          className={`flex items-center gap-2 px-5 py-3 font-bold text-sm rounded-2xl transition-all active:scale-95 shadow-lg ${
            saved
              ? 'bg-emerald-500 text-white shadow-emerald-500/20'
              : 'bg-gradient-to-r from-brand-primary to-brand-secondary hover:brightness-110 text-white shadow-brand-primary/20'
          } disabled:opacity-50`}
        >
          <Save size={18} />
          <span>{saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Changes'}</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Store size={18} className="text-brand-primary" />
              Basic Information
            </h3>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Restaurant Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Cuisines (comma separated)</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
                <input
                  type="text"
                  value={cuisines}
                  onChange={(e) => setCuisines(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Contact & Address */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <MapPin size={18} className="text-brand-primary" />
              Contact & Location
            </h3>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-white/30 h-4 w-4" />
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary transition-colors resize-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 h-4 w-4" />
                  <input
                    type="email"
                    value={restaurant?.name ? `contact@${restaurant.name.toLowerCase().replace(/\s+/g, '')}.com` : ''}
                    readOnly
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/40 text-sm cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Opening Hours */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock size={18} className="text-brand-primary" />
              Opening Hours
            </h3>

            <div className="space-y-3">
              {DAYS.map((day) => (
                <div key={day} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-sm font-semibold text-white w-28">{day}</span>
                  
                  {hours[day].closed ? (
                    <span className="text-xs text-rose-400 font-bold">Closed</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={hours[day].open}
                        onChange={(e) => setHours(prev => ({
                          ...prev,
                          [day]: { ...prev[day], open: e.target.value }
                        }))}
                        className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary transition-colors"
                      />
                      <span className="text-white/30 text-xs">to</span>
                      <input
                        type="time"
                        value={hours[day].close}
                        onChange={(e) => setHours(prev => ({
                          ...prev,
                          [day]: { ...prev[day], close: e.target.value }
                        }))}
                        className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-brand-primary transition-colors"
                      />
                    </div>
                  )}
                  
                  <button
                    onClick={() => setHours(prev => ({
                      ...prev,
                      [day]: { ...prev[day], closed: !prev[day].closed }
                    }))}
                    className={`ml-auto px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                      hours[day].closed
                        ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/25'
                        : 'bg-rose-500/10 border-rose-500/15 text-rose-400 hover:bg-rose-500/20'
                    }`}
                  >
                    {hours[day].closed ? 'Open' : 'Close'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Preview & Images */}
        <div className="space-y-6">
          {/* Restaurant Preview Card */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-4">Preview</h3>
            
            {/* Banner placeholder */}
            <div className="h-32 rounded-xl bg-gradient-to-br from-brand-primary/20 to-brand-secondary/10 border border-white/5 flex items-center justify-center mb-4 group cursor-pointer hover:border-brand-primary/30 transition-colors">
              <div className="text-center">
                <Camera size={24} className="text-white/20 mx-auto mb-1 group-hover:text-brand-primary transition-colors" />
                <p className="text-[10px] text-white/30 font-medium">Click to upload banner</p>
              </div>
            </div>

            {/* Logo */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-14 w-14 rounded-xl bg-brand-primary/20 border border-brand-primary/25 flex items-center justify-center cursor-pointer group hover:border-brand-primary/50 transition-colors">
                {restaurant?.logo ? (
                  <img src={restaurant.logo} alt="" className="h-full w-full rounded-xl object-cover" />
                ) : (
                  <Camera size={20} className="text-white/20 group-hover:text-brand-primary transition-colors" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{name || 'Restaurant Name'}</p>
                <p className="text-[10px] text-white/40">{cuisines || 'Cuisine type'}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-2 rounded-lg bg-white/5">
                <p className="text-lg font-extrabold text-white">{restaurant?.rating || 4.6}</p>
                <p className="text-[9px] text-white/40 font-bold uppercase">Rating</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-white/5">
                <p className="text-lg font-extrabold text-white">{restaurant?.totalRatings || 245}</p>
                <p className="text-[9px] text-white/40 font-bold uppercase">Reviews</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-white/5">
                <p className="text-lg font-extrabold text-white">{restaurant?.commission || 15}%</p>
                <p className="text-[9px] text-white/40 font-bold uppercase">Commission</p>
              </div>
            </div>
          </div>

          {/* Status Card */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-4">Account Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-xs text-white/60 font-medium">Approval Status</span>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                  restaurant?.isApproved !== false
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/15 text-amber-400 border-amber-500/20'
                }`}>
                  {restaurant?.isApproved !== false ? 'Approved' : 'Pending'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-xs text-white/60 font-medium">Store Status</span>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                  restaurant?.isOpen !== false
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                    : 'bg-rose-500/15 text-rose-400 border-rose-500/20'
                }`}>
                  {restaurant?.isOpen !== false ? 'Open' : 'Closed'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
