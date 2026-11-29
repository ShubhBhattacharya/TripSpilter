import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-slate-200/80 rounded-lg ${className}`}
    />
  );
};

export const TripCardSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl bg-white border border-[#E5EAF1] p-0 overflow-hidden shadow-xs flex flex-col">
      <Skeleton className="h-52 w-full rounded-none bg-slate-200" />
      <div className="p-5 space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] p-3.5 space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
        <div className="pt-1 flex items-center justify-between">
          <Skeleton className="h-7 w-24 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
};
