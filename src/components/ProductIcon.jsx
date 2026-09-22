import React from 'react';
import { 
  Watch, 
  Headphones, 
  Footprints, 
  Briefcase, 
  Shirt, 
  Volume2, 
  Sparkles, 
  Lamp, 
  Mouse, 
  GlassWater, 
  Package 
} from 'lucide-react';

export const ProductIcon = ({ type, className = "w-5 h-5 text-blue-400" }) => {
  switch (type?.toLowerCase()) {
    case 'watch':
    case 'smartwatch':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-blue-400">
          <Watch className="w-4 h-4" />
        </div>
      );
    case 'headphones':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-cyan-400">
          <Headphones className="w-4 h-4" />
        </div>
      );
    case 'shoes':
    case 'running shoes':
    case 'formal shoes':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-emerald-400">
          <Footprints className="w-4 h-4" />
        </div>
      );
    case 'backpack':
    case 'bag':
    case 'classic bag':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-amber-400">
          <Briefcase className="w-4 h-4" />
        </div>
      );
    case 'tshirt':
    case 't-shirt':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-purple-400">
          <Shirt className="w-4 h-4" />
        </div>
      );
    case 'speaker':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-indigo-400">
          <Volume2 className="w-4 h-4" />
        </div>
      );
    case 'earbuds':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-teal-400">
          <Sparkles className="w-4 h-4" />
        </div>
      );
    case 'lamp':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-yellow-400">
          <Lamp className="w-4 h-4" />
        </div>
      );
    case 'mouse':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-rose-400">
          <Mouse className="w-4 h-4" />
        </div>
      );
    case 'bottle':
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-sky-400">
          <GlassWater className="w-4 h-4" />
        </div>
      );
    default:
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-400">
          <Package className="w-4 h-4" />
        </div>
      );
  }
};
