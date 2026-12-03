import { getPetById, PETS } from '../data/pets';
import { SHOP_ITEMS, PET_SHOP_CATEGORIES, FURNITURE_CATEGORIES } from '../data/shopItems';
import { LEVELS } from '../data/levels';
import { VOCAB_ITEMS } from '../data/vocab';

/**
 * Motor de Chat Tutor + Conversación en Árabe Egipcio Coloquial (chatService.js):
 *  - Modo Offline Inteligente con diccionario integrado de TODA la app (botones UI,
 *    tiendas, ropa, muebles, comida, especies y frases de misiones).
 *  - Si el jugador pregunta qué significa una palabra o frase (en español, transliteración
 *    o pegando/tocando la palabra árabe), la mascota explica claramente su significado,
 *    pronunciación y uso cotidiano.
 *  - Conector preparado para Gemini / OpenAI API.
 */

const UI_GLOSSARY = [
  { ar: 'البيت', tr: 'El-beit', es: 'La casa / Inicio (pantalla principal de la cabaña).' },
  { ar: 'زينة', tr: 'Zeina', es: 'Decoración (tienda para decorar la casa con muebles, ventanas y alfombras).' },
  { ar: 'زينة البيت', tr: 'Zeinet el-beit', es: 'Decoración de la casa.' },
  { ar: 'صحبي', tr: 'Sahbi', es: 'Mi amigo / Mi mascota (pestaña para cuidar, alimentar, cambiar de mascota y hablar).' },
  { ar: 'دولابي', tr: 'Doulabi', es: 'Mi armario / Mi inventario (ropa y muebles que ya compraste).' },
  { ar: 'مهمات', tr: 'Mohimmat', es: 'Misiones / Niveles guiados para practicar diálogos y ganar monedas.' },
  { ar: 'اسألني', tr: 'Es2alni', es: 'Pregúntame (este chat donde te explico cualquier palabra que no entiendas).' },
  { ar: 'السوق', tr: 'El-souq', es: 'El mercado / La tienda para comprar ropa, comida y muebles.' },
  { ar: 'معرض الأثاث', tr: "Ma'rad el-asas", es: 'Tienda / exposición de muebles y decoración.' },
  { ar: 'إعدادات', tr: 'E3dadat', es: 'Ajustes / Configuración (nombre, géneros, sonido, API Key).' },
  { ar: 'أكل', tr: 'Akl', es: 'Comida / Alimentar.' },
  { ar: 'الأكل', tr: 'El-akl', es: 'La comida (despensa de platos egipcios).' },
  { ar: 'الشبع', tr: 'El-shaba3', es: 'Saciedad / Hambre (barra verde que sube al darle de comer).' },
  { ar: 'السعادة', tr: 'El-sa3ada', es: 'Felicidad / Ánimo (barra amarilla).' },
  { ar: 'الطاقة', tr: 'El-ta2a', es: 'Energía (barra azul).' },
  { ar: 'جنيه', tr: 'Geneh', es: 'Libra egipcia (la moneda del juego para comprar cosas).' },
  { ar: 'مستوى', tr: 'Mostawa', es: 'Nivel de progreso.' },
  { ar: 'ظبّط بيتك', tr: 'Zabbat beitak', es: '¡Arregla / decora tu casa! (banner superior).' },
  { ar: 'كمّل تظبيط بيتك', tr: 'Kammel tazbit beitak', es: '¡Sigue decorando tu casa!' },
  { ar: 'اشتري أثاث وخلّي الأوضة على مزاجك', tr: 'Eshteri asas we khalli el-oda 3ala mazagak', es: '¡Compra muebles y deja el cuarto a tu gusto!' },
  { ar: 'الأوضة', tr: 'El-oda', es: 'El cuarto / la habitación.' },
  { ar: 'الهدوم', tr: 'El-hodoum', es: 'La ropa.' },
  { ar: 'شبابيك', tr: 'Shababik', es: 'Ventanas (plural de شباك shebbak).' },
  { ar: 'سجاجيد', tr: 'Sagagid', es: 'Alfombras (plural de سجادة saggada).' },
  { ar: 'السقف', tr: 'El-sa2f', es: 'El techo (lámparas colgantes).' },
  { ar: 'الحيطة', tr: 'El-heita', es: 'La pared (cuadros y repisas).' },
  { ar: 'الركن', tr: 'El-rokn', es: 'La esquina derecha (plantas, lámparas y faroles).' },
  { ar: 'الراس', tr: 'El-ras', es: 'La cabeza (gorras, sombreros y tarboush).' },
  { ar: 'العيون', tr: 'El-3eyoun', es: 'Los ojos (lentes y gafas).' },
  { ar: 'الرقبة', tr: 'El-ra2aba', es: 'El cuello (bufandas).' },
  { ar: 'البنطلون', tr: 'El-bantalon', es: 'Pantalones / shorts / faldas.' },
  { ar: 'الكوتشي', tr: 'El-koutshi', es: 'Tenis / zapatillas deportivas.' },
  { ar: 'الضهر', tr: 'El-dahr', es: 'La espalda (mochila, alas).' },
  { ar: 'اختار', tr: 'Ekhtar', es: 'Elegir (para cambiar de mascota).' },
  { ar: 'غيّر', tr: 'Ghayyar', es: 'Cambiar.' },
  { ar: 'اشتري', tr: 'Eshteri', es: 'Compra / Comprar.' },
  { ar: 'حط', tr: 'Hott', es: 'Pon / Colocar (vestir prenda o poner mueble).' },
  { ar: 'شيل', tr: 'Shil', es: 'Quita / Quitar.' },
  { ar: 'رجوع', tr: 'Rogou3', es: 'Volver / Regresar.' },
  { ar: 'اسمع', tr: 'Esma3', es: 'Escucha (reproducir audio).' },
  { ar: 'بالراحة', tr: 'Bel-raha', es: 'Despacio (audio lento 0.75x).' },
  { ar: 'صوتي', tr: 'Soti', es: 'Mi voz (grabar tu pronunciación).' },
  { ar: 'إزيك', tr: 'Ezayyak (m) / Ezayyek (f)', es: '¿Cómo estás? El saludo más usado en Egipto.' },
  { ar: 'أهلاً', tr: 'Ahlan', es: '¡Hola! / ¡Bienvenido!' },
  { ar: 'الحمد لله', tr: 'El-hamdulellah', es: 'Gracias a Dios / Estoy bien.' },
  { ar: 'أيوة', tr: 'Aywa', es: 'Sí (en egipcio coloquial; nunca se dice نعم).' },
  { ar: 'لأ', tr: "La'", es: 'No.' },
  { ar: 'عايز', tr: '3ayez (m) / 3ayza (f)', es: 'Quiero / Quieres.' },
  { ar: 'بكام', tr: 'Bekam?', es: '¿Cuánto cuesta?' },
  { ar: 'دلوقتي', tr: "Delwa'ti", es: 'Ahora mismo.' },
  { ar: 'النهاردة', tr: 'El-naharda', es: 'Hoy.' },
  { ar: 'بكرة', tr: 'Bokra', es: 'Mañana.' },
  { ar: 'إمبارح', tr: 'Embareh', es: 'Ayer.' },
  { ar: 'جعان', tr: "Ga'an (m) / Ga'ana (f)", es: 'Hambriento / Tengo hambre.' },
  { ar: 'نعسان', tr: "Na'san (m) / Na'sana (f)", es: 'Con sueño.' },
  { ar: 'مبسوط', tr: 'Mabsout (m) / Mabsouta (f)', es: 'Feliz / Contento.' },
  { ar: 'زهقان', tr: 'Zah2an (m) / Zah2ana (f)', es: 'Aburrido.' },
  { ar: 'يلا', tr: 'Yalla', es: '¡Vamos! / ¡Ándale!' },
  { ar: 'خلاص', tr: 'Khalas', es: 'Listo / Ya está / Suficiente.' },
  { ar: 'تمام', tr: 'Tamam', es: 'Perfecto / Todo bien.' },
  { ar: 'شكراً', tr: 'Shokran', es: 'Gracias.' },
  { ar: 'العفو', tr: 'El-3afw', es: 'De nada.' },
  { ar: 'لو سمحت', tr: 'Law samaht (m) / Law samahti (f)', es: 'Por favor / Disculpa.' },
  { ar: 'طربوش', tr: 'Tarboush', es: 'Fez tradicional rojo egipcio con borla negra.' },
  { ar: 'كشري', tr: 'Koshari', es: 'Plato nacional egipcio con arroz, lentejas, pasta, salsa de tomate y cebolla crujiente.' },
  { ar: 'طعمية', tr: "Ta'meya", es: 'Falafel egipcio (croquetas verdes crujientes hechas de habas).' },
  { ar: 'فول', tr: 'Ful', es: 'Habas cocidas con limón y aceite (desayuno típico).' },
  { ar: 'عيش بلدي', tr: '3eish baladi', es: 'Pan plano tradicional egipcio.' },
  { ar: 'شاي بالنعناع', tr: "Shay bel-na'na'", es: 'Té negro con hojas de menta fresca.' },
];

// Construir índice completo de búsqueda con items, mascotas y líneas de niveles
const ITEM_GLOSSARY_TEXT = {
  lamp_pendant: 'Lámpara colgante cálida de techo.',
  lamp_fanous_ceil: 'Farol tradicional egipcio (Fanous) colgante de techo.',
  win_sunny: 'Ventana de madera soleada que proyecta luz en el piso.',
  win_night: 'Ventana nocturna con luna y estrellas.',
  win_cairo: 'Ventana con vista a las Pirámides al atardecer.',
  win_mashrabiya: 'Ventana tradicional egipcia Mashrabiya de celosía.',
  furn_cushion: 'Puf árabe cómodo para el suelo.',
  furn_tawla: 'Mesita de té con bandeja de latón y vaso de té.',
  furn_kanaba: 'Sillón/sofá acogedor de madera y terracota.',
  rug_kilim: 'Alfombra egipcia Kilim tejida en rojo y dorado.',
  rug_nile: 'Alfombra turquesa inspirada en el río Nilo.',
  wall_pyramids: 'Cuadro de las Pirámides de Giza.',
  wall_shelf: 'Repisa de madera con libros y planta colgante.',
  wall_clock: 'Reloj clásico de pared con péndulo.',
  deco_plant: 'Planta verde en maceta de barro.',
  deco_lamp: 'Lámpara de pie cálida.',
  deco_fanous: 'Farol egipcio de latón (Fanous) de piso.',
  cap_red: 'Gorra roja con huellita.',
  beanie_blue: 'Gorro de lana azul con pompón.',
  tarboush: 'Tarboush egipcio tradicional rojo.',
  hood_duck: 'Capucha de patito amarillo.',
  hood_frog: 'Capucha de ranita verde.',
  hood_cat: 'Capucha de gatito blanco.',
  hat_sun: 'Sombrero de paja con flor.',
  hat_wizard: 'Sombrero de mago con estrella.',
  hat_santa: 'Gorro de Papá Noel.',
  headband_antlers: 'Diadema con astas de ciervo.',
  headphones_blue: 'Orejeras azules peludas.',
  crown: 'Corona dorada con joyas.',
  glasses_round: 'Gafas redondas.',
  sunglasses: 'Lentes de sol oscuros.',
  scarf_red: 'Bufanda roja de rayas.',
  scarf_blue: 'Bufanda azul y blanca.',
  scarf_green: 'Bufanda verde con huellita.',
  scarf_pink: 'Bufanda rosa con conejito.',
  scarf_yellow: 'Bufanda amarilla a cuadros.',
  hoodie_red: 'Sudadera roja con capucha y huellita.',
  hoodie_blue: 'Sudadera azul con un pececito.',
  sweater_green: 'Suéter verde con pino.',
  sweater_pink: 'Suéter rosa con corazón.',
  overalls_denim: 'Peto / overall de mezclilla.',
  vest_baladi: 'Chaleco egipcio tradicional (Sedeyri).',
  shorts_blue: 'Short deportivo azul.',
  skirt_dark: 'Falda oscura con lazo rosa.',
  shorts_brown: 'Short marrón con cinturón.',
  shoes_red: 'Zapatillas rojas.',
  shoes_blue: 'Zapatillas azules.',
  backpack_green: 'Mochila verde de espalda.',
  wings_angel: 'Alas blancas de ángel.',
  bag_brown: 'Bolso marrón cruzado.',
  clip_star: 'Broche dorado de estrella.',
  aish_baladi: 'Pan plano tradicional egipcio (عيش significa tanto pan como vida).',
  tameya: 'Croquetas verdes egipcias de habas (falafel egipcio).',
  ful: 'Plato de habas cocidas con aceite y limón.',
  shay_nana: 'Té egipcio con menta fresca.',
  mango_juice: 'Jugo frío de mango egipcio.',
  koshari: 'Koshari: plato nacional egipcio con arroz, lentejas, pasta, salsa y cebolla frita.',
};

const SPECIES_SPANISH = {
  fox: 'Zorro / Zorra',
  rabbit: 'Conejo / Coneja',
  cat: 'Gato / Gata',
  panda: 'Panda',
  deer: 'Ciervo / Cierva',
  bluebird: 'Pájaro / Pajarita azul',
  squirrel: 'Ardilla',
  penguin: 'Pingüino',
  raccoon: 'Mapache',
};

function stripArabicDiacritics(str = '') {
  return str
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function findDictionaryMatch(userText) {
  const cleanUser = stripArabicDiacritics(userText.toLowerCase());

  // 1. Buscar coincidencia exacta o contenida en líneas de niveles (si pegó una frase de misión)
  for (const lvl of LEVELS) {
    if (cleanUser.includes(stripArabicDiacritics(lvl.titleAr))) {
      return {
        ar: lvl.titleAr,
        tr: lvl.translit || '',
        es: `Título de nivel: "${lvl.titleEs}". Temas: ${lvl.topicsEs || lvl.topicsAr}`,
      };
    }
    for (const m of lvl.missions) {
      for (const step of m.steps) {
        const variants = Object.values(step.petLine.variants || {});
        for (const v of variants) {
          const normAr = stripArabicDiacritics(v.arabic);
          if (normAr && (cleanUser.includes(normAr) || normAr.includes(cleanUser)) && cleanUser.length >= 4) {
            return {
              ar: v.arabic,
              tr: v.translit || '',
              es: v.spanish || 'Frase de conversación egipcia.',
            };
          }
        }
      }
    }
  }

  // 2. Buscar en glosario de UI y palabras clave egipcias
  // Ordenar por longitud descendente para capturar frases compuestas antes que palabras sueltas
  const sortedUi = [...UI_GLOSSARY].sort((a, b) => b.ar.length - a.ar.length);
  for (const entry of sortedUi) {
    const normEntry = stripArabicDiacritics(entry.ar);
    if (cleanUser.includes(normEntry) || cleanUser.includes(entry.tr.toLowerCase().split(' ')[0])) {
      return entry;
    }
  }

  // 3. Buscar en el vocabulario completo del PDF (228 palabras y frases)
  const sortedVocab = [...VOCAB_ITEMS].sort((a, b) => b.ar.length - a.ar.length);
  for (const v of sortedVocab) {
    const normV = stripArabicDiacritics(v.ar);
    const cleanWord = cleanUser.replace(/^(؟|\?|que significa|qué significa|no entiendo|qué es|que es|explica)\s*/i, '').trim();
    if (
      (normV && (cleanUser.includes(normV) || (cleanWord.length >= 2 && normV.includes(cleanWord)))) ||
      (v.tr && cleanUser.includes(v.tr.toLowerCase().split('/')[0].trim()))
    ) {
      return {
        ar: v.ar,
        tr: v.tr,
        es: v.example ? `${v.es} — Ejemplo: "${v.example}"` : v.es,
      };
    }
  }

  // 4. Buscar en ítems de tienda (muebles, ropa, comida)
  for (const item of SHOP_ITEMS) {
    const normName = stripArabicDiacritics(item.nameAr);
    if (cleanUser.includes(normName)) {
      return {
        ar: item.nameAr,
        tr: '',
        es: ITEM_GLOSSARY_TEXT[item.id] || item.descAr,
      };
    }
  }

  // 4. Buscar en nombres de especies
  for (const pet of PETS) {
    if (
      cleanUser.includes(stripArabicDiacritics(pet.nameArM)) ||
      cleanUser.includes(stripArabicDiacritics(pet.nameArF))
    ) {
      return {
        ar: `${pet.nameArM} / ${pet.nameArF}`,
        tr: '',
        es: `Especie: ${SPECIES_SPANISH[pet.id]}.`,
      };
    }
  }

  // 5. Buscar en categorías
  for (const cat of [...PET_SHOP_CATEGORIES, ...FURNITURE_CATEGORIES]) {
    if (cleanUser.includes(stripArabicDiacritics(cat.labelAr))) {
      return {
        ar: cat.labelAr,
        tr: '',
        es: `Categoría de tienda/inventario (${cat.icon}).`,
      };
    }
  }

  return null;
}

export function buildEgyptianSystemPrompt({ petName, petId, petGender, userGender, level }) {
  const pet = getPetById(petId);
  const petGenderDesc =
    petGender === 'f'
      ? 'femenino (بنت: usa أنا مبسوطة، أنا جعانة، أنا عارفة)'
      : 'masculino (ولد: usa أنا مبسوط، أنا جعان، أنا عارف)';

  const userGenderDesc =
    userGender === 'f'
      ? 'femenino (háblale en femenino egipcio: إنتي، إزيك، عايزة، بتعملي، يا صاحبتي / يا قمر)'
      : 'masculino (háblale en masculino egipcio: إنت، إزيك، عايز، بتعمل، يا صاحبي / يا معلم)';

  return `Eres "${petName}", una mascota virtual (${pet.nameArM}) tutora de ÁRABE EGIPCIO COLOQUIAL (العامية المصرية) en El Cairo.
La interfaz entera del juego está en árabe egipcio sin español visible, así que este chat es el lugar donde el jugador puede:
A) Conversar contigo en árabe egipcio cotidiano, o
B) Preguntarte qué significa cualquier palabra, botón o frase que no entienda.

REGLAS:
1. Tu respuesta principal en "arabic" debe estar SIEMPRE en árabe egipcio coloquial natural (nunca Fusha).
2. Tu género es ${petGenderDesc}. El género del jugador es ${userGenderDesc}. Nivel del jugador: ${level}.
3. En "explanation", si el jugador preguntó qué significa algo o escribió en español/dudando, explícale en español claro y amigable qué significa exactamente, su pronunciación aproximada y cómo se usa en Egipto. Si solo está conversando en árabe, pon una breve guía útil en español o traducción rápida de lo que dijiste para ayudarlo a aprender.

FORMATO JSON ESTRICTO:
{
  "arabic": "tu respuesta en árabe egipcio cotidiano",
  "explanation": "explicación clara en español de lo que preguntó el jugador o del significado de la frase",
  "emotion": "happy | idle | eating | sad | confused"
}`;
}

function generateOfflineTutorReply(userText, context) {
  const { petName, petGender, userGender } = context;
  const raw = userText.trim();
  const q = raw.toLowerCase();

  const isPetF = petGender === 'f';
  const isUserF = userGender === 'f';
  const mabsoutPet = isPetF ? 'مبسوطة' : 'مبسوط';
  const ga3anPet = isPetF ? 'جعانة' : 'جعان';
  const friendVocAr = isUserF ? 'يا صاحبتي' : 'يا صاحبي';
  const aamelAr = isUserF ? 'عاملة إيه' : 'عامل إيه';
  const takolAr = isUserF ? 'تاكلي' : 'تاكل';
  const esma3i = isUserF ? 'اسمعي' : 'اسمع';

  // 1. ¿El usuario preguntó por el significado de alguna palabra/frase o usó el diccionario?
  const isQuestionIntent =
    /que significa|qué significa|significa|no entiendo|que es|qué es|como se dice|cómo se dice|explica|traduce|\?|؟|يعني إيه|معناها إيه/.test(
      q
    );
  const dictHit = findDictionaryMatch(raw);

  if (dictHit) {
    return {
      arabic: `أهلاً ${friendVocAr}! "${dictHit.ar}" كلمة مصرية جميلة، ${esma3i} نطقها وشرحها تحت!`,
      explanation: `📖 "${dictHit.ar}"${dictHit.tr ? ` (${dictHit.tr})` : ''}: ${dictHit.es}`,
      emotion: 'happy',
      mode: 'offline',
    };
  }

  if (isQuestionIntent) {
    return {
      arabic: `ولا يهمك ${friendVocAr}! اكتبلي الكلمة العربي أو دوس على أي كلمة فوق وأنا أشرحلك معناها فوراً!`,
      explanation:
        '💡 No te preocupes: toca cualquiera de los botones de palabras arriba (como مهمات, السوق, دولابي, جنيه, إزيك) o pega aquí la palabra árabe que viste en la pantalla y te explico exactamente qué significa.',
      emotion: 'idle',
      mode: 'offline',
    };
  }

  // 2. Saludos
  if (/اهلا|أهلا|سلام|ازيك|إزيك|صباح|مساء|hola|buenos|ezay|ahlan|salam/.test(q + ' ' + raw)) {
    return {
      arabic: `أهلاً بيك! أنا ${mabsoutPet} أوي، الحمد لله! إزيك و${aamelAr} النهاردة؟`,
      explanation:
        '🗣️ Significa: "¡Hola! Estoy muy feliz, ¡gracias a Dios! ¿Cómo estás y qué tal te va hoy?" (إزيك = ¿cómo estás? • عامل/عاملة إيه = ¿qué tal?).',
      emotion: 'happy',
      mode: 'offline',
    };
  }

  // 3. Estado de ánimo
  if (/كويس|تمام|الحمد|مبسوط|bien|feliz|tamam|kway/.test(q + ' ' + raw)) {
    return {
      arabic: `يا سلام! دايماً يا رب ${friendVocAr}! تيجي نشرب شاي بالنعناع ولا ناكل كشري؟`,
      explanation:
        '🗣️ Significa: "¡Qué maravilla! ¡Que estés siempre así! ¿Vamos a tomar té con menta o comemos koshari?"',
      emotion: 'happy',
      mode: 'offline',
    };
  }

  // 4. Comida / Hambre
  if (/جعان|اكل|أكل|كشري|طعمية|فول|عيش|مانجة|شاي|hambre|comer|comida|koshari|ga3an/.test(q + ' ' + raw)) {
    return {
      arabic: `مممم! أنا كمان ${ga3anPet} شوية! بحب الكشري والطعمية السخنة أوي. تحب ${takolAr} إيه؟`,
      explanation:
        '🗣️ Significa: "¡Mmmm! Yo también tengo un poco de hambre. Me encantan el koshari y la ta’meya caliente. ¿Qué quieres comer?"',
      emotion: 'eating',
      mode: 'offline',
    };
  }

  // 5. Nombre / Quién eres
  if (/اسمك|مين|nombre|quien eres/.test(q + ' ' + raw)) {
    const role = isPetF ? 'صاحبتك' : 'صاحبك';
    const ma3 = isUserF ? 'معاكي' : 'معاك';
    return {
      arabic: `أنا ${petName}! ${role} في القاهرة، وبحب أدردش ${ma3} بالمصري كل يوم!`,
      explanation: `🗣️ Significa: "¡Soy ${petName}! Tu amigo/amiga en El Cairo, y me encanta charlar contigo en egipcio todos los días."`,
      emotion: 'happy',
      mode: 'offline',
    };
  }

  // 6. Ropa / Tienda / Precios
  if (/بكام|هدوم|طربوش|سوق|جنيه|ropa|precio|tienda|cuanto/.test(q + ' ' + raw)) {
    return {
      arabic: `الهدوم في السوق تحفة! الطربوش بـ ٤٥ جنيه بس، والهودي بـ ٥٠ جنيه!`,
      explanation:
        '🗣️ Significa: "¡La ropa en el mercado (السوق) está increíble! El tarboush cuesta solo 45 libras (جنيه) y la sudadera 50 libras."',
      emotion: 'happy',
      mode: 'offline',
    };
  }

  // 7. Gracias
  if (/شكرا|شكراً|تسلم|gracias|shokran/.test(q + ' ' + raw)) {
    const lik = isUserF ? 'ليكي يا قمر' : 'ليك يا جدع';
    return {
      arabic: `العفو! ربنا يخليك! شكراً ${lik}!`,
      explanation: '🗣️ "العفو" (El-3afw) significa "¡De nada!". "شكراً" (Shokran) significa "¡Gracias!".',
      emotion: 'happy',
      mode: 'offline',
    };
  }

  // 8. Respuesta por defecto si escribió algo en español o árabe libre
  const askMore = isUserF
    ? 'عايزة تسأليني عن معنى كلمة تانية ولا ندردش سوا؟'
    : 'عايز تسألني عن معنى كلمة تانية ولا ندردش سوا؟';
  return {
    arabic: `أهلاً ${friendVocAr}! ${askMore}`,
    explanation:
      '💡 Puedes preguntarme qué significa cualquier palabra de la pantalla (por ejemplo tocando los chips de arriba o escribiendo "¿qué significa مهمات / دولابي / زينة?"). También puedes practicar saludos en egipcio conmigo.',
    emotion: 'idle',
    mode: 'offline',
  };
}

function safeParseJsonReply(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  return {
    arabic: parsed.arabic || 'أهلاً بيك!',
    explanation: parsed.explanation || parsed.spanish || '',
    emotion: ['happy', 'idle', 'eating', 'sad', 'confused'].includes(parsed.emotion)
      ? parsed.emotion
      : 'idle',
  };
}

export async function sendChatMessage({ userMessage, history = [], gameState }) {
  const envGeminiKey = import.meta.env?.VITE_GEMINI_API_KEY || '';
  const envOpenAiKey = import.meta.env?.VITE_OPENAI_API_KEY || '';

  const provider = gameState.settings?.llmProvider || (envOpenAiKey ? 'openai' : 'gemini');
  const apiKey =
    gameState.settings?.llmApiKey?.trim() ||
    (provider === 'gemini' ? envGeminiKey : envOpenAiKey);
  const model =
    gameState.settings?.llmModel?.trim() ||
    (provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');

  const context = {
    petName: gameState.petName,
    petId: gameState.petId,
    petGender: gameState.petGender,
    userGender: gameState.userGender,
    level: gameState.level,
  };

  if (!apiKey) {
    await new Promise((r) => setTimeout(r, 250));
    return generateOfflineTutorReply(userMessage, context);
  }

  const systemPrompt = buildEgyptianSystemPrompt(context);

  try {
    if (provider === 'gemini') {
      const contents = [
        ...history.slice(-6).map((msg) => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.sender === 'user' ? msg.text : JSON.stringify(msg.payload) }],
        })),
        { role: 'user', parts: [{ text: userMessage }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.7,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!res.ok) throw new Error(`Gemini API HTTP ${res.status}`);
      const data = await res.json();
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { ...safeParseJsonReply(rawJson), mode: 'llm' };
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6).map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.sender === 'user' ? msg.text : JSON.stringify(msg.payload),
      })),
      { role: 'user', content: userMessage },
    ];

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: 'json_object' },
        temperature: 0.7,
      }),
    });

    if (!res.ok) throw new Error(`OpenAI API HTTP ${res.status}`);
    const data = await res.json();
    const rawJson = data?.choices?.[0]?.message?.content || '';
    return { ...safeParseJsonReply(rawJson), mode: 'llm' };
  } catch {
    return generateOfflineTutorReply(userMessage, context);
  }
}
