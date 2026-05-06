import React from 'react';
import { motion } from 'framer-motion';

function JobSkeletonCard() {
  return (
    <motion.div 
      className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="animate-pulse flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Logo Skeleton */}
          <div className="w-14 h-14 bg-slate-200 rounded-2xl flex-shrink-0"></div>
          {/* Title & Company Skeleton */}
          <div className="space-y-2 w-full">
            <div className="h-5 bg-slate-200 rounded w-48"></div>
            <div className="h-4 bg-slate-200 rounded w-32"></div>
          </div>
        </div>
        {/* Match Percentage Skeleton */}
        <div className="h-8 bg-slate-200 rounded-full w-24"></div>
      </div>

      {/* Description Skeleton */}
      <div className="space-y-2 mb-6">
        <div className="h-3 bg-slate-200 rounded w-full"></div>
        <div className="h-3 bg-slate-200 rounded w-5/6"></div>
      </div>
      
      {/* Tags Skeleton */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <div className="h-6 w-20 bg-slate-200 rounded-lg"></div>
        <div className="h-6 w-20 bg-slate-200 rounded-lg"></div>
        <div className="h-6 w-20 bg-slate-200 rounded-lg"></div>
      </div>

      {/* Footer Skeleton */}
      <div className="border-t border-slate-100 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="h-4 w-32 bg-slate-200 rounded"></div>
        <div className="h-10 w-full sm:w-36 bg-slate-200 rounded-xl"></div>
      </div>
    </motion.div>
  );
}

export default JobSkeletonCard;
