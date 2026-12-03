export const HOUSE_SLOTS = [
  { id: 'p1_1', floor: 1, col: 1, requiredLevel: 1, cost: 0, defaultNameAr: 'الصالة' },
  { id: 'p1_2', floor: 1, col: 2, requiredLevel: 2, cost: 150, defaultNameAr: 'أوضة ٢' },
  { id: 'p1_3', floor: 1, col: 3, requiredLevel: 3, cost: 300, defaultNameAr: 'أوضة ٣' },

  { id: 'p2_1', floor: 2, col: 1, requiredLevel: 4, cost: 500, defaultNameAr: 'أوضة ٤' },
  { id: 'p2_2', floor: 2, col: 2, requiredLevel: 5, cost: 750, defaultNameAr: 'أوضة ٥' },
  { id: 'p2_3', floor: 2, col: 3, requiredLevel: 6, cost: 1000, defaultNameAr: 'أوضة ٦' },

  { id: 'p3_1', floor: 3, col: 1, requiredLevel: 7, cost: 1300, defaultNameAr: 'أوضة ٧' },
  { id: 'p3_2', floor: 3, col: 2, requiredLevel: 8, cost: 1600, defaultNameAr: 'أوضة ٨' },
  { id: 'p3_3', floor: 3, col: 3, requiredLevel: 9, cost: 2000, defaultNameAr: 'أوضة ٩' },
];

export function getSlotById(slotId) {
  return HOUSE_SLOTS.find((s) => s.id === slotId) || HOUSE_SLOTS[0];
}
