import React, { useState } from 'react';
import { PETS } from '../data/pets';
import { SHOP_ITEMS } from '../data/shopItems';

const WEARABLE_ITEMS = SHOP_ITEMS.filter((i) => i.category !== 'food' && i.slot);

export default function DebugCalibrationPanel({
  petId,
  onSelectPet,
  equipped,
  onEquipPreview,
  debugOverrides,
  onChangeOverride,
  onResetOverrides,
}) {
  const [selectedItemId, setSelectedItemId] = useState(
    equipped?.head || equipped?.eyes || equipped?.neck || WEARABLE_ITEMS[0]?.id || 'cap_red'
  );
  const [copied, setCopied] = useState(false);

  const current = debugOverrides?.[petId]?.[selectedItemId] || {
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
  };

  const updateField = (field, value) => {
    onChangeOverride?.(petId, selectedItemId, {
      ...current,
      [field]: Number(value),
    });
  };

  const handleCopyJson = async () => {
    const payload = JSON.stringify(debugOverrides || {}, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed bottom-2 right-2 z-[9999] w-72 bg-[#fff9ed]/95 border-2 border-[#7B4B28] rounded-2xl p-3 shadow-xl text-xs text-[#3d2314] space-y-2">
      <div className="flex items-center justify-between font-bold">
        <span>🛠️ Calibración (?debug=true)</span>
        <button
          type="button"
          onClick={onResetOverrides}
          className="px-2 py-0.5 rounded bg-[#fee2e2] text-[#991b1b] text-[10px]"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <select
          value={petId}
          onChange={(e) => onSelectPet?.(e.target.value)}
          className="bg-white border border-[#cfa87b] rounded px-1.5 py-1 text-[11px]"
        >
          {PETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} ({p.nameArM})
            </option>
          ))}
        </select>

        <select
          value={selectedItemId}
          onChange={(e) => {
            const id = e.target.value;
            setSelectedItemId(id);
            const item = WEARABLE_ITEMS.find((i) => i.id === id);
            if (item?.slot) onEquipPreview?.(item.slot, item.id);
          }}
          className="bg-white border border-[#cfa87b] rounded px-1.5 py-1 text-[11px]"
        >
          {WEARABLE_ITEMS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id} ({item.slot})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="flex items-center justify-between">
          <span>X: {current.x}px</span>
          <input
            type="range"
            min="-30"
            max="30"
            step="1"
            value={current.x}
            onChange={(e) => updateField('x', e.target.value)}
            className="w-40"
          />
        </label>
        <label className="flex items-center justify-between">
          <span>Y: {current.y}px</span>
          <input
            type="range"
            min="-30"
            max="30"
            step="1"
            value={current.y}
            onChange={(e) => updateField('y', e.target.value)}
            className="w-40"
          />
        </label>
        <label className="flex items-center justify-between">
          <span>Scale: {current.scale.toFixed(2)}</span>
          <input
            type="range"
            min="0.5"
            max="1.6"
            step="0.02"
            value={current.scale}
            onChange={(e) => updateField('scale', e.target.value)}
            className="w-40"
          />
        </label>
        <label className="flex items-center justify-between">
          <span>Rotate: {current.rotate}°</span>
          <input
            type="range"
            min="-25"
            max="25"
            step="1"
            value={current.rotate}
            onChange={(e) => updateField('rotate', e.target.value)}
            className="w-40"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={handleCopyJson}
        className="w-full py-1.5 rounded-xl bg-[#ffd04d] border border-[#8A5A2B] font-bold text-[#3d2314]"
      >
        {copied ? '✅ ¡JSON Copiado!' : '📋 Copiar JSON'}
      </button>
    </div>
  );
}
