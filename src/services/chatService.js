import { getPetById, PETS } from '../data/pets';
import { SHOP_ITEMS, PET_SHOP_CATEGORIES, FURNITURE_CATEGORIES } from '../data/shopItems';
import { LEVELS } from '../data/levels';
import { VOCAB_ITEMS } from '../data/vocab';
import { translateEsToEnLive } from '../utils/i18nHelper';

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

function normalizeLatin(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,:;"'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const REVERSE_ES_EN_TO_AR = [
  { keys: ['agua', 'water'], ar: 'مية', tr: 'Mayya', note: 'Agua (en Egipto siempre se dice mayya).' },
  { keys: ['cafe', 'coffee'], ar: 'قهوة', tr: 'Ahwa', note: 'Café o cafetería tradicional.' },
  { keys: ['te', 'tea'], ar: 'شاي', tr: 'Shay', note: 'Té (muy común: شاي بالنعناع = té con menta).' },
  { keys: ['pan', 'bread'], ar: 'عيش', tr: '3eish', note: 'Pan (en Egipto عيش también significa "vida").' },
  { keys: ['comida', 'food', 'comer', 'eat'], ar: 'أكل', tr: 'Akl', note: 'Comida (verb: ياكل = comer).' },
  { keys: ['leche', 'milk'], ar: 'لبن', tr: 'Laban', note: 'Leche (en Egipto لبن es leche; el yogur es زبادي).' },
  { keys: ['hola', 'hello', 'hi'], ar: 'أهلاً', tr: 'Ahlan', note: '¡Hola! / ¡Bienvenido!' },
  { keys: ['como estas', 'how are you', 'que tal'], ar: 'إزيك؟', tr: 'Ezayyak (m) / Ezayyek (f)', note: '¿Cómo estás?' },
  { keys: ['buenos dias', 'good morning'], ar: 'صباح الخير', tr: 'Sabah el-kheir', note: 'Buenos días (respuesta: صباح النور).' },
  { keys: ['buenas tardes', 'buenas noches', 'good evening', 'good night'], ar: 'مساء الخير', tr: 'Masa el-kheir', note: 'Buenas tardes/noches (para despedirse al dormir: تصبح على خير).' },
  { keys: ['adios', 'bye', 'goodbye', 'chao', 'nos vemos'], ar: 'مع السلامة', tr: "Ma'a es-salama", note: 'Adiós / Ve con bien (también se dice سلام).' },
  { keys: ['gracias', 'thank you', 'thanks'], ar: 'شكراً', tr: 'Shokran', note: 'Gracias.' },
  { keys: ['de nada', 'you are welcome', 'welcome'], ar: 'العفو', tr: 'El-3afw', note: 'De nada.' },
  { keys: ['por favor', 'please', 'disculpa', 'excuse me'], ar: 'لو سمحت', tr: 'Law samaht (m) / Law samahti (f)', note: 'Por favor / Disculpa.' },
  { keys: ['perdon', 'lo siento', 'sorry'], ar: 'معلش / آسف', tr: "Ma'lesh / Asef", note: 'No pasa nada / Lo siento (آسف m, آسفة f).' },
  { keys: ['si', 'yes', 'claro', 'sure'], ar: 'أيوة', tr: 'Aywa', note: 'Sí (en egipcio coloquial).' },
  { keys: ['no'], ar: 'لأ', tr: "La'", note: 'No.' },
  { keys: ['te quiero', 'te amo', 'i love you', 'amor', 'love'], ar: 'بحبك', tr: 'Bahebbak (m) / Bahebbek (f)', note: 'Te quiero / Te amo (el sustantivo "amor" es حُبّ).' },
  { keys: ['te extrano', 'i miss you', 'extrano'], ar: 'واحشتني', tr: 'Waheshteni (m) / Waheshtini (f)', note: 'Te extraño mucho.' },
  { keys: ['amigo', 'amiga', 'friend'], ar: 'صاحبي / صاحبتي', tr: 'Sahbi (m) / Sahbeti (f)', note: 'Mi amigo / Mi amiga.' },
  { keys: ['casa', 'hogar', 'house', 'home'], ar: 'بيت', tr: 'Beit', note: 'Casa / Hogar.' },
  { keys: ['cuarto', 'habitacion', 'room'], ar: 'أوضة', tr: 'Oda', note: 'Cuarto / Habitación.' },
  { keys: ['dinero', 'plata', 'money'], ar: 'فلوس', tr: 'Felous', note: 'Dinero (la moneda de Egipto es جنيه = libra egipcia).' },
  { keys: ['coche', 'carro', 'auto', 'car'], ar: 'عربية', tr: '3arabeyya', note: 'Carro / Coche.' },
  { keys: ['tren', 'train'], ar: 'قطر', tr: 'Atr', note: 'Tren.' },
  { keys: ['aeropuerto', 'airport'], ar: 'مطار', tr: 'Matar', note: 'Aeropuerto.' },
  { keys: ['hotel'], ar: 'فندق', tr: 'Fondo2', note: 'Hotel.' },
  { keys: ['mercado', 'tienda', 'market', 'shop', 'store'], ar: 'سوق / محل', tr: 'Souq / Mahall', note: 'Mercado / Tienda.' },
  { keys: ['libro', 'book'], ar: 'كتاب', tr: 'Ketab', note: 'Libro.' },
  { keys: ['llave', 'key'], ar: 'مفتاح', tr: 'Moftah', note: 'Llave.' },
  { keys: ['bolso', 'mochila', 'bag', 'backpack'], ar: 'شنطة', tr: 'Shanta', note: 'Bolso / Mochila / Maleta.' },
  { keys: ['trabajo', 'work', 'job'], ar: 'شغل', tr: 'Shoghl', note: 'Trabajo.' },
  { keys: ['feliz', 'contento', 'happy'], ar: 'مبسوط', tr: 'Mabsout (m) / Mabsouta (f)', note: 'Feliz / Contento.' },
  { keys: ['triste', 'sad'], ar: 'زعلان', tr: "Za'lan (m) / Za'lana (f)", note: 'Triste / Molesto.' },
  { keys: ['cansado', 'cansada', 'tired'], ar: 'تعبان', tr: "Ta'ban (m) / Ta'bana (f)", note: 'Cansado / Enfermo.' },
  { keys: ['hambre', 'hambriento', 'hungry'], ar: 'جعان', tr: "Ga'an (m) / Ga'ana (f)", note: 'Tengo hambre / Hambriento.' },
  { keys: ['sueno', 'sleepy', 'dormir', 'sleep'], ar: 'نعسان / ينام', tr: "Na'san / Yenam", note: 'Con sueño (نعسان) / Dormir (ينام).' },
  { keys: ['quiero', 'want'], ar: 'عايز', tr: '3ayez (m) / 3ayza (f)', note: 'Quiero.' },
  { keys: ['necesito', 'need'], ar: 'محتاج', tr: 'Mehtag (m) / Mehtaga (f)', note: 'Necesito.' },
  { keys: ['entiendo', 'entender', 'understand'], ar: 'فاهم', tr: 'Fahem (m) / Fahma (f)', note: 'Entiendo (مش فاهم = no entiendo).' },
  { keys: ['ayuda', 'ayudame', 'help'], ar: 'ساعدني', tr: "Sa'edni (m) / Sa'edini (f)", note: 'Ayúdame (مساعدة = ayuda).' },
  { keys: ['donde', 'where'], ar: 'فين؟', tr: 'Fein?', note: '¿Dónde?' },
  { keys: ['cuando', 'when'], ar: 'إمتى؟', tr: 'Emta?', note: '¿Cuándo?' },
  { keys: ['por que', 'porque', 'why'], ar: 'ليه؟', tr: 'Leih?', note: '¿Por qué?' },
  { keys: ['como', 'how'], ar: 'إزاي؟', tr: 'Ezzay?', note: '¿Cómo?' },
  { keys: ['cuanto', 'cuanto cuesta', 'how much'], ar: 'بكام؟', tr: 'Bekam?', note: '¿Cuánto cuesta?' },
  { keys: ['que', 'what'], ar: 'إيه؟', tr: 'Eih?', note: '¿Qué?' },
  { keys: ['quien', 'who'], ar: 'مين؟', tr: 'Meen?', note: '¿Quién?' },
  { keys: ['ahora', 'now'], ar: 'دلوقتي', tr: "Delwa'ti", note: 'Ahora mismo.' },
  { keys: ['hoy', 'today'], ar: 'النهاردة', tr: 'El-naharda', note: 'Hoy.' },
  { keys: ['manana', 'tomorrow'], ar: 'بكرة', tr: 'Bokra', note: 'Mañana.' },
  { keys: ['ayer', 'yesterday'], ar: 'إمبارح', tr: 'Embareh', note: 'Ayer.' },
  { keys: ['bueno', 'bien', 'good', 'fine'], ar: 'كويس', tr: 'Kowayyes', note: 'Bueno / Bien.' },
  { keys: ['malo', 'feo', 'bad'], ar: 'وحش', tr: 'Wehesh', note: 'Malo / Feo.' },
  { keys: ['bonito', 'hermoso', 'lindo', 'beautiful', 'nice'], ar: 'جميل / حلو', tr: 'Gameel / Helw', note: 'Bonito / Hermoso.' },
  { keys: ['grande', 'big', 'large'], ar: 'كبير', tr: 'Kebeer', note: 'Grande.' },
  { keys: ['pequeno', 'chico', 'small', 'little'], ar: 'صغير', tr: 'Soghayyar', note: 'Pequeño.' },
  { keys: ['caro', 'expensive'], ar: 'غالي', tr: 'Ghali', note: 'Caro.' },
  { keys: ['barato', 'cheap'], ar: 'رخيص', tr: 'Rekhees', note: 'Barato.' },
  { keys: ['caliente', 'hot'], ar: 'سخن', tr: 'Sokhn', note: 'Caliente (comida/bebida) o حر (clima).' },
  { keys: ['frio', 'cold'], ar: 'ساقع / برد', tr: "Sa'e3 / Bard", note: 'Frío (ساقع para cosas, برد para el clima).' },
  { keys: ['ventana', 'window'], ar: 'شباك', tr: 'Shebbak', note: 'Ventana (plural: شبابيك).' },
  { keys: ['alfombra', 'tapete', 'rug', 'carpet'], ar: 'سجادة', tr: 'Saggada', note: 'Alfombra (plural: سجاجيد).' },
  { keys: ['perro', 'dog'], ar: 'كلب', tr: 'Kalb', note: 'Perro.' },
  { keys: ['gato', 'cat'], ar: 'قطة', tr: 'Otta', note: 'Gato / Gata.' },
  { keys: ['zorro', 'fox'], ar: 'ثعلب', tr: "Ta'lab", note: 'Zorro.' },
  { keys: ['queso', 'cheese'], ar: 'جبنة', tr: 'Gebna', note: 'Queso (en Egipto siempre se dice gebna).' },
  { keys: ['pollo', 'chicken'], ar: 'فراخ', tr: 'Ferakh', note: 'Pollo (en Egipto se dice فراخ, no دجاج).' },
  { keys: ['carne', 'meat'], ar: 'لحمة', tr: 'Lahma', note: 'Carne.' },
  { keys: ['pescado', 'fish'], ar: 'سمك', tr: 'Samak', note: 'Pescado.' },
  { keys: ['arroz', 'rice'], ar: 'رز', tr: 'Rozz', note: 'Arroz.' },
  { keys: ['azucar', 'sugar'], ar: 'سكر', tr: 'Sokkar', note: 'Azúcar.' },
  { keys: ['sal', 'salt'], ar: 'ملح', tr: 'Malh', note: 'Sal.' },
  { keys: ['manzana', 'apple'], ar: 'تفاح', tr: 'Toffah', note: 'Manzana.' },
  { keys: ['naranja', 'orange'], ar: 'برتقان', tr: "Borto'an", note: 'Naranja (en Egipto la ق suena como pausa).' },
  { keys: ['platano', 'banana'], ar: 'موز', tr: 'Moz', note: 'Plátano / Banana.' },
  { keys: ['mesa', 'table'], ar: 'ترابيزة', tr: 'Tarabeiza', note: 'Mesa (palabra típica egipcia).' },
  { keys: ['silla', 'chair'], ar: 'كرسي', tr: 'Korsi', note: 'Silla.' },
  { keys: ['cama', 'bed'], ar: 'سرير', tr: 'Sereer', note: 'Cama.' },
  { keys: ['puerta', 'door'], ar: 'باب', tr: 'Bab', note: 'Puerta.' },
  { keys: ['bano', 'toilet', 'bathroom'], ar: 'حمام', tr: 'Hammam', note: 'Baño.' },
  { keys: ['cocina', 'kitchen'], ar: 'مطبخ', tr: 'Matbakh', note: 'Cocina.' },
  { keys: ['calle', 'street'], ar: 'شارع', tr: 'Share3', note: 'Calle.' },
  { keys: ['playa', 'beach', 'mar', 'sea'], ar: 'بحر / شط', tr: 'Bahr / Shatt', note: 'Mar / Playa.' },
  { keys: ['ropa', 'clothes'], ar: 'هدوم', tr: 'Hodoum', note: 'Ropa (en Egipto se dice هدوم).' },
  { keys: ['zapatos', 'shoes'], ar: 'جزمة', tr: 'Gazma', note: 'Zapatos (tenis: كوتشي koutshi).' },
  { keys: ['camisa', 'shirt'], ar: 'قميص', tr: 'Amees', note: 'Camisa.' },
  { keys: ['pantalon', 'pants'], ar: 'بنطلون', tr: 'Bantalon', note: 'Pantalón.' },
  { keys: ['mama', 'madre', 'mom', 'mother'], ar: 'ماما / أمي', tr: 'Mama / Ommi', note: 'Mamá / Mi madre.' },
  { keys: ['papa', 'padre', 'dad', 'father'], ar: 'بابا / أبويا', tr: 'Baba / Abouya', note: 'Papá / Mi padre.' },
  { keys: ['hermano', 'brother'], ar: 'أخ / أخويا', tr: 'Akh / Akhouya', note: 'Hermano / Mi hermano.' },
  { keys: ['hermana', 'sister'], ar: 'أخت / أختي', tr: 'Okht / Okhti', note: 'Hermana / Mi hermana.' },
  { keys: ['telefono', 'celular', 'phone'], ar: 'تليفون / موبايل', tr: 'Telephon / Mobayl', note: 'Teléfono / Celular.' },
  { keys: ['hora', 'reloj', 'hour', 'time'], ar: 'ساعة', tr: "Sa'a", note: 'Hora / Reloj.' },
  { keys: ['semana', 'week'], ar: 'أسبوع', tr: "Esbou'", note: 'Semana.' },
  { keys: ['mes', 'month'], ar: 'شهر', tr: 'Shahr', note: 'Mes.' },
  { keys: ['ano', 'year'], ar: 'سنة', tr: 'Sana', note: 'Año.' },
  { keys: ['rojo', 'red'], ar: 'أحمر', tr: 'Ahmar', note: 'Rojo.' },
  { keys: ['azul', 'blue'], ar: 'أزرق', tr: 'Azra2', note: 'Azul.' },
  { keys: ['verde', 'green'], ar: 'أخضر', tr: 'Akhdar', note: 'Verde.' },
  { keys: ['amarillo', 'yellow'], ar: 'أصفر', tr: 'Asfar', note: 'Amarillo.' },
  { keys: ['blanco', 'white'], ar: 'أبيض', tr: 'Abyad', note: 'Blanco.' },
  { keys: ['negro', 'black'], ar: 'أسود', tr: 'Eswed', note: 'Negro.' },
  { keys: ['vamos', 'lets go'], ar: 'يلا', tr: 'Yalla', note: '¡Vamos! / ¡Ándale!' },
  { keys: ['vale', 'ok', 'esta bien', 'okay'], ar: 'ماشي / تمام', tr: 'Mashi / Tamam', note: 'Vale / Está bien / De acuerdo.' },
  { keys: ['listo', 'ya esta', 'done'], ar: 'خلاص', tr: 'Khalas', note: 'Listo / Ya está.' },
  { keys: ['felicidades', 'congratulations'], ar: 'مبروك', tr: 'Mabrouk', note: '¡Felicidades!' },
  { keys: ['salud', 'health'], ar: 'صحة', tr: 'Sehha', note: 'Salud.' },
  { keys: ['esperar', 'espera', 'wait'], ar: 'استنى', tr: 'Estanna', note: 'Espera / Esperar.' },
  { keys: ['ver', 'mirar', 'see', 'look'], ar: 'شوف / يشوف', tr: 'Shouf / Yeshouf', note: 'Mira / Ver.' },
  { keys: ['escuchar', 'listen'], ar: 'اسمع / يسمع', tr: "Esma' / Yesma'", note: 'Escucha / Escuchar.' },
  { keys: ['hablar', 'speak', 'talk'], ar: 'اتكلم / يتكلم', tr: 'Etkallem / Yetkallem', note: 'Hablar.' },
  { keys: ['caminar', 'andar', 'walk'], ar: 'امشي / يمشي', tr: 'Emshi / Yemshi', note: 'Caminar.' },
  { keys: ['trabajar', 'work'], ar: 'اشتغل / يشتغل', tr: 'Eshtaghal / Yeshtaghal', note: 'Trabajar.' },
];

function detectSourceLanguage(rawText = '', norm = '') {
  // Pistas explícitas de inglés vs español
  const englishSignals =
    /\b(how do you say|how to say|what does|what is|in arabic|in egyptian|translate|the|you|your|my|this|that|with|from|for|and|water|coffee|tea|bread|house|home|friend|love|sorry|please|thank|thanks|where|when|why|tired|hungry|happy|sad|good|bad|butterfly|dog|cat|car|book|money|help|apple|sky|sun|moon|night|morning|day|time|work|food|eat|drink|sleep|go|come|want|need|like|know|speak)\b/i;
  const spanishSignals =
    /[¿¡ñáéíóúü]|\b(como se dice|que significa|que es|en arabe|en egipcio|traduce|traducir|el|la|los|las|un|una|unos|unas|de|del|para|por|con|sin|pero|porque|como|donde|cuando|quien|cuanto|agua|cafe|pan|casa|amigo|amor|perdon|gracias|hola|adios|bueno|malo|feliz|triste|cansado|hambre|quiero|necesito|ayuda|manana|ayer|hoy|ahora)\b/i;

  if (spanishSignals.test(rawText) || spanishSignals.test(norm)) return 'es';
  if (englishSignals.test(norm)) return 'en';
  // Por defecto español si no hay pistas claras de inglés (la app es para hispanohablantes)
  return 'es';
}

function extractTranslationQuery(rawText = '') {
  const hasArabic = /[\u0600-\u06FF]/.test(rawText);
  if (hasArabic) {
    return { isTranslateIntent: false, query: '', rawQuery: '', srcLang: 'ar' };
  }

  const norm = normalizeLatin(rawText);
  const explicitPrefix =
    /^(como se dice|how do you say|how to say|how do u say|traduce|traducir|translate|que significa|what does|what is|que es|say)\s+/i;
  const explicitSuffix =
    /\s+(en arabe egipcio|en arabe|en egipcio|in egyptian arabic|in arabic|in egyptian|mean)$/i;

  const rawPrefix =
    /^(?:¿\s*)?(?:c[oó]mo se dice|how do you say|how to say|how do u say|traduce|traducir|translate|qu[eé] significa|what does|what is|qu[eé] es|say)\s+/i;
  const rawSuffix =
    /\s+(?:en [aá]rabe egipcio|en [aá]rabe|en egipcio|in egyptian arabic|in arabic|in egyptian|mean)\s*[?؟!.]*$/i;

  const isExplicit = explicitPrefix.test(norm) || explicitSuffix.test(norm);
  let query = norm.replace(explicitPrefix, '').replace(explicitSuffix, '').trim();
  query = query.replace(/^(la |el |los |las |un |una |a |an |the |to )\s*/i, '').trim();

  let rawQuery = rawText
    .trim()
    .replace(rawPrefix, '')
    .replace(rawSuffix, '')
    .replace(/^[¿¡]+/, '')
    .trim();

  const srcLang = detectSourceLanguage(rawText, norm);

  return {
    isTranslateIntent: isExplicit || query.length >= 2,
    query: query || norm,
    rawQuery: rawQuery || rawText.trim(),
    srcLang,
  };
}

function findReverseTranslationMatch(query) {
  if (!query) return null;

  // 1. Diccionario curado Español/Inglés -> Árabe Egipcio (coincidencia exacta, nunca subcadenas falsas)
  for (const entry of REVERSE_ES_EN_TO_AR) {
    if (entry.keys.some((k) => query === k)) {
      return {
        ar: entry.ar,
        tr: entry.tr,
        es: entry.note,
      };
    }
  }

  // 2. Buscar en el significado en español del vocabulario del PDF (coincidencia exacta de significado)
  for (const v of VOCAB_ITEMS) {
    const normEs = normalizeLatin(v.es);
    if (!normEs) continue;
    const parts = normEs
      .split(/[\/,]/)
      .map((p) => p.replace(/\(.*?\)/g, '').trim())
      .filter(Boolean);
    if (parts.some((p) => p === query)) {
      return {
        ar: v.ar,
        tr: v.tr,
        es: v.example ? `${v.es} — Ejemplo: "${v.example}"` : v.es,
      };
    }
  }

  return null;
}

async function fetchGoogleTranslate(query, sl, tl) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const segments = Array.isArray(data?.[0]) ? data[0] : [];
    const translated = segments
      .map((s) => (Array.isArray(s) && typeof s[0] === 'string' ? s[0] : ''))
      .join('')
      .trim();
    const romanization = segments
      .map((s) => (Array.isArray(s) && typeof s[2] === 'string' ? s[2] : ''))
      .join(' ')
      .trim();
    if (!translated) return null;
    return { translated, romanization };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchMyMemoryTranslate(query, sl, tl) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      query
    )}&langpair=${encodeURIComponent(`${sl}|${tl}`)}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const translated = data?.responseData?.translatedText?.trim();
    if (!translated) return null;
    return { translated, romanization: '' };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function toEgyptianColloquial(arText = '') {
  if (!arText) return '';
  const replacements = [
    [/لا أريد أن/g, 'مش عايز'],
    [/لا أريد/g, 'مش عايز'],
    [/أريد أن/g, 'عايز'],
    [/لا أعرف/g, 'مش عارف'],
    [/لا أفهم/g, 'مش فاهم'],
    [/لا أحب/g, 'مش بحب'],
    [/لا أستطيع/g, 'مش قادر'],
    [/كيف حالك/g, 'إزيك'],
    [/ما اسمك/g, 'اسمك إيه'],
    [/كم ثمن|كم سعر/g, 'بكام'],
    [/من فضلك/g, 'لو سمحت'],
    [/شكراً لك|شكراً جزيلاً|شكرا لك|شكرا جزيلا/g, 'شكراً أوي'],
    [/سوف أذهب/g, 'هروح'],
    [/أذهب إلى/g, 'أروح'],
    [/لأنني/g, 'عشاني'],
    [/لأن/g, 'عشان'],
    [/\bلكن\b/g, 'بس'],
    [/\bأيضاً\b|\bايضا\b/g, 'كمان'],
    [/\bأستطيع\b/g, 'أقدر'],
    [/\bمعي\b/g, 'معايا'],
    [/\bمعك\b/g, 'معاك'],
    [/\bماذا\b/g, 'إيه'],
    [/\bأين\b/g, 'فين'],
    [/\bلماذا\b/g, 'ليه'],
    [/\bكيف\b/g, 'إزاي'],
    [/\bمتى\b/g, 'إمتى'],
    [/\bنعم\b/g, 'أيوة'],
    [/\bالآن\b/g, 'دلوقتي'],
    [/\bغداً\b|\bغدا\b/g, 'بكرة'],
    [/\bأمس\b/g, 'إمبارح'],
    [/\bكثيراً\b|\bكثيرا\b|\bجداً\b|\bجدا\b/g, 'أوي'],
    [/\bقليلاً\b|\bقليلا\b/g, 'شوية'],
    [/\bجيد\b/g, 'كويس'],
    [/\bسيئ\b|\bسيء\b/g, 'وحش'],
    [/\bهذا\b/g, 'ده'],
    [/\bهذه\b/g, 'دي'],
    [/\bأريد\b/g, 'عايز'],
    [/\bتريد\b/g, 'عايز'],
    [/\bأحب\b/g, 'بحب'],
    [/\bأحتاج\b/g, 'محتاج'],
    [/\bأعرف\b/g, 'عارف'],
    [/\bأفهم\b/g, 'فاهم'],
    [/\bماء\b|\bالمياه\b/g, 'مية'],
    [/\bخبز\b|\bالخبز\b/g, 'عيش'],
    [/\bسيارة\b/g, 'عربية'],
    [/\bحقيبة\b/g, 'شنطة'],
    [/\bنقود\b|\bمال\b/g, 'فلوس'],
    [/\bملابس\b/g, 'هدوم'],
    [/\bحذاء\b/g, 'جزمة'],
    [/\bدجاج\b/g, 'فراخ'],
    [/\bجبن\b/g, 'جبنة'],
    [/\bطاولة\b/g, 'ترابيزة'],
    [/\bنافذة\b/g, 'شباك'],
    [/\bغرفة\b/g, 'أوضة'],
    [/\bمنزل\b/g, 'بيت'],
    [/\bسعيد\b/g, 'مبسوط'],
    [/\bحزين\b/g, 'زعلان'],
    [/\bمتعب\b/g, 'تعبان'],
    [/\bجائع\b/g, 'جعان'],
    [/\bبارد\b/g, 'ساقع'],
  ];

  let out = arText;
  for (const [pattern, egyptian] of replacements) {
    out = out.replace(pattern, egyptian);
  }
  return out;
}

async function fetchLiveTranslationFallback(query, srcLang) {
  if (!query || query.length < 1) return null;

  // 1. Intentar Google Translate + adaptar palabras comunes de Fusha a العامية المصرية
  const gtx = await fetchGoogleTranslate(query, srcLang, 'ar');
  if (gtx?.translated && /[\u0600-\u06FF]/.test(gtx.translated)) {
    const adapted = toEgyptianColloquial(gtx.translated);
    return {
      translated: adapted,
      romanization: adapted === gtx.translated ? gtx.romanization : '',
    };
  }

  // 2. Respaldo con MyMemory
  const mm = await fetchMyMemoryTranslate(query, srcLang, 'ar');
  if (mm?.translated && /[\u0600-\u06FF]/.test(mm.translated)) {
    return {
      translated: toEgyptianColloquial(mm.translated),
      romanization: '',
    };
  }

  return null;
}

async function fetchArabicToSpanishFallback(arabicText, targetLang = 'es') {
  const cleanAr = arabicText
    .replace(/^(؟|\?|يعني إيه|معناها إيه|ايه معنى)\s*/i, '')
    .trim();
  if (!cleanAr || !/[\u0600-\u06FF]/.test(cleanAr)) return null;

  const gtx = await fetchGoogleTranslate(cleanAr, 'ar', targetLang);
  if (gtx?.translated) {
    return { ar: cleanAr, es: gtx.translated, tr: gtx.romanization || '' };
  }

  const mm = await fetchMyMemoryTranslate(cleanAr, 'ar', targetLang);
  if (mm?.translated) {
    return { ar: cleanAr, es: mm.translated, tr: '' };
  }

  return null;
}

function findDictionaryMatch(userText) {
  const cleanUser = stripArabicDiacritics(userText.toLowerCase());
  const cleanWord = cleanUser
    .replace(/^(؟|\?|que significa|qué significa|no entiendo|qué es|que es|explica|يعني إيه|معناها إيه|ايه معنى)\s*/i, '')
    .trim();
  const wordCount = cleanWord.split(/\s+/).filter(Boolean).length;
  const isLongSentence = wordCount > 3;

  // 1. Buscar coincidencia exacta o contenida en líneas de niveles (si pegó una frase de misión)
  for (const lvl of LEVELS) {
    if (cleanUser === stripArabicDiacritics(lvl.titleAr)) {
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
          if (normAr && (cleanWord === normAr || (!isLongSentence && normAr.includes(cleanWord) && cleanWord.length >= 4))) {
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

  // Si es una frase larga (>3 palabras), no interceptarla con palabras sueltas del diccionario:
  // dejar que pase al traductor completo de oraciones.
  if (isLongSentence) {
    return null;
  }

  // 2. Buscar en glosario de UI y palabras clave egipcias
  const sortedUi = [...UI_GLOSSARY].sort((a, b) => b.ar.length - a.ar.length);
  for (const entry of sortedUi) {
    const normEntry = stripArabicDiacritics(entry.ar);
    const firstTr = entry.tr.toLowerCase().split(' ')[0];
    if (cleanWord === normEntry || (firstTr.length >= 3 && cleanWord === firstTr)) {
      return entry;
    }
  }

  // 3. Buscar en el vocabulario completo del PDF (228 palabras y frases)
  const sortedVocab = [...VOCAB_ITEMS].sort((a, b) => b.ar.length - a.ar.length);
  for (const v of sortedVocab) {
    const normV = stripArabicDiacritics(v.ar);
    const firstTr = v.tr ? v.tr.toLowerCase().split('/')[0].trim() : '';
    if (
      (normV && (cleanWord === normV || (cleanWord.length >= 3 && normV.includes(cleanWord)))) ||
      (firstTr.length >= 3 && cleanWord === firstTr)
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

export function buildEgyptianSystemPrompt({ petName, petId, petGender, userGender, level, studyLanguage = 'es' }) {
  const targetLangName = studyLanguage === 'en' ? 'INGLÉS (English)' : 'ESPAÑOL';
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
A) Conversar contigo en árabe egipcio cotidiano,
B) Preguntarte qué significa cualquier palabra, botón o frase en árabe que no entienda, o
C) Pedirte la traducción de palabras o frases del ESPAÑOL o INGLÉS al árabe egipcio.

REGLAS:
1. Tu respuesta principal en "arabic" debe estar SIEMPRE en árabe egipcio coloquial natural (nunca Fusha). Si el jugador pidió traducir una palabra o frase del español/inglés al árabe, pon la traducción en árabe egipcio directamente en "arabic" para que pueda escuchar su pronunciación.
2. Tu género es ${petGenderDesc}. El género del jugador es ${userGenderDesc}. Nivel del jugador: ${level}.
3. En "explanation", responde SIEMPRE en ${targetLangName}: si el jugador preguntó qué significa algo o pidió traducir del español/inglés, explícale en ${targetLangName} la traducción, su pronunciación aproximada en letras latinas y cómo se usa en Egipto. Si solo está conversando en árabe, pon una breve guía útil en ${targetLangName} de lo que dijiste para ayudarlo a aprender.

FORMATO JSON ESTRICTO:
{
  "arabic": "tu respuesta en árabe egipcio cotidiano",
  "explanation": "explicación clara en español de lo que preguntó el jugador o del significado de la frase",
  "emotion": "happy | idle | eating | sad | confused"
}`;
}

async function generateOfflineTutorReply(userText, context) {
  const { petName, petGender, userGender, studyLanguage = 'es' } = context;
  const isEn = studyLanguage === 'en';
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
    /que significa|qué significa|significa|no entiendo|que es|qué es|como se dice|cómo se dice|how do you say|how to say|translate|traduce|traducir|in arabic|en arabe|explica|\?|؟|يعني إيه|معناها إيه/.test(
      q
    );
  const dictHit = findDictionaryMatch(raw);

  if (dictHit) {
    const meaning = isEn ? await translateEsToEnLive(dictHit.es) : dictHit.es;
    return {
      arabic: `${dictHit.ar}`,
      explanation: `📖 "${dictHit.ar}"${dictHit.tr ? ` (${dictHit.tr})` : ''}: ${meaning}`,
      emotion: 'happy',
      mode: 'offline',
    };
  }

  // 1b. Traducción Español / Inglés -> Árabe (diccionario egipcio local + traductor en vivo para palabras y frases largas)
  const { isTranslateIntent, query, rawQuery, srcLang } = extractTranslationQuery(raw);
  if (isTranslateIntent && query) {
    const reverseHit = findReverseTranslationMatch(query);
    if (reverseHit) {
      const note = isEn ? await translateEsToEnLive(reverseHit.es) : reverseHit.es;
      return {
        arabic: reverseHit.ar,
        explanation: isEn
          ? `🔄 "${rawQuery}" in Egyptian Arabic: "${reverseHit.ar}"${reverseHit.tr ? ` (${reverseHit.tr})` : ''} — ${note}`
          : `🔄 "${rawQuery}" en árabe egipcio: "${reverseHit.ar}"${reverseHit.tr ? ` (${reverseHit.tr})` : ''} — ${note}`,
        emotion: 'happy',
        mode: 'offline',
      };
    }

    const liveResult = await fetchLiveTranslationFallback(rawQuery || query, srcLang);
    if (liveResult) {
      const pron = liveResult.romanization ? ` (${liveResult.romanization})` : '';
      return {
        arabic: liveResult.translated,
        explanation: isEn
          ? `🇪🇬 "${rawQuery}" in Egyptian Arabic: ${liveResult.translated}${pron} — Tap 🔊 اسمع to hear it.`
          : `🇪🇬 "${rawQuery}" en árabe egipcio: ${liveResult.translated}${pron} — Toca 🔊 اسمع para escuchar cómo se pronuncia.`,
        emotion: 'happy',
        mode: 'translate',
      };
    }
  }

  // 1c. Si escribió una palabra en árabe que no está en los diccionarios locales, traducirla al idioma elegido
  if (/[\u0600-\u06FF]/.test(raw)) {
    const arToTarget = await fetchArabicToSpanishFallback(raw, studyLanguage);
    if (arToTarget) {
      const pron = arToTarget.tr ? ` (${arToTarget.tr})` : '';
      return {
        arabic: arToTarget.ar,
        explanation: isEn
          ? `🌐 "${arToTarget.ar}"${pron} means: ${arToTarget.es}`
          : `🌐 "${arToTarget.ar}"${pron} significa: ${arToTarget.es}`,
        emotion: 'happy',
        mode: 'translate',
      };
    }
  }

  if (isQuestionIntent) {
    return {
      arabic: `ولا يهمك ${friendVocAr}! اكتبلي الكلمة العربي أو دوس على أي كلمة فوق وأنا أشرحلك معناها فوراً!`,
      explanation: isEn
        ? '💡 No worries: tap any word chip above (like مهمات, السوق, دولابي, جنيه, إزيك) or paste any Arabic/English/Spanish word here and I will translate it.'
        : '💡 No te preocupes: toca cualquiera de los botones de palabras arriba (como مهمات, السوق, دولابي, جنيه, إزيك) o pega aquí la palabra árabe que viste en la pantalla y te explico exactamente qué significa.',
      emotion: 'idle',
      mode: 'offline',
    };
  }

  // 2. Saludos
  if (/اهلا|أهلا|سلام|ازيك|إزيك|صباح|مساء|hola|buenos|hello|hi|ezay|ahlan|salam/.test(q + ' ' + raw)) {
    return {
      arabic: `أهلاً بيك! أنا ${mabsoutPet} أوي، الحمد لله! إزيك و${aamelAr} النهاردة؟`,
      explanation: isEn
        ? '🗣️ Means: "Hello! I am very happy, thank God! How are you doing today?" (إزيك = how are you? • عامل/عاملة إيه = how is it going?).'
        : '🗣️ Significa: "¡Hola! Estoy muy feliz, ¡gracias a Dios! ¿Cómo estás y qué tal te va hoy?" (إزيك = ¿cómo estás? • عامل/عاملة إيه = ¿qué tal?).',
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
    studyLanguage: gameState.settings?.studyLanguage || 'es',
  };

  if (!apiKey) {
    await new Promise((r) => setTimeout(r, 150));
    return await generateOfflineTutorReply(userMessage, context);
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
    return await generateOfflineTutorReply(userMessage, context);
  }
}
