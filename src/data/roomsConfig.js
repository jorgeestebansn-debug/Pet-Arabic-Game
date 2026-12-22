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
        positionClass: 'left-[3%] bottom-[29%] w-[42%] z-[14]',
        hasFloorShadow: true,
        isBedSlot: true,
      },
      {
        id: 'desk',
        labelAr: 'مكتب',
        translit: 'Maktab',
        labelEs: 'Escritorio',
        labelEn: 'Desk',
        icon: '🪑',
        positionClass: 'right-[5%] bottom-[20%] w-[31%] z-[16]',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[31.5%] w-[34%] z-[10]',
        hasFloorShadow: false,
      },
      {
        id: 'wardrobe',
        labelAr: 'دولاب',
        translit: 'Dolab',
        labelEs: 'Ropero',
        labelEn: 'Wardrobe',
        icon: '🚪',
        positionClass: 'right-[4%] bottom-[31%] w-[30%] z-[13]',
        hasFloorShadow: true,
      },
      {
        id: 'rug',
        labelAr: 'سجادة',
        translit: 'Siggada',
        labelEs: 'Alfombra',
        labelEn: 'Rug',
        icon: '🧶',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[13%] w-[60%] z-[8]',
        hasFloorShadow: false,
        isRugSlot: true,
      },
      {
        id: 'plant',
        labelAr: 'زرعة',
        translit: "Zar'a",
        labelEs: 'Planta',
        labelEn: 'Plant',
        icon: '🪴',
        positionClass: 'left-[5%] bottom-[20%] w-[20%] z-[16]',
        hasFloorShadow: true,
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
        positionClass: 'left-[3%] bottom-[29%] w-[44%] z-[14]',
        hasFloorShadow: true,
      },
      {
        id: 'table',
        labelAr: 'ترابيزة',
        translit: 'Tarabeza',
        labelEs: 'Mesa de centro',
        labelEn: 'Coffee table',
        icon: '☕',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[27%] w-[29%] z-[15]',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[31.5%] w-[34%] z-[10]',
        hasFloorShadow: false,
      },
      {
        id: 'tv_unit',
        labelAr: 'تلفزيون',
        translit: 'Televizyoon',
        labelEs: 'Mueble TV',
        labelEn: 'TV unit',
        icon: '📺',
        positionClass: 'right-[4%] bottom-[30%] w-[35%] z-[13]',
        hasFloorShadow: true,
      },
      {
        id: 'rug',
        labelAr: 'سجادة',
        translit: 'Siggada',
        labelEs: 'Alfombra',
        labelEn: 'Rug',
        icon: '🧶',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[13%] w-[60%] z-[8]',
        hasFloorShadow: false,
        isRugSlot: true,
      },
      {
        id: 'lamp',
        labelAr: 'أباجورة',
        translit: 'Abagora',
        labelEs: 'Lámpara',
        labelEn: 'Lamp',
        icon: '🏮',
        positionClass: 'right-[5%] bottom-[20%] w-[20%] z-[16]',
        hasFloorShadow: true,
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
        positionClass: 'left-[4%] bottom-[29%] w-[28%] z-[14]',
        hasFloorShadow: true,
      },
      {
        id: 'stove',
        labelAr: 'بوتاجاز',
        translit: 'Botagaz',
        labelEs: 'Estufa',
        labelEn: 'Stove',
        icon: '🔥',
        positionClass: 'left-[34%] bottom-[29%] w-[29%] z-[13]',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[31.5%] w-[32%] z-[10]',
        hasFloorShadow: false,
      },
      {
        id: 'cabinet',
        labelAr: 'دولاب مطبخ',
        translit: 'Dolab matbakh',
        labelEs: 'Alacena',
        labelEn: 'Cabinet',
        icon: '🗄️',
        positionClass: 'right-[4%] top-[33%] w-[26%] z-[11]',
        hasFloorShadow: false,
      },
      {
        id: 'table',
        labelAr: 'ترابيزة',
        translit: 'Tarabeza',
        labelEs: 'Mesa',
        labelEn: 'Table',
        icon: '🍽️',
        positionClass: 'right-[4%] bottom-[22%] w-[33%] z-[15]',
        hasFloorShadow: true,
      },
      {
        id: 'decor',
        labelAr: 'ساعة',
        translit: "Sa'a",
        labelEs: 'Reloj',
        labelEn: 'Clock',
        icon: '🕰️',
        positionClass: 'left-[8%] top-[33%] w-[19%] z-[11]',
        hasFloorShadow: false,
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
        positionClass: 'left-[-4%] bottom-[22%] w-[58%] z-[14]',
        maxHeightClass: 'max-h-[260px]',
        hasFloorShadow: true,
      },
      {
        id: 'sink',
        labelAr: 'حوض',
        translit: 'Hod',
        labelEs: 'Lavabo',
        labelEn: 'Sink',
        icon: '🚰',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[25%] w-[44%] z-[12]',
        maxHeightClass: 'max-h-[300px]',
        hasFloorShadow: true,
      },
      {
        id: 'toilet',
        labelAr: 'تواليت',
        translit: 'Twalet',
        labelEs: 'Inodoro',
        labelEn: 'Toilet',
        icon: '🚽',
        positionClass: 'right-[1%] bottom-[22%] w-[35%] z-[14]',
        maxHeightClass: 'max-h-[245px]',
        hasFloorShadow: true,
      },
      {
        id: 'window',
        labelAr: 'شباك',
        translit: 'Shebbak',
        labelEs: 'Ventana',
        labelEn: 'Window',
        icon: '🪟',
        positionClass: 'left-1/2 -translate-x-1/2 top-[29%] w-[44%] z-[10]',
        maxHeightClass: 'max-h-[210px]',
        hasFloorShadow: false,
      },
      {
        id: 'towel_rack',
        labelAr: 'فوطة',
        translit: 'Fota',
        labelEs: 'Toallero',
        labelEn: 'Towel rack',
        icon: '🧻',
        positionClass: 'right-[4%] bottom-[48%] w-[26%] z-[11]',
        maxHeightClass: 'max-h-[115px]',
        hasFloorShadow: false,
      },
      {
        id: 'bath_mat',
        labelAr: 'دواسة',
        translit: 'Dawwasa',
        labelEs: 'Alfombra de baño',
        labelEn: 'Bath mat',
        icon: '🧼',
        positionClass: 'left-1/2 -translate-x-1/2 bottom-[10%] w-[78%] z-[8]',
        maxHeightClass: 'max-h-[180px]',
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
