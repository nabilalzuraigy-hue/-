import React, { useEffect, useState } from 'react';
import { ZoomIn, X } from 'lucide-react';
import { VehicleCategoryKey } from '../types/hiace';
import { getPartsForVehicle, HiacePartImage } from '../data/partsImages';
import { VEHICLE_CATALOG, getVehicleMeta } from '../data/vehicleCatalog';

interface Props {
  selectedVehicleKey: VehicleCategoryKey;
  onSelectVehicleKey?: (key: VehicleCategoryKey) => void;
}

export const PartsGuideScreen: React.FC<Props> = ({
  selectedVehicleKey,
  onSelectVehicleKey,
}) => {
  const [localVehicleKey, setLocalVehicleKey] = useState<VehicleCategoryKey>(selectedVehicleKey);

  useEffect(() => {
    setLocalVehicleKey(selectedVehicleKey);
  }, [selectedVehicleKey]);

  const activeKey = onSelectVehicleKey ? selectedVehicleKey : localVehicleKey;
  const parts = getPartsForVehicle(activeKey);
  const vehicleMeta = getVehicleMeta(activeKey);

  const [selectedPart, setSelectedPart] = useState<HiacePartImage | null>(parts[0] || null);
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    if (!selectedPart || !parts.some((p) => p.id === selectedPart.id)) {
      setSelectedPart(parts[0] || null);
    }
  }, [activeKey, parts, selectedPart]);

  const handleSwitchVehicle = (key: VehicleCategoryKey) => {
    setLocalVehicleKey(key);
    onSelectVehicleKey?.(key);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100">تعرف على قطع {vehicleMeta.fullNameAr}</h1>
          <p className="text-sm text-slate-400 mt-1">
            صور توضيحية تعريفية فقط لمساعدة الزبون على معرفة القطعة ومكانها ووظيفتها (ليست للبيع).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {VEHICLE_CATALOG.map((v) => (
            <button
              key={v.key}
              onClick={() => handleSwitchVehicle(v.key)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold border cursor-pointer transition-colors ${
                activeKey === v.key
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-[#131A22] text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {v.shortNameAr}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Parts List */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {parts.map((part) => (
            <button
              key={part.id}
              onClick={() => setSelectedPart(part)}
              className={`text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                selectedPart?.id === part.id
                  ? 'bg-amber-500/10 border-amber-500 text-slate-100 font-bold'
                  : 'bg-[#131A22] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-base font-bold">{part.nameAr}</div>
              <div className="text-xs text-slate-400 mt-0.5 truncate">{part.functionSummaryAr}</div>
            </button>
          ))}
        </div>

        {/* Selected Part Details */}
        {selectedPart && (
          <div className="lg:col-span-8 bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-extrabold text-amber-400">{selectedPart.nameAr}</h2>
              <p className="text-base text-slate-100 mt-2 leading-relaxed">{selectedPart.functionSummaryAr}</p>
              <p className="text-sm text-rose-300 mt-2">{selectedPart.symptomsAr}</p>
            </div>

            <div className="p-3 bg-[#0B0F14] border border-slate-800 rounded-lg text-xs text-slate-400">
              {selectedPart.disclaimerAr} · هذه الصور تعريفية فقط لتوضيح القطعة ومكانها للزبون.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { src: selectedPart.healthyImage, label: 'شكلها وهي سليمة جديدة' },
                { src: selectedPart.faultyImage, label: 'شكلها وهي خربانة / وسخة' },
                { src: selectedPart.locationImage, label: selectedPart.locationCaptionAr },
              ].map((img, i) => (
                <div key={i} className="bg-[#0B0F14] border border-slate-800 rounded-xl p-3 space-y-2">
                  <img src={img.src} alt={img.label} className="w-full h-44 object-contain" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-300">{img.label}</span>
                    <button
                      onClick={() => setZoomed({ src: img.src, caption: img.label })}
                      className="p-2 bg-slate-800 rounded-lg text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomed(null)}
        >
          <div className="bg-[#131A22] border border-slate-700 rounded-xl max-w-2xl w-full p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="font-bold">{zoomed.caption}</span>
              <button onClick={() => setZoomed(null)} className="p-2 bg-slate-800 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={zoomed.src} alt={zoomed.caption} className="w-full max-h-[70vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
