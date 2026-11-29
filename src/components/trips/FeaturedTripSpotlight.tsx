'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Calendar,
  ArrowRight,
  Users,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Trip } from '../../types/trip';
import { formatInr } from '../../lib/upi';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import {
  resolveTripCoverImage,
  formatDestinationLabel,
  formatTripDateRange,
  formatTripDuration,
} from '../../lib/trips/destination-cover';

interface FeaturedTripSpotlightProps {
  trip: Trip;
}

export const FeaturedTripSpotlight: React.FC<FeaturedTripSpotlightProps> = ({ trip }) => {
  const hasBudget = trip.budget > 0;
  const remaining = trip.budget - trip.totalSpend;
  const isOverBudget = hasBudget && remaining < 0;
  const percentage = hasBudget
    ? Math.min(100, Math.max(0, Math.round((trip.totalSpend / trip.budget) * 100)))
    : 0;

  const coverUrl = resolveTripCoverImage(trip.destination, trip.coverImage);
  const destinationInfo = formatDestinationLabel(trip.destination);
  const formattedDates = formatTripDateRange(trip.startDate, trip.endDate);
  const durationLabel = formatTripDuration(trip.startDate, trip.endDate);
  const memberCount = Array.isArray(trip.members) ? trip.members.length : 0;

  const statusConfig = {
    ACTIVE: {
      label: 'Active Outing',
      pill: 'bg-emerald-500/95 text-white border border-emerald-300/40',
      dot: 'bg-white',
    },
    UPCOMING: {
      label: 'Upcoming Trip',
      pill: 'bg-[#1666F2]/95 text-white border border-sky-300/40',
      dot: 'bg-sky-100',
    },
    COMPLETED: {
      label: 'Completed Trip',
      pill: 'bg-slate-900/85 text-slate-100 border border-white/20',
      dot: 'bg-slate-300',
    },
  }[trip.status] || {
    label: trip.status,
    pill: 'bg-slate-900/85 text-white border border-white/20',
    dot: 'bg-white',
  };

  return (
    <section aria-label="Featured trip" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#1666F2]" />
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#172B4D]">
            Featured Outing
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-[#64748B]">
          Quick access to your active travel workspace
        </span>
      </div>

      <article className="group rounded-3xl bg-white border border-[#DCE4EF] hover:border-[#93C5FD] shadow-[0_12px_36px_rgba(11,28,54,0.07)] hover:shadow-[0_20px_44px_rgba(22,102,242,0.12)] overflow-hidden transition-all duration-300 grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Editorial Cover Photography */}
        <div className="lg:col-span-6 relative h-64 sm:h-72 lg:h-auto lg:min-h-[320px] bg-slate-900 overflow-hidden">
          <ImageWithFallback
            src={coverUrl}
            alt={trip.title}
            fallbackTitle={destinationInfo.full}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#07142B]/92 via-[#0B1C36]/30 to-black/15 pointer-events-none" />

          <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2 z-10">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide px-3 py-1 rounded-full backdrop-blur-md shadow-xs ${statusConfig.pill}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
              <span>{statusConfig.label}</span>
            </span>

            {memberCount > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full">
                <Users className="w-3.5 h-3.5 text-sky-200" />
                <span>
                  {memberCount} {memberCount === 1 ? 'member' : 'members'}
                </span>
              </span>
            )}
          </div>

          <div className="absolute bottom-4 inset-x-5 z-10 text-white">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sky-300 shrink-0 mt-1" />
              <div className="min-w-0 leading-snug">
                <p className="text-lg sm:text-xl font-extrabold tracking-tight break-words">
                  {destinationInfo.primary}
                </p>
                {destinationInfo.secondary && (
                  <p className="text-xs font-medium text-sky-100/90 break-words">
                    {destinationInfo.secondary}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Workspace Overview & Financials */}
        <div className="lg:col-span-6 p-6 sm:p-7 lg:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div>
              <Link href={`/trips/${trip.id}`} className="block focus:outline-none">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#172B4D] group-hover:text-[#1666F2] transition-colors leading-tight">
                  {trip.title}
                </h3>
              </Link>
              {trip.tagline && (
                <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 line-clamp-2 leading-relaxed">
                  {trip.tagline}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F7FB] border border-[#E5EAF1] text-xs font-semibold text-[#172B4D]">
                <Calendar className="w-3.5 h-3.5 text-[#1666F2]" />
                <span>{formattedDates}</span>
              </span>

              {durationLabel && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF5FB] border border-[#BFDBFE]/60 text-xs font-bold text-[#173B70]">
                  <Clock className="w-3.5 h-3.5 text-[#1666F2]" />
                  <span>{durationLabel}</span>
                </span>
              )}
            </div>
          </div>

          {/* Financial Overview Card */}
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E5EAF1] p-4 space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Total Budget
                </span>
                <strong className="text-sm sm:text-base font-extrabold text-[#172B4D] num-inr block truncate mt-0.5">
                  {hasBudget ? formatInr(trip.budget) : 'Not set'}
                </strong>
              </div>

              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Amount Spent
                </span>
                <strong className="text-sm sm:text-base font-extrabold text-[#172B4D] num-inr block truncate mt-0.5">
                  {formatInr(trip.totalSpend)}
                </strong>
              </div>

              <div className="min-w-0 text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                  {isOverBudget ? 'Over Budget' : 'Remaining'}
                </span>
                <strong
                  className={`text-sm sm:text-base font-extrabold num-inr block truncate mt-0.5 ${
                    !hasBudget
                      ? 'text-[#64748B]'
                      : isOverBudget
                        ? 'text-amber-700'
                        : 'text-[#0A9B78]'
                  }`}
                >
                  {hasBudget ? formatInr(Math.abs(remaining)) : '—'}
                </strong>
              </div>
            </div>

            {hasBudget && (
              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      percentage >= 95
                        ? 'bg-amber-500'
                        : percentage >= 75
                          ? 'bg-gradient-to-r from-[#1666F2] to-[#1685D4]'
                          : 'bg-gradient-to-r from-[#0A9B78] to-[#1685D4]'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
                  <span>{percentage}% of budget utilized</span>
                  <span>Direct UPI tracking</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer: Travelers + Primary CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {memberCount > 0 ? (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center -space-x-2 shrink-0">
                  {trip.members.slice(0, 4).map((member) => (
                    <img
                      key={member.id}
                      src={member.avatar}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-white bg-slate-100"
                      title={member.name}
                    />
                  ))}
                  {memberCount > 4 && (
                    <div className="w-8 h-8 rounded-full bg-[#EBF5FB] border border-[#BFDBFE] text-[10px] font-bold text-[#173B70] flex items-center justify-center ring-2 ring-white">
                      +{memberCount - 4}
                    </div>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#475569] truncate">
                  {memberCount === 1 ? '1 traveler joined' : `${memberCount} travelers in group`}
                </span>
              </div>
            ) : (
              <span className="text-xs font-medium text-[#64748B]">Shared outing workspace</span>
            )}

            <Link
              href={`/trips/${trip.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1666F2] to-[#1685D4] hover:from-[#173B70] hover:to-[#1666F2] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#1666F2]/20 transition-all shrink-0"
            >
              <span>View Trip</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </article>
    </section>
  );
};
