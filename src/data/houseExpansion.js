export const HOUSE_SLOTS = [
  { id: 'p1_1', floor: 1, col: 1, floorNameAr: 'الدور الأول', requiredLevel: 1, cost: 0, defaultNameAr: 'الصالة' },
  { id: 'p1_2', floor: 1, col: 2, floorNameAr: 'الدور الأول', requiredLevel: 2, cost: 150, defaultNameAr: 'أوضة ٢' },
  { id: 'p1_3', floor: 1, col: 3, floorNameAr: 'الدور الأول', requiredLevel: 5, cost: 350, defaultNameAr: 'أوضة ٣' },

  { id: 'p2_1', floor: 2, col: 1, floorNameAr: 'الدور التاني', requiredLevel: 10, cost: 700, defaultNameAr: 'أوضة ٤' },
  { id: 'p2_2', floor: 2, col: 2, floorNameAr: 'الدور التاني', requiredLevel: 15, cost: 1100, defaultNameAr: 'أوضة ٥' },
  { id: 'p2_3', floor: 2, col: 3, floorNameAr: 'الدور التاني', requiredLevel: 20, cost: 1600, defaultNameAr: 'أوضة ٦' },

  { id: 'p3_1', floor: 3, col: 1, floorNameAr: 'الدور التالت', requiredLevel: 28, cost: 2400, defaultNameAr: 'أوضة ٧' },
  { id: 'p3_2', floor: 3, col: 2, floorNameAr: 'الدور التالت', requiredLevel: 34, cost: 3200, defaultNameAr: 'أوضة ٨' },
  { id: 'p3_3', floor: 3, col: 3, floorNameAr: 'الدور التالت', requiredLevel: 40, cost: 4500, defaultNameAr: 'أوضة ٩' },
];

export function getSlotById(slotId) {
  return HOUSE_SLOTS.find((s) => s.id === slotId) || HOUSE_SLOTS[0];
}
