import React, { useState } from 'react';
import { X, Check, Flame, Leaf } from 'lucide-react';
import { ItemCustomization, MenuItem } from '../types';

interface CustomizeModalProps {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (customization: ItemCustomization) => void;
}

const ADDONS = [
  { id: 'Extra Pure Ghee / Butter', price: 25 },
  { id: 'Extra Cheese', price: 35 },
  { id: 'Roasted Papad & Chutney', price: 30 },
  { id: 'Boondi Raita Cup', price: 45 },
];

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  const [spiceLevel, setSpiceLevel] = useState<'Mild' | 'Medium' | 'Spicy'>('Medium');
  const [jain, setJain] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const addonPrice = selectedAddons.reduce((sum, id) => {
    const found = ADDONS.find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const handleConfirm = () => {
    onConfirm({
      spiceLevel,
      jain,
      addons: selectedAddons,
      addonPrice,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E6DCC8] bg-[#FAF6EE] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#E6DCC8] bg-[#163024] px-5 py-4 text-[#FAF6EE]">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C59B48]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Customize Dish
            </span>
            <h3 className="mt-0.5 text-xl font-semibold text-white">{item.name}</h3>
            <p className="text-xs text-[#D6CFC0]">Base Price: ₹{item.price}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#D6CFC0] transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5">
          {/* Spice Level */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5A554A]">
              <Flame className="h-3.5 w-3.5 text-[#C59B48]" />
              Spice Preference
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Mild', 'Medium', 'Spicy'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSpiceLevel(level)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    spiceLevel === level
                      ? 'border-[#163024] bg-[#163024] text-white'
                      : 'border-[#E6DCC8] bg-white text-[#1E1B16] hover:border-[#C59B48]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Jain Option */}
          <div>
            <button
              type="button"
              onClick={() => setJain((v) => !v)}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                jain
                  ? 'border-[#1D7A3C] bg-emerald-50/70'
                  : 'border-[#E6DCC8] bg-white hover:border-[#C59B48]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Leaf className="h-4 w-4 text-[#1D7A3C]" />
                <div>
                  <p className="text-sm font-semibold text-[#1E1B16]">
                    Jain Preparation (No Onion / No Garlic)
                  </p>
                  <p className="text-xs text-[#5A554A]">Prepared separately on request</p>
                </div>
              </div>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                  jain
                    ? 'border-[#1D7A3C] bg-[#1D7A3C] text-white'
                    : 'border-[#CFC5B1] bg-white'
                }`}
              >
                {jain && <Check className="h-3.5 w-3.5" />}
              </span>
            </button>
          </div>

          {/* Add-ons */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#5A554A]">
              Optional Add-ons
            </label>
            <div className="space-y-2">
              {ADDONS.map((addon) => {
                const active = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition ${
                      active
                        ? 'border-[#163024] bg-[#163024]/5 font-medium'
                        : 'border-[#E6DCC8] bg-white hover:border-[#C59B48]'
                    }`}
                  >
                    <span className="text-[#1E1B16]">{addon.id}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#5A554A]">
                        +₹{addon.price}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded border ${
                          active
                            ? 'border-[#163024] bg-[#163024] text-white'
                            : 'border-[#CFC5B1] bg-white'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A554A]">
              Special Cooking Instructions
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Less oil, extra crispy, pack gravy separately..."
              className="w-full rounded-xl border border-[#E6DCC8] bg-white px-3.5 py-2.5 text-sm text-[#1E1B16] placeholder:text-[#9A9284] focus:border-[#163024] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#E6DCC8] bg-white px-5 py-4">
          <div>
            <p className="text-xs text-[#5A554A]">Item Total</p>
            <p className="text-lg font-bold text-[#163024]">₹{item.price + addonPrice}</p>
          </div>
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-xl bg-[#163024] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E4232]"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};
