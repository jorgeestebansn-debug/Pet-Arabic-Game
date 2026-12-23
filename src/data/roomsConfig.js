/**
 * Configuración central de las 4 habitaciones del Primer Piso y sus 6 ranuras fijas (estilo Finch).
 * Cada habitación encaja al 100% en el viewport móvil vertical (9:16) sin cámara horizontal.
 */

export const FIRST_FLOOR_ROOM_IDS = ['bedroom', 'living', 'kitchen', 'bathroom'];

export const ROOMS_CONFIG = {
  bedroom: {
    id: 'bedroom',
    nameAr: 'أوضة النوم',
    translit: 'Odet el-noom',
    nameEs: 'Dormitorio',
    nameEn: 'Bedroom',
    icon: '🛏️',
    defaultBackgroundId: 'bg_cozy_wood',
    wallClass: 'bg-[#f6e4c8]',
    floorClass: 'bg-[#c98b55]',
    slots: [
      {
        id: 'bed',
        labelAr: 'سرير',
        translit: 'Sereer',
        labelEs: 'Cama',
        labelEn: 'Bed',
        icon: '🛏️',
        positionClass: 'left-[1%] bottom-[24%] w-[43%] z-[14]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
        isBedSlot: true,
      },
      {
        id: 'desk',
        labelAr: 'كومودينو',
        translit: 'Komodino',
        labelEs: 'Mesa de noche',
        labelEn: 'Nightstand',
        icon: '🏮',
        positionClass: 'left-[53%] -translate-x-1/2 bottom-[25.5%] w-[19%] z-[12]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[22%] w-[43%] z-[10]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'wardrobe',
        labelAr: 'دولاب',
        translit: 'Dolab',
        labelEs: 'Ropero',
        labelEn: 'Wardrobe',
        icon: '🚪',
        positionClass: 'right-[2%] bottom-[24%] w-[28%] z-[13]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'rug',
        labelAr: 'سجادة',
        translit: 'Siggada',
        labelEs: 'Alfombra',
        labelEn: 'Rug',
        icon: '🧶',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[11.5%] w-[70%] z-[8]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
        isRugSlot: true,
      },
      {
        id: 'plant',
        labelAr: 'رف',
        translit: 'Raff',
        labelEs: 'Repisa',
        labelEn: 'Shelf',
        icon: '🪴',
        positionClass: 'left-[2%] bottom-[52%] w-[25%] z-[11]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'decor',
        labelAr: 'برواز',
        translit: 'Berwaz',
        labelEs: 'Cuadro',
        labelEn: 'Frame',
        icon: '🖼️',
        positionClass: 'right-[2%] bottom-[53%] w-[25%] z-[11]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
    ],
  },
  living: {
    id: 'living',
    nameAr: 'الصالة',
    translit: 'El-sala',
    nameEs: 'Sala',
    nameEn: 'Living room',
    icon: '🛋️',
    defaultBackgroundId: 'bg_cream_diamond',
    wallClass: 'bg-[#f4ebd9]',
    floorClass: 'bg-[#b78556]',
    slots: [
      {
        id: 'sofa',
        labelAr: 'كنبة',
        translit: 'Kanaba',
        labelEs: 'Sofá',
        labelEn: 'Sofa',
        icon: '🛋️',
        positionClass: 'left-[2%] bottom-[26%] w-[50%] z-[14]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'table',
        labelAr: 'ترابيزة',
        translit: 'Tarabeza',
        labelEs: 'Mesa de centro',
        labelEn: 'Coffee table',
        icon: '☕',
        positionClass: 'left-[53%] -translate-x-1/2 bottom-[22.5%] w-[28%] z-[15]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[23%] w-[41%] z-[10]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'tv_unit',
        labelAr: 'مكتبة',
        translit: 'Maktaba',
        labelEs: 'Estantería',
        labelEn: 'Bookshelf',
        icon: '📚',
        positionClass: 'right-[2%] bottom-[25%] w-[29%] z-[13]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'rug',
        labelAr: 'سجادة',
        translit: 'Siggada',
        labelEs: 'Alfombra',
        labelEn: 'Rug',
        icon: '🧶',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[11.5%] w-[68%] z-[8]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
        isRugSlot: true,
      },
      {
        id: 'lamp',
        labelAr: 'برواز',
        translit: 'Berwaz',
        labelEs: 'Cuadro',
        labelEn: 'Frame',
        icon: '🖼️',
        positionClass: 'right-[3%] bottom-[53%] w-[26%] z-[11]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
    ],
  },
  kitchen: {
    id: 'kitchen',
    nameAr: 'المطبخ',
    translit: 'El-matbakh',
    nameEs: 'Cocina',
    nameEn: 'Kitchen',
    icon: '🍳',
    defaultBackgroundId: 'bg_green_stripes',
    wallClass: 'bg-[#e6eedd]',
    floorClass: 'bg-[#c59b70]',
    slots: [
      {
        id: 'fridge',
        labelAr: 'تلاجة',
        translit: 'Tallaga',
        labelEs: 'Refrigerador',
        labelEn: 'Fridge',
        icon: '🧊',
        positionClass: 'left-[3%] bottom-[24%] w-[26%] z-[14]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'stove',
        labelAr: 'بوتاجاز',
        translit: 'Botagaz',
        labelEs: 'Estufa',
        labelEn: 'Stove',
        icon: '🔥',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[25%] w-[28%] z-[12]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[22%] w-[38%] z-[10]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'cabinet',
        labelAr: 'دولاب مطبخ',
        translit: 'Dolab matbakh',
        labelEs: 'Alacena',
        labelEn: 'Cabinet',
        icon: '🗄️',
        positionClass: 'right-[3%] bottom-[53%] w-[27%] z-[11]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'table',
        labelAr: 'ترابيزة',
        translit: 'Tarabeza',
        labelEs: 'Mesa',
        labelEn: 'Table',
        icon: '🍽️',
        positionClass: 'right-[2%] bottom-[23.5%] w-[32%] z-[14]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'decor',
        labelAr: 'رف',
        translit: 'Raff',
        labelEs: 'Repisa',
        labelEn: 'Shelf',
        icon: '🪴',
        positionClass: 'left-[3%] bottom-[52%] w-[26%] z-[11]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'rug',
        labelAr: 'سجادة',
        translit: 'Siggada',
        labelEs: 'Alfombra',
        labelEn: 'Rug',
        icon: '🧶',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[11.5%] w-[60%] z-[8]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
        isRugSlot: true,
      },
    ],
  },
  bathroom: {
    id: 'bathroom',
    nameAr: 'الحمام',
    translit: 'El-hammam',
    nameEs: 'Baño',
    nameEn: 'Bathroom',
    icon: '🛁',
    defaultBackgroundId: 'bg_blue_tiles',
    wallClass: 'bg-[#d8eef8]',
    floorClass: 'bg-[#9cc6da]',
    slots: [
      {
        id: 'tub',
        labelAr: 'بانيو',
        translit: 'Banyo',
        labelEs: 'Bañera',
        labelEn: 'Bathtub',
        icon: '🛁',
        positionClass: 'left-[-24%] bottom-[23%] w-[57%] z-[14]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'sink',
        labelAr: 'حوض',
        translit: 'Hod',
        labelEs: 'Lavabo',
        labelEn: 'Sink',
        icon: '🚰',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[23%] w-[25%] z-[12]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'toilet',
        labelAr: 'تواليت',
        translit: 'Twalet',
        labelEs: 'Inodoro',
        labelEn: 'Toilet',
        icon: '🚽',
        positionClass: 'right-[5%] bottom-[23.5%] w-[23%] z-[14]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[22%] w-[41%] z-[10]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'towel_rack',
        labelAr: 'فوطة',
        translit: 'Fota',
        labelEs: 'Toallero',
        labelEn: 'Towel rack',
        icon: '🧻',
        positionClass: 'right-[3%] bottom-[52%] w-[26%] z-[11]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
      },
      {
        id: 'bath_mat',
        labelAr: 'دواسة',
        translit: 'Dawwasa',
        labelEs: 'Alfombra de baño',
        labelEn: 'Bath mat',
        icon: '🧼',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[11.5%] w-[60%] z-[8]',
        maxHeightClass: 'max-h-none',
        hasFloorShadow: false,
        isRugSlot: true,
      },
    ],
  },
};

export const ROOMS_LIST = FIRST_FLOOR_ROOM_IDS.map((id) => ROOMS_CONFIG[id]);

export function getRoomConfig(roomId) {
  return ROOMS_CONFIG[roomId] || ROOMS_CONFIG.bedroom;
}

export function createEmptySlots(roomId) {
  const cfg = getRoomConfig(roomId);
  return Object.fromEntries(cfg.slots.map((s) => [s.id, null]));
}

export const DEFAULT_LIVING_SLOTS = {
  sofa: 'living_sofa_cream',
  table: 'living_coffee_table',
  window: 'living_window_plant',
  tv_unit: 'living_bookshelf_cozy',
  rug: 'living_rug_terracotta',
  lamp: 'living_frame_landscape',
};

export const DEFAULT_LIVING_ITEM_IDS = Object.values(DEFAULT_LIVING_SLOTS);

export const DEFAULT_BEDROOM_SLOTS = {
  bed: 'bedroom_bed_cozy',
  desk: 'bedroom_nightstand_lamp',
  window: 'bedroom_window_curtains',
  wardrobe: 'bedroom_wardrobe_cozy',
  rug: 'bedroom_rug_kilim',
  plant: 'bedroom_shelf_flowers',
  decor: 'bedroom_frame_meadow',
};

export const DEFAULT_BEDROOM_ITEM_IDS = Object.values(DEFAULT_BEDROOM_SLOTS);

export const DEFAULT_KITCHEN_SLOTS = {
  fridge: 'kitchen_fridge_cream',
  stove: 'kitchen_stove_classic',
  window: 'kitchen_window_flowers',
  cabinet: 'kitchen_cabinet_wood',
  table: 'kitchen_table_wood',
  decor: 'kitchen_shelf_plant',
  rug: 'kitchen_rug_green',
};

export const DEFAULT_KITCHEN_ITEM_IDS = Object.values(DEFAULT_KITCHEN_SLOTS);

export const DEFAULT_BATHROOM_SLOTS = {
  tub: 'bath_tub_classic',
  sink: 'bath_sink_mirror',
  toilet: 'bath_toilet_white',
  window: 'bath_window_arch',
  towel_rack: 'bath_towel_rack',
  bath_mat: 'bath_mat_soft',
};

export const DEFAULT_BATHROOM_ITEM_IDS = Object.values(DEFAULT_BATHROOM_SLOTS);

export function createDefaultFirstFloorRooms() {
  return ROOMS_LIST.map((cfg) => ({
    id: cfg.id,
    nameAr: cfg.nameAr,
    backgroundId: cfg.defaultBackgroundId,
    slots:
      cfg.id === 'bathroom'
        ? { ...createEmptySlots(cfg.id), ...DEFAULT_BATHROOM_SLOTS }
        : cfg.id === 'kitchen'
          ? { ...createEmptySlots(cfg.id), ...DEFAULT_KITCHEN_SLOTS }
          : cfg.id === 'bedroom'
            ? { ...createEmptySlots(cfg.id), ...DEFAULT_BEDROOM_SLOTS }
            : cfg.id === 'living'
              ? { ...createEmptySlots(cfg.id), ...DEFAULT_LIVING_SLOTS }
              : createEmptySlots(cfg.id),
  }));
}

/**
 * Devuelve los IDs de ranura compatibles con un ítem del catálogo.
 */
export function getCompatibleSlotsForItem(item) {
  if (!item) return [];
  if (Array.isArray(item.slotTypes) && item.slotTypes.length > 0) {
    return item.slotTypes;
  }
  const id = item.id || '';
  if (id.startsWith('bed_')) return ['bed'];
  if (id.startsWith('win_') || item.category === 'window') return ['window'];
  if (id.startsWith('sofa_')) return ['sofa'];
  if (id === 'tv_stand') return ['tv_unit'];
  if (id.startsWith('wardrobe_') || id.startsWith('dresser_')) return ['wardrobe'];
  if (id === 'desk_study') return ['desk'];
  if (id.startsWith('table_')) return ['table', 'desk'];
  if (id.startsWith('rug_') || item.category === 'rug') return ['rug', 'bath_mat'];
  if (id.startsWith('plant_') || id === 'deco_plant') return ['plant', 'lamp'];
  if (id.startsWith('lamp_') || id === 'deco_lamp' || id === 'deco_fanous') return ['lamp', 'plant'];
  if (id.startsWith('art_') || id.startsWith('clock_') || id.startsWith('wall_') || item.category === 'wallDecor') {
    return ['decor'];
  }
  if (id.startsWith('kitchen_fridge_')) return ['fridge'];
  if (id.startsWith('kitchen_stove_')) return ['stove'];
  if (id.startsWith('kitchen_cabinet_')) return ['cabinet'];
  if (id.startsWith('bath_tub_')) return ['tub'];
  if (id.startsWith('bath_sink_')) return ['sink'];
  if (id.startsWith('bath_toilet_')) return ['toilet'];
  if (id.startsWith('bath_towel_')) return ['towel_rack'];
  if (id.startsWith('bath_mat_')) return ['bath_mat'];
  return [];
}
