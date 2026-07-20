import React from 'react';

interface SkeletonProps {
  className?: string;
  key?: React.Key;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div 
      className={`animate-pulse bg-slate-200/80 dark:bg-slate-700 rounded-md ${className}`}
      id="shared-skeleton-item"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 text-right" dir="rtl" id="dashboard-skeleton-container">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-slate-200 p-5 rounded-3xl shadow-3xs space-y-3">
            <div className="flex justify-between items-center">
              <Skeleton className="w-8 h-8 rounded-xl" />
              <Skeleton className="w-16 h-4" />
            </div>
            <Skeleton className="w-24 h-7" />
            <Skeleton className="w-full h-3" />
          </div>
        ))}
      </div>

      {/* Main Grid: Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Large Chart Area */}
        <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <Skeleton className="w-32 h-5" />
            <div className="flex gap-2">
              <Skeleton className="w-12 h-6 rounded-lg" />
              <Skeleton className="w-12 h-6 rounded-lg" />
            </div>
          </div>
          <Skeleton className="w-full h-64 rounded-2xl" />
        </div>

        {/* List Card Area */}
        <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4">
          <Skeleton className="w-24 h-5" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3 items-center p-2 border-b border-slate-100 last:border-0">
                <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="w-3/4 h-4" />
                  <Skeleton className="w-1/2 h-3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-4 text-right" dir="rtl" id="table-skeleton-container">
      {/* Table Controls Skeleton */}
      <div className="flex justify-between items-center gap-4">
        <div className="space-y-2">
          <Skeleton className="w-48 h-5" />
          <Skeleton className="w-32 h-3" />
        </div>
        <Skeleton className="w-28 h-9 rounded-xl" />
      </div>

      {/* Table Core Skeleton */}
      <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-3xs">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3.5 flex justify-between items-center">
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-20" />
          ))}
        </div>
        
        {/* Rows */}
        <div className="divide-y divide-slate-100">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="px-4 py-4 flex justify-between items-center">
              {Array.from({ length: cols }).map((_, j) => (
                <div key={j} className="space-y-1.5 flex flex-col justify-center">
                  <Skeleton className={`h-4.5 ${j === 0 ? 'w-28 font-bold' : 'w-16'}`} />
                  {j === 1 && <Skeleton className="h-3 w-12" />}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CardListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right" dir="rtl" id="card-list-skeleton-container">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 p-5 rounded-3xl shadow-3xs space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-2 flex-1">
              <Skeleton className="w-2/3 h-5" />
              <Skeleton className="w-1/3 h-3" />
            </div>
            <Skeleton className="w-10 h-10 rounded-2xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="w-full h-3" />
            <Skeleton className="w-5/6 h-3" />
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
            <Skeleton className="w-16 h-6 rounded-md" />
            <Skeleton className="w-20 h-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div className="space-y-4 text-right" dir="rtl" id="map-skeleton-container">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="w-40 h-5" />
          <Skeleton className="w-24 h-3.5" />
        </div>
        <Skeleton className="w-24 h-9 rounded-xl" />
      </div>
      <div className="bg-white border border-slate-200 p-4 rounded-3xl space-y-4">
        {/* Map visual canvas simulation */}
        <div className="relative w-full h-96 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center">
          <div className="absolute inset-0 opacity-10 flex flex-wrap gap-4 p-4 pointer-events-none">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-24 h-24 border border-indigo-900 rounded-full" />
            ))}
          </div>
          <div className="text-center space-y-3 z-10">
            <Skeleton className="w-12 h-12 rounded-full mx-auto" />
            <Skeleton className="w-32 h-4 mx-auto" />
          </div>
        </div>
      </div>
    </div>
  );
}
