import React from "react";

export default function Loader({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="flex items-center gap-3 text-slate-400">
        <div className="h-4 w-4 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        <span>{label}</span>
      </div>
    </div>
  );
}
