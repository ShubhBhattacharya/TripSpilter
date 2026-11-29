'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sidebar } from '../../components/layout/Sidebar';
import { TopHeader } from '../../components/layout/TopHeader';
import { BottomNav } from '../../components/layout/BottomNav';
import { CreateTripModal } from '../../components/modals/CreateTripModal';
import { JoinTripModal } from '../../components/modals/JoinTripModal';
import { ScanMerchantQrModal } from '../../components/modals/ScanMerchantQrModal';
import { TripCard } from '../../components/dashboard/TripCard';
import { FeaturedTripSpotlight } from '../../components/trips/FeaturedTripSpotlight';
import { TripCardSkeleton } from '../../components/ui/Skeleton';
import { Trip } from '../../types/trip';
import { mockTrips, defaultMembers } from '../../data/mockData';
import { useAuth } from '../../components/auth/AuthProvider';
import { resolveTripCoverImage } from '../../lib/trips/destination-cover';
import { formatInr } from '../../lib/upi';
import {
  Compass,
  Plus,
  Users,
  Search,
  MapPin,
  X,
  RotateCcw,
  QrCode,
  Globe,
  Wallet,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

type StatusFilter = 'ALL' | 'ACTIVE' | 'UPCOMING' | 'COMPLETED';

export default function MyTripsPage() {
  const router = useRouter();
  const { isConfigured } = useAuth();

  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && !isConfigured;
  const [trips, setTrips] = useState<Trip[]>(() => (isDemoMode ? mockTrips : []));
  const [loading, setLoading] = useState<boolean>(isConfigured);
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateTripOpen, setIsCreateTripOpen] = useState(false);
  const [isJoinTripOpen, setIsJoinTripOpen] = useState(false);
  const [isScanMerchantOpen, setIsScanMerchantOpen] = useState(false);

  useEffect(() => {
    interface LocalCustomTrip {
      name?: string;
      destination?: string;
      startDate?: string;
      totalBudget?: number;
      spots?: Array<{ name?: string; cost?: number }>;
    }

    // Load any custom 3D trips saved locally
    const loadLocalCustomTrips = (): Trip[] => {
      try {
        const rawCustom =
          typeof window !== 'undefined' ? localStorage.getItem('tripsplit_custom_trips') : null;
        if (rawCustom) {
          const parsed = JSON.parse(rawCustom) as LocalCustomTrip[];
          if (Array.isArray(parsed)) {
            return parsed.map((c, i) => ({
              id: `local-3d-${i}`,
              title: c.name || `${c.destination || 'India'} 3D Outing`,
              tagline: `Interactive 3D itinerary for ${c.destination || 'India'}`,
              destination: c.destination || 'India',
              coverImage: resolveTripCoverImage(c.destination),
              startDate: c.startDate || new Date().toISOString().split('T')[0],
              endDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
              budget: Number(c.totalBudget) || 0,
              totalSpend: 0,
              status: 'ACTIVE',
              members: [],
              itinerary: (c.spots || []).map((s, sIdx) => ({
                id: `itin-${sIdx}`,
                day: 1,
                time: '10:00 AM',
                title: s.name || 'Tour Spot',
                category: 'Activity',
                estimatedCost: Number(s.cost) || 0,
                location: c.destination || 'India',
                mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(c.destination || 'India')}`,
                notes: 'Saved from 3D Virtual Tour',
              })),
              polls: [],
              bookings: [],
              vendorSplits: [],
              debts: [],
            }));
          }
        }
      } catch {
        // ignore
      }
      return [];
    };

    if (!isConfigured) {
      const localTrips = loadLocalCustomTrips();
      if (localTrips.length > 0) {
        const timer = setTimeout(() => {
          setTrips((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const uniqueNew = localTrips.filter((lt) => !existingIds.has(lt.id));
            return [...uniqueNew, ...prev];
          });
        }, 0);
        return () => clearTimeout(timer);
      }
      return;
    }

    async function fetchTrips() {
      try {
        setLoading(true);
        const res = await fetch('/api/trips');
        if (res.ok) {
          const data = await res.json();
          interface DbMember {
            user_id: string;
            role?: string;
            profiles?: {
              id: string;
              display_name?: string | null;
              upi_id?: string | null;
              avatar_url?: string | null;
            } | null;
          }
          interface DbTrip {
            id: string;
            title: string;
            destination: string;
            start_date: string;
            end_date: string;
            budget: number;
            cover_image?: string | null;
            status: 'ACTIVE' | 'UPCOMING' | 'COMPLETED';
            trip_members?: DbMember[];
          }

          if (Array.isArray(data.trips)) {
            const mapped: Trip[] = data.trips.map((dt: DbTrip) => ({
              id: dt.id,
              title: dt.title,
              tagline: `Exploring ${dt.destination} with zero-float UPI splits`,
              destination: dt.destination,
              coverImage: resolveTripCoverImage(dt.destination, dt.cover_image),
              startDate: dt.start_date,
              endDate: dt.end_date,
              budget: Number(dt.budget) || 0,
              totalSpend: 0,
              status: dt.status || 'ACTIVE',
              members:
                dt.trip_members?.map((tm: DbMember) => ({
                  id: tm.user_id,
                  name: tm.profiles?.display_name || 'Trip Member',
                  upiId: tm.profiles?.upi_id || 'member@upi',
                  avatar:
                    tm.profiles?.avatar_url ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
                })) || [],
              itinerary: [],
              polls: [],
              bookings: [],
              vendorSplits: [],
              debts: [],
            }));
            const localCustom = loadLocalCustomTrips();
            setTrips([...localCustom, ...mapped]);
          }
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }

    fetchTrips();
  }, [isConfigured]);

  const statusCounts = useMemo(
    () => ({
      ALL: trips.length,
      ACTIVE: trips.filter((t) => t.status === 'ACTIVE').length,
      UPCOMING: trips.filter((t) => t.status === 'UPCOMING').length,
      COMPLETED: trips.filter((t) => t.status === 'COMPLETED').length,
    }),
    [trips]
  );

  const totalBudgetPlanned = useMemo(
    () => trips.reduce((acc, t) => acc + (Number(t.budget) > 0 ? Number(t.budget) : 0), 0),
    [trips]
  );

  const filteredTrips = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return trips.filter((t) => {
      const matchesStatus = selectedStatus === 'ALL' || t.status === selectedStatus;
      const matchesSearch =
        !query ||
        t.title.toLowerCase().includes(query) ||
        t.destination.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [trips, selectedStatus, searchQuery]);

  const hasActiveFilter = selectedStatus !== 'ALL' || searchQuery.trim().length > 0;
  const showSpotlight = !loading && !hasActiveFilter && filteredTrips.length > 0;

  const featuredTrip = useMemo(() => {
    if (!showSpotlight) return null;
    return (
      filteredTrips.find((t) => t.status === 'ACTIVE') ||
      filteredTrips.find((t) => t.status === 'UPCOMING') ||
      filteredTrips[0]
    );
  }, [showSpotlight, filteredTrips]);

  const gridTrips = useMemo(() => {
    if (!featuredTrip) return filteredTrips;
    return filteredTrips.filter((t) => t.id !== featuredTrip.id);
  }, [featuredTrip, filteredTrips]);

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#172B4D] flex flex-col lg:flex-row overflow-x-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 pb-28 lg:pb-14">
        <TopHeader onScanClick={() => setIsScanMerchantOpen(true)} title="My Trips" />

        {/* Full-Bleed Dark Navy Homepage-Style Hero Band */}
        <section className="relative bg-gradient-to-b from-[#07142B] via-[#0B1C36] to-[#133163] text-white pt-7 pb-18 sm:pt-9 sm:pb-22 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-24 right-8 w-80 h-80 rounded-full bg-sky-400/15 blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none"
          />

          <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs text-[11px] font-bold uppercase tracking-wider text-sky-200">
                <Compass className="w-3.5 h-3.5 text-sky-300" />
                <span>TripSplit • Travel Workspace</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Your Travel Space
              </h1>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl">
                Organize group outings, track live trip budgets, and settle every shared bill directly via UPI with zero platform float.
              </p>

              {!loading && trips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold">
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white">
                    {statusCounts.ALL} {statusCounts.ALL === 1 ? 'Trip' : 'Trips'} Total
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/25 text-emerald-100">
                    {statusCounts.ACTIVE} Active
                  </span>
                  <span className="px-3 py-1 rounded-full bg-sky-400/15 border border-sky-300/25 text-sky-100">
                    {statusCounts.UPCOMING} Upcoming
                  </span>
                  {totalBudgetPlanned > 0 && (
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sky-100 num-inr">
                      Total Budget: {formatInr(totalBudgetPlanned)}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsJoinTripOpen(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs sm:text-sm backdrop-blur-xs active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                <Users className="w-4 h-4 text-sky-200" />
                <span>Join with Code</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCreateTripOpen(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#1666F2] to-[#0EA5E9] hover:from-[#1976FF] hover:to-[#38BDF8] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-slate-950/30 ring-1 ring-white/20 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Trip</span>
              </button>
            </div>
          </div>
        </section>

        {/* Overlapping White Search & Filter Command Dock */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20">
          <section
            aria-label="Search and filter trips"
            className="bg-white rounded-3xl border border-[#DCE4EF] shadow-[0_20px_50px_rgba(11,28,54,0.10)] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
          >
            <div className="relative flex-1 lg:max-w-md min-w-0">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search trips by name or destination"
                placeholder="Search by trip name or destination..."
                className="w-full pl-10 pr-9 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-2xl text-xs sm:text-sm font-medium text-[#172B4D] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1666F2]/10 focus:border-[#1666F2] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#64748B] hover:text-[#172B4D] hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
              {(
                [
                  { id: 'ALL', label: 'All Trips' },
                  { id: 'ACTIVE', label: 'Active Outings' },
                  { id: 'UPCOMING', label: 'Upcoming' },
                  { id: 'COMPLETED', label: 'Completed' },
                ] as const
              ).map((tab) => {
                const isSelected = selectedStatus === tab.id;
                const count = statusCounts[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedStatus(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#173B70] text-white shadow-xs'
                        : 'bg-[#F4F7FB] text-[#475569] hover:text-[#172B4D] hover:bg-[#E7EEF7]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {!loading && (
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full num-inr ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-white text-[#64748B] border border-[#E5EAF1]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-7 max-w-7xl mx-auto w-full space-y-8">
          {/* Trips Loading / Empty / Spotlight + Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <TripCardSkeleton />
              <TripCardSkeleton />
              <TripCardSkeleton />
            </div>
          ) : filteredTrips.length === 0 ? (
            <section className="rounded-3xl bg-white border border-[#E5EAF1] px-6 py-12 sm:py-16 text-center flex flex-col items-center justify-center shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-[#EBF5FB] border border-[#BFDBFE]/60 text-[#1666F2] flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8" />
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold text-[#172B4D] mb-2">
                {hasActiveFilter ? 'No matching trips found' : 'No trips in your space yet'}
              </h2>

              <p className="text-xs sm:text-sm text-[#64748B] max-w-md mb-6 leading-relaxed">
                {searchQuery.trim()
                  ? `No outings matched "${searchQuery.trim()}". Try clearing the search or checking another filter.`
                  : selectedStatus !== 'ALL'
                    ? 'There are no trips in this status category yet. View all trips or start a new itinerary.'
                    : 'Create your first group trip or join with an invite code to track budgets and direct UPI splits.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedStatus('ALL');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#DCE4EF] bg-[#F8FAFC] hover:bg-slate-100 text-[#172B4D] font-bold text-xs transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filters</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsJoinTripOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#DCE4EF] bg-white hover:bg-[#F8FAFC] text-[#172B4D] font-bold text-xs transition-all cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5 text-[#173B70]" />
                  <span>Join with Code</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCreateTripOpen(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1666F2] hover:bg-[#173B70] text-white font-bold text-xs shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Trip</span>
                </button>
              </div>
            </section>
          ) : (
            <>
              {featuredTrip && <FeaturedTripSpotlight trip={featuredTrip} />}

              {gridTrips.length > 0 && (
                <section aria-label="Trips list" className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#172B4D]">
                        {featuredTrip ? 'More Trips & Outings' : 'Matching Trips'}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        {gridTrips.length}{' '}
                        {gridTrips.length === 1 ? 'itinerary' : 'itineraries'} ready to explore
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {gridTrips.map((trip) => (
                      <TripCard key={trip.id} trip={trip} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* Homepage-Consistent Quick Travel Utilities Strip */}
          <section
            aria-label="Travel workspace tools"
            className="bg-white rounded-3xl border border-[#DCE4EF] shadow-xs px-4 py-3.5 sm:px-6 sm:py-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs"
          >
            <button
              type="button"
              onClick={() => setIsScanMerchantOpen(true)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-[#F4F7FB] font-bold text-[#172B4D] text-left transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-[#1666F2] shrink-0" />
              <span className="truncate">Scan Merchant QR</span>
            </button>

            <Link
              href="/explore"
              className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-[#F4F7FB] font-bold text-[#172B4D] transition-colors"
            >
              <Globe className="w-4 h-4 text-[#0A9B78] shrink-0" />
              <span className="truncate">60 Destinations</span>
            </Link>

            <Link
              href="/3d-experience"
              className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-[#F4F7FB] font-bold text-[#172B4D] transition-colors"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">3D Travel HQ</span>
            </Link>

            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-[#F4F7FB] font-bold text-[#172B4D] transition-colors"
            >
              <Wallet className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="truncate">Expense HQ</span>
            </Link>
          </section>
        </main>
      </div>

      <BottomNav onScanClick={() => setIsScanMerchantOpen(true)} />

      <CreateTripModal
        isOpen={isCreateTripOpen}
        onClose={() => setIsCreateTripOpen(false)}
        onCreate={async (tripData) => {
          const coverImage = resolveTripCoverImage(tripData.destination);

          if (!isConfigured) {
            if (process.env.NEXT_PUBLIC_DEMO_MODE !== 'true') {
              toast.error('Trip persistence requires live Supabase configuration.');
              return;
            }
            const demoTrip: Trip = {
              id: `trip-local-${Date.now()}`,
              title: tripData.title,
              tagline: `Exploring ${tripData.destination} (Local Demo)`,
              destination: tripData.destination,
              coverImage,
              startDate: tripData.startDate,
              endDate: tripData.endDate,
              budget: tripData.budget,
              totalSpend: 0,
              status: 'ACTIVE',
              members: defaultMembers,
              itinerary: [],
              polls: [],
              bookings: [],
              vendorSplits: [],
              debts: [],
            };
            setTrips((prev) => [demoTrip, ...prev]);
            toast.success(`Trip "${tripData.title}" created in local dev demo mode.`);
            return;
          }

          try {
            const res = await fetch('/api/trips', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title: tripData.title,
                destination: tripData.destination,
                startDate: tripData.startDate,
                endDate: tripData.endDate,
                budget: tripData.budget,
                coverImage,
              }),
            });
            const data = await res.json();
            if (!res.ok || !data.trip) {
              toast.error(data.error || 'Failed to save trip to PostgreSQL.');
              return;
            }
            const savedTrip: Trip = {
              id: data.trip.id,
              title: data.trip.title || tripData.title,
              tagline: `Exploring ${data.trip.destination || tripData.destination}`,
              destination: data.trip.destination || tripData.destination,
              coverImage: resolveTripCoverImage(
                data.trip.destination || tripData.destination,
                data.trip.cover_image || coverImage
              ),
              startDate: data.trip.start_date || tripData.startDate,
              endDate: data.trip.end_date || tripData.endDate,
              budget: Number(data.trip.budget ?? tripData.budget),
              totalSpend: 0,
              status: data.trip.status || 'ACTIVE',
              members: [],
              itinerary: [],
              polls: [],
              bookings: [],
              vendorSplits: [],
              debts: [],
            };
            setTrips((prev) => [savedTrip, ...prev]);
            toast.success(`Trip "${savedTrip.title}" saved to PostgreSQL!`);
          } catch {
            toast.error('Network error while saving trip.');
          }
        }}
      />

      <JoinTripModal
        isOpen={isJoinTripOpen}
        onClose={() => setIsJoinTripOpen(false)}
        onJoinSuccess={(tripIdOrCode) => {
          router.push(`/trips/${encodeURIComponent(tripIdOrCode)}`);
        }}
      />

      <ScanMerchantQrModal
        isOpen={isScanMerchantOpen}
        onClose={() => setIsScanMerchantOpen(false)}
        onSelectVendor={(v) => {
          router.push(
            `/qr-split?vendor=${encodeURIComponent(v.name)}&upi=${encodeURIComponent(v.upiId)}&am=${v.amount || ''}`
          );
        }}
      />
    </div>
  );
}
