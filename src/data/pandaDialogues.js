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

export function buildFruitPandaDialogue({
  step = 'greeting',
  item = null,
  missing = 0,
  userGender = 'm',
}) {
  const isFem = userGender === 'f';

  if (step === 'show_item' && item) {
    return {
      ar: `ده ${item.nameAr} طازج، سعره ${item.price} جنيه.`,
      translit: `Da ${item.translit} tazeg, se'ro ${item.price} geneih.`,
      es: `Esto es ${item.nameEs} fresco, cuesta ${item.price} monedas.`,
      en: `This is fresh ${item.nameEn}, it costs ${item.price} coins.`,
    };
  }

  if (step === 'buy_success' && item) {
    return {
      ar: `بالهنا والشفا! حطيتلك ${item.nameAr} في شنطتك.`,
      translit: isFem
        ? `Bel-hana wesh-shefa! Hatteitlek ${item.translit} fe shantetek.`
        : `Bel-hana wesh-shefa! Hatteitlak ${item.translit} fe shantetak.`,
      es: `¡Buen provecho! Guardé ${item.nameEs} en tu inventario.`,
      en: `Enjoy! I put ${item.nameEn} in your inventory.`,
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

  // Default: 'greeting'
  return {
    ar: isFem
      ? 'أهلاً بيكي في فواكه طازجة! عندنا أحلى فاكهة النهاردة.'
      : 'أهلاً بيك في فواكه طازجة! عندنا أحلى فاكهة النهاردة.',
    translit: isFem
      ? 'Ahlan beeki fe fawakeh tazga! Andena ahla fakha en-naharda.'
      : 'Ahlan beek fe fawakeh tazga! Andena ahla fakha en-naharda.',
    es: '¡Bienvenido a Frutas Frescas! Hoy tenemos la mejor fruta.',
    en: 'Welcome to Fresh Fruits! We have the best fruit today.',
  };
}

export function buildEgyptianMarketDialogue({
  step = 'greeting',
  item = null,
  missing = 0,
  userGender = 'm',
}) {
  const isFem = userGender === 'f';

  if (step === 'show_item' && item) {
    return {
      ar: `دي ${item.nameAr} سخنة وطازة، سعرها ${item.price} جنيه.`,
      translit: `De ${item.translit} sakhna w taza, se'raha ${item.price} geneih.`,
      es: `Esto es ${item.nameEs} caliente y fresco, cuesta ${item.price} monedas.`,
      en: `This is hot and fresh ${item.nameEn}, it costs ${item.price} coins.`,
    };
  }

  if (step === 'buy_success' && item) {
    return {
      ar: `بالهنا والشفا! حطيتلك ${item.nameAr} في شنطتك.`,
      translit: isFem
        ? `Bel-hana wesh-shefa! Hatteitlek ${item.translit} fe shantetek.`
        : `Bel-hana wesh-shefa! Hatteitlak ${item.translit} fe shantetak.`,
      es: `¡Buen provecho! Guardé ${item.nameEs} en tu inventario.`,
      en: `Enjoy your meal! I put ${item.nameEn} in your inventory.`,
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

  // Default: 'greeting'
  return {
    ar: isFem
      ? 'أهلاً بيكي في السوق المصري! جربي الطعمية السخنة أو الكشري والعيش البلدي!'
      : 'أهلاً بيك في السوق المصري! جرب الطعمية السخنة أو الكشري والعيش البلدي!',
    translit: isFem
      ? "Ahlan beeki fe es-souq el-masri! Garrabi et-ta'meyya es-sakhna aw el-koshari wel-aish el-baladi!"
      : "Ahlan beek fe es-souq el-masri! Garrab et-ta'meyya es-sakhna aw el-koshari wel-aish el-baladi!",
    es: '¡Bienvenido al Mercado Egipcio! Prueba el falafel caliente, el koshari o el pan tradicional.',
    en: 'Welcome to the Egyptian Market! Try the hot falafel, koshari, or traditional bread.',
  };
}
