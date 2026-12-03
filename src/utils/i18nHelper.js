// Utilidad ligera para adaptar explicaciones y etiquetas de Español a Inglés cuando studyLanguage === 'en'

const PHRASE_MAP_ES_EN = {
  '¡Hola!': 'Hello!',
  '¡Bienvenido!': 'Welcome!',
  '¿Cómo estás?': 'How are you?',
  'Gracias': 'Thank you',
  'De nada': "You're welcome",
  'Por favor': 'Please',
  'Disculpa': 'Excuse me',
  'No importa': "It doesn't matter",
  'Te extraño': 'I miss you',
  'No te preocupes': "Don't worry",
  '¿Cuánto cuesta?': 'How much is it?',
  '¡Vamos!': "Let's go!",
  'Listo': 'Done / Ready',
  'Perfecto': 'Perfect',
  '¡Trato hecho!': 'Deal!',
  '¡De acuerdo!': 'Agreed!',
  'Ejemplo:': 'Example:',
  'Título de nivel:': 'Level title:',
  'Temas:': 'Topics:',
  'Especie:': 'Species:',
  'Categoría de tienda/inventario': 'Shop/Inventory category',
};

export function formatStudyText(esText = '', enText = '', studyLanguage = 'es') {
  if (studyLanguage !== 'en') return esText;
  if (enText) return enText;
  let out = String(esText || '');
  for (const [es, en] of Object.entries(PHRASE_MAP_ES_EN)) {
    out = out.replaceAll(es, en);
  }
  return out;
}

export async function translateEsToEnLive(esText = '') {
  if (!esText || !esText.trim()) return '';
  const quick = formatStudyText(esText, '', 'en');
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=es&tl=en&dt=t&q=${encodeURIComponent(
      quick
    )}`;
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(t);
    if (!res.ok) return quick;
    const data = await res.json();
    const translated = (data?.[0] || [])
      .map((s) => (Array.isArray(s) && typeof s[0] === 'string' ? s[0] : ''))
      .join('')
      .trim();
    return translated || quick;
  } catch {
    return quick;
  }
}
