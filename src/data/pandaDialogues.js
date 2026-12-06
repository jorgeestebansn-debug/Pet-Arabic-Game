export function buildPandaDialogue({
  step = 'greeting',
  item = null,
  missing = 0,
  userGender = 'm',
}) {
  const isFem = userGender === 'f';

  if (step === 'show_item' && item) {
    return {
      ar: `ده ${item.nameAr}، سعره ${item.price} جنيه.`,
      translit: `Da ${item.translit}, se'ro ${item.price} geneih.`,
      es: `Este es ${item.nameEs}, cuesta ${item.price} monedas.`,
      en: `This is ${item.nameEn}, it costs ${item.price} coins.`,
    };
  }

  if (step === 'buy_success' && item) {
    return {
      ar: isFem
        ? `مبروك عليكي ${item.nameAr}! اتحط في دولابك.`
        : `مبروك عليك ${item.nameAr}! اتحط في دولابك.`,
      translit: isFem
        ? `Mabrook aleiki ${item.translit}! Ethatt fe dolabek.`
        : `Mabrook aleik ${item.translit}! Ethatt fe dolabak.`,
      es: `¡Felicidades por tu ${item.nameEs}! Se guardó en tu baúl.`,
      en: `Congrats on your ${item.nameEn}! It was saved to your storage.`,
    };
  }

  if (step === 'buy_not_enough' && item) {
    return {
      ar: isFem
        ? `محتاجة ${missing} جنيه كمان عشان تشتري ${item.nameAr}.`
        : `محتاج ${missing} جنيه كمان عشان تشتري ${item.nameAr}.`,
      translit: isFem
        ? `Mehtaga ${missing} geneih kaman ashan teshteri ${item.translit}.`
        : `Mehtag ${missing} geneih kaman ashan teshteri ${item.translit}.`,
      es: `Te faltan ${missing} monedas más para comprar ${item.nameEs}.`,
      en: `You need ${missing} more coins to buy ${item.nameEn}.`,
    };
  }

  if (step === 'already_owned' && item) {
    return {
      ar: isFem
        ? `عندك ${item.nameAr} فعلاً في دولابك!`
        : `عندك ${item.nameAr} فعلاً في دولابك!`,
      translit: isFem
        ? `Andek ${item.translit} fe'lan fe dolabek!`
        : `Andak ${item.translit} fe'lan fe dolabak!`,
      es: `¡Ya tienes ${item.nameEs} en tu baúl!`,
      en: `You already have ${item.nameEn} in your storage!`,
    };
  }

  // Default: 'greeting'
  return {
    ar: isFem
      ? 'أهلاً بيكي في مفروشات البيت! تحبي تشوفي إيه النهاردة؟'
      : 'أهلاً بيك في مفروشات البيت! تحب تشوف إيه النهاردة؟',
    translit: isFem
      ? 'Ahlan beeki fe mafrooshat el-beit! Tehebbi teshoofi eh en-naharda?'
      : 'Ahlan beek fe mafrooshat el-beit! Tehebb teshoof eh en-naharda?',
    es: '¡Bienvenido a Muebles del Hogar! ¿Qué te gustaría ver hoy?',
    en: 'Welcome to Home Furniture! What would you like to see today?',
  };
}
