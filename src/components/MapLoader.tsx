import dynamic from "next/dynamic";
import React from "react";

const MapLoader = dynamic(() => import("./CasablancaMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[250px] md:h-[300px] bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner">
      <div className="text-center space-y-2">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-400 text-xs font-medium animate-pulse">Loading Casablanca Interactive Map...</p>
      </div>
    </div>
  ),
});

export default MapLoader;
