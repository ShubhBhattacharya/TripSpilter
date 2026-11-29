'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Calendar, ArrowRight, Users, Clock } from 'lucide-react';
import { Trip } from '../../types/trip';
import { formatInr } from '../../lib/upi';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import {
  resolveTripCoverImage,
  formatDestinationLabel,
  formatTripDateRange,
  formatTripDuration,
} from '../../lib/trips/destination-cover';

interface TripCardProps {
  trip: Trip;
}

export const TripCard: React.FC<TripCardProps> = ({ trip }) => {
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
      label: 'Active',
      pill: 'bg-emerald-500/95 text-white border border-emerald-300/40',
      dot: 'bg-white',
    },
    UPCOMING: {
      label: 'Upcoming',
      pill: 'bg-[#1666F2]/95 text-white border border-sky-300/40',
      dot: 'bg-sky-100',
    },
    COMPLETED: {
      label: 'Completed',
      pill: 'bg-slate-900/85 text-slate-100 border border-white/20',
      dot: 'bg-slate-300',
    },
  }[trip.status] || {
    label: trip.status,
    pill: 'bg-slate-900/85 text-white border border-white/20',
    dot: 'bg-white',
  };

  return (
    <article className="group flex flex-col h-full rounded-3xl bg-white border border-[#DCE4EF]/90 hover:border-[#93C5FD] shadow-[0_4px_20px_rgba(11,28,54,0.05)] hover:shadow-[0_18px_38px_rgba(22,102,242,0.12)] hover:-translate-y-1 overflow-hidden transition-all duration-300">
      {/* Cover Image with Atmospheric Gradient Overlay */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-900 shrink-0">
        <ImageWithFallback
          src={coverUrl}
          alt={trip.title}
          fallbackTitle={destinationInfo.full}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#07142B]/92 via-[#0B1C36]/35 to-black/15 pointer-events-none" />

        {/* Top Badges Row */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-10">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide px-3 py-1 rounded-full backdrop-blur-md shadow-xs ${statusConfig.pill}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
            <span>{statusConfig.label}</span>
          </span>

          {memberCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-black/55 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-full">
              <Users className="w-3 h-3 text-sky-200" />
              <span>
                {memberCount} {memberCount === 1 ? 'member' : 'members'}
              </span>
            </span>
          )}
        </div>

        {/* Bottom Overlay: Un-truncated Destination & State/Country */}
        <div className="absolute bottom-3.5 inset-x-4 z-10 text-white">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <div className="leading-snug min-w-0">
              <span className="text-[15px] font-extrabold tracking-tight block break-words">
                {destinationInfo.primary}
              </span>
              {destinationInfo.secondary && (
                <span className="text-[11px] font-medium text-sky-100/90 block break-words">
                  {destinationInfo.secondary}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <Link href={`/trips/${trip.id}`} className="block focus:outline-none">
            <h3 className="text-base sm:text-[17px] font-extrabold text-[#172B4D] group-hover:text-[#1666F2] transition-colors leading-snug line-clamp-2">
              {trip.title}
            </h3>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#1666F2] shrink-0" />
              <span>{formattedDates}</span>
            </span>

            {durationLabel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#334155] text-[10px] font-bold">
                <Clock className="w-2.5 h-2.5 text-[#1666F2]" />
                {durationLabel}
              </span>
            )}
          </div>
        </div>

        {/* Budget, Spent, Remaining & Progress */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E5EAF1] p-3.5 space-y-2.5">
          <div className="grid grid-cols-3 gap-2 text-left">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                Budget
              </span>
              <strong className="text-xs sm:text-[13px] font-extrabold text-[#172B4D] num-inr block truncate mt-0.5">
                {hasBudget ? formatInr(trip.budget) : 'Not set'}
              </strong>
            </div>

            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                Spent
              </span>
              <strong className="text-xs sm:text-[13px] font-extrabold text-[#172B4D] num-inr block truncate mt-0.5">
                {formatInr(trip.totalSpend)}
              </strong>
            </div>

            <div className="min-w-0 text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                {isOverBudget ? 'Over' : 'Remaining'}
              </span>
              <strong
                className={`text-xs sm:text-[13px] font-extrabold num-inr block truncate mt-0.5 ${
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
            <div className="space-y-1">
              <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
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
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#64748B]">
                <span>{percentage}% of budget used</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer: Real Member Stack + View Trip Pill Action */}
        <div className="flex items-center justify-between gap-3 pt-1 mt-auto">
          {memberCount > 0 ? (
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center -space-x-2 shrink-0">
                {trip.members.slice(0, 4).map((member) => (
                  <img
                    key={member.id}
                    src={member.avatar}
                    alt={member.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-white bg-slate-100"
                    title={member.name}
                  />
                ))}
                {memberCount > 4 && (
                  <div className="w-7 h-7 rounded-full bg-[#EBF5FB] border border-[#BFDBFE] text-[10px] font-bold text-[#173B70] flex items-center justify-center ring-2 ring-white">
                    +{memberCount - 4}
                  </div>
                )}
              </div>
              <span className="text-[11px] font-semibold text-[#64748B] truncate">
                {memberCount === 1 ? '1 traveler' : `${memberCount} travelers`}
              </span>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-[#64748B]">Shared outing</span>
          )}

          <Link
            href={`/trips/${trip.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#173B70] hover:bg-[#1666F2] text-white text-xs font-bold shadow-xs transition-all shrink-0"
          >
            <span>View Trip</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};
