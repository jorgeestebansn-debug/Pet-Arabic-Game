import PET_ANCHORS from '../data/petAnchors.json';
import CLOTHES_FIT from '../data/clothesFit.json';
import CLOTHES_SIZES from '../data/clothesSizes.json';

export const FRONT_SLOT_ORDER = ['legs', 'feet', 'torso', 'neck', 'eyes', 'head', 'extra'];

const SLOT_Z_INDEX = {
  back: 1,
  pet: 10,
  legs: 20,
  feet: 25,
  torso: 30,
  neck: 40,
  eyes: 50,
  head: 60,
  extra: 70,
};

// Transparencia sutil por capa para que el sombreado, contorno y pelaje de la mascota
// se integren naturalmente con la ropa (en lugar de verse pegada encima).
const SLOT_OPACITY = {
  back: 0.9,
  legs: 0.8,
  feet: 0.86,
  torso: 0.8,
  neck: 0.86,
  eyes: 0.88,
  head: 0.88,
  extra: 0.88,
};

const BODY_MASKED_SLOTS = new Set(['torso', 'legs', 'feet']);

/**
 * Calcula la posición, escala, opacidad y recorte de silueta corporal
 * sobre el lienzo 128x128 para cualquier prenda sobre la especie elegida.
 */
export function computeWearablePlacement(itemId, petId = 'fox', debugOverrides = null) {
  const fit = CLOTHES_FIT[itemId];
  const size = CLOTHES_SIZES[itemId];
  const anchors = PET_ANCHORS[petId] || PET_ANCHORS.fox;

  if (!fit || !size || !anchors) return null;

  const ref = anchors[fit.ref];
  if (!ref) return null;

  const [w0, h0] = size;
  const isHeadMod = fit.ref === 'head';
  const scaleMul = isHeadMod ? (ref.scale ?? 1.0) : 1.0;

  const targetW = (fit.w ?? 1.0) * ref.w * scaleMul;
  const sx = targetW / w0;
  const sy = fit.h !== undefined && ref.h !== undefined ? (fit.h * ref.h) / h0 : sx;

  const nw = Math.max(1, Math.round(w0 * sx));
  const nh = Math.max(1, Math.round(h0 * sy));

  const cx = ref.cx + (fit.dx ?? 0) * ref.w;
  let y = isHeadMod && fit.at === 'top' ? ref.top : ref.y;
  y += fit.dy ?? 0;
  if (isHeadMod) {
    y += ref.lift ?? 0;
  }

  const left = cx - nw / 2;
  const anchor = fit.anchor ?? 'center';
  let top;
  if (anchor === 'bottom') {
    top = y - nh;
  } else if (anchor === 'top') {
    top = y;
  } else {
    top = y - nh / 2;
  }

  const ov = debugOverrides?.[petId]?.[itemId];
  const ovScale = ov?.scale ?? 1;
  const finalW = Math.max(1, Math.round(nw * ovScale));
  const finalH = Math.max(1, Math.round(nh * ovScale));
  const finalLeft = Math.round(left + (nw - finalW) / 2 + (ov?.x ?? 0));
  const finalTop = Math.round(top + (nh - finalH) / 2 + (ov?.y ?? 0));
  const tilt = (isHeadMod ? (ref.tilt ?? 0) : 0) + (ov?.rotate ?? 0);

  return {
    itemId,
    slot: fit.slot,
    behind: Boolean(fit.behind || fit.slot === 'back'),
    maskedToBody: BODY_MASKED_SLOTS.has(fit.slot),
    opacity: SLOT_OPACITY[fit.slot] ?? 0.86,
    zIndex: SLOT_Z_INDEX[fit.slot] ?? 30,
    src: `/assets/clothes/${itemId}.png`,
    leftPct: (finalLeft / 128) * 100,
    topPct: (finalTop / 128) * 100,
    widthPct: (finalW / 128) * 100,
    heightPct: (finalH / 128) * 100,
    tilt,
  };
}

export function getSortedWearablePlacements(equipped = {}, petId = 'fox', debugOverrides = null) {
  const behind = [];
  const front = [];

  if (!equipped) return { behind, front };

  if (equipped.back) {
    const p = computeWearablePlacement(equipped.back, petId, debugOverrides);
    if (p) {
      (p.behind ? behind : front).push(p);
    }
  }

  for (const slot of FRONT_SLOT_ORDER) {
    const itemId = equipped[slot];
    if (!itemId) continue;
    const p = computeWearablePlacement(itemId, petId, debugOverrides);
    if (p) {
      (p.behind ? behind : front).push(p);
    }
  }

  return { behind, front };
}
