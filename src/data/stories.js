export const STORIES = [
  {
    id: 'cat_ch1',
    neighborId: 'cat',
    chapter: 1,
    titleAr: 'أول كوباية شاي',
    titleEs: 'La primera taza de té',
    location: 'ahwa',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[يبتسم ويمسك كوباية شاي]',
        text: {
          user_m: {
            ar: 'أهلاً بيك في الحي يا بطل! إنت الجار الجديد، صح؟',
            translit: 'Ahlan beek fel-hayy ya batal! Enta el-gar el-gedeed, sah?',
            es: '¡Bienvenido al barrio, campeón! Tú eres el vecino nuevo, ¿cierto?',
          },
          user_f: {
            ar: 'أهلاً بيكي في الحي يا بطلة! إنتي الجارة الجديدة، صح؟',
            translit: 'Ahlan beeki fel-hayy ya batala! Enti el-gara el-gedeeda, sah?',
            es: '¡Bienvenida al barrio, campeona! Tú eres la vecina nueva, ¿cierto?',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'أيوة، أنا لسه ناقل النهاردة!', translit: "Aywa, ana lessa na'el el-naharda!", es: '¡Sí, me acabo de mudar hoy!' },
              user_f: { ar: 'أيوة، أنا لسه ناقلة النهاردة!', translit: "Aywa, ana lessa na'la el-naharda!", es: '¡Sí, me acabo de mudar hoy!' },
            },
            friendshipDelta: 15,
            xpDelta: 20,
            setMemory: { cat_met_day_one: true },
            nextNodeId: 'n2_friendly',
          },
          {
            text: {
              user_m: { ar: 'أهلاً! ممكن شاي بالنعناع لو سمحت؟', translit: "Ahlan! Momken shay bel-ne'na' law samaht?", es: '¡Hola! ¿Me das un té con menta por favor?' },
              user_f: { ar: 'أهلاً! ممكن شاي بالنعناع لو سمحت؟', translit: "Ahlan! Momken shay bel-ne'na' law samaht?", es: '¡Hola! ¿Me das un té con menta por favor?' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { cat_likes_mint_tea: true },
            nextNodeId: 'n2_tea',
          },
        ],
      },
      {
        id: 'n2_friendly',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[يهز راسه بترحيب]',
        text: {
          user_m: {
            ar: 'نورت الحارة يا صاحبي! القهوة هنا بيتك التاني.',
            translit: 'Nawwart el-hara ya sahbi! El-ahwa hena beitak el-tani.',
            es: '¡Iluminaste el barrio, amigo! La cafetería es tu segunda casa.',
          },
          user_f: {
            ar: 'نورتي الحارة يا صاحبتي! القهوة هنا بيتك التاني.',
            translit: 'Nawwarti el-hara ya sahbeti! El-ahwa hena beitik el-tani.',
            es: '¡Iluminaste el barrio, amiga! La cafetería es tu segunda casa.',
          },
        },
        choices: [],
      },
      {
        id: 'n2_tea',
        speaker: 'npc',
        emotion: 'excited',
        actionTag: '[يصب الشاي بالنعناع]',
        text: {
          user_m: {
            ar: 'أحلى شاي بالنعناع ليك يا معلم! ذوقك مصري أصيل!',
            translit: "Ahla shay bel-ne'na' leek ya me'allem! Zo'ak masri aseel!",
            es: '¡El mejor té con menta para ti, maestro! ¡Tu gusto es egipcio auténtico!',
          },
          user_f: {
            ar: 'أحلى شاي بالنعناع ليكي يا ست الكل! ذوقك مصري أصيل!',
            translit: "Ahla shay bel-ne'na' leeki ya sett el-koll! Zo'ik masri aseel!",
            es: '¡El mejor té con menta para ti! ¡Tu gusto es egipcio auténtico!',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'rabbit_ch1',
    neighborId: 'rabbit',
    chapter: 1,
    titleAr: 'المقص الضايع',
    titleEs: 'Las tijeras perdidas',
    location: 'florist',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'surprised',
        actionTag: '[بتدور وسط الورد]',
        text: {
          user_m: {
            ar: 'يا خبر! أنا ضيعت المقص بتاعي! شفته يا صاحبي؟',
            translit: 'Ya khabar! Ana dayya3t el-ma2ass beta3i! Shofto ya sahbi?',
            es: '¡Madre mía! ¡Perdí mis tijeras! ¿Las viste, amigo?',
          },
          user_f: {
            ar: 'يا خبر! أنا ضيعت المقص بتاعي! شفتيه يا صاحبتي؟',
            translit: 'Ya khabar! Ana dayya3t el-ma2ass beta3i! Shofteeh ya sahbeti?',
            es: '¡Madre mía! ¡Perdí mis tijeras! ¿Las viste, amiga?',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'ماتقلقيش! هدور معاكي حالاً.', translit: "Mat'ala'eesh! Hadawwar ma'aki halan.", es: '¡No te preocupes! Busco contigo ahora.' },
              user_f: { ar: 'ماتقلقيش! هدور معاكي حالاً.', translit: "Mat'ala'eesh! Hadawwar ma'aki halan.", es: '¡No te preocupes! Busco contigo ahora.' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { rabbit_found_scissors: true },
            nextNodeId: 'n2_found',
          },
          {
            text: {
              user_m: { ar: 'الورد الأحمر ده جميل أوي!', translit: 'El-ward el-ahmar da gameel awi!', es: '¡Estas rosas rojas son muy bonitas!' },
              user_f: { ar: 'الورد الأحمر ده جميل أوي!', translit: 'El-ward el-ahmar da gameel awi!', es: '¡Estas rosas rojas son muy bonitas!' },
            },
            friendshipDelta: 12,
            xpDelta: 15,
            nextNodeId: 'n2_roses',
          },
        ],
      },
      {
        id: 'n2_found',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بتضحك بسعادة]',
        text: {
          user_m: {
            ar: 'أهو لقيناه! شكراً أوي يا أحلى جار في الحي!',
            translit: 'Aho la2enah! Shokran awi ya ahla gar fel-hayy!',
            es: '¡Aquí está, lo encontramos! ¡Muchas gracias, mejor vecino del barrio!',
          },
          user_f: {
            ar: 'أهو لقيناه! شكراً أوي يا أحلى جارة في الحي!',
            translit: 'Aho la2enah! Shokran awi ya ahla gara fel-hayy!',
            es: '¡Aquí está, lo encontramos! ¡Muchas gracias, mejor vecina del barrio!',
          },
        },
        choices: [],
      },
      {
        id: 'n2_roses',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بتبتسم وتشم الورد]',
        text: {
          user_m: {
            ar: 'أيوة، بحب الورد الأحمر أوي! خُد وردة هدية!',
            translit: 'Aywa, bahebb el-ward el-ahmar awi! Khod warda hedeyya!',
            es: '¡Sí, me encantan las rosas rojas! ¡Toma una de regalo!',
          },
          user_f: {
            ar: 'أيوة، بحب الورد الأحمر أوي! خُدي وردة هدية!',
            translit: 'Aywa, bahebb el-ward el-ahmar awi! Khodi warda hedeyya!',
            es: '¡Sí, me encantan las rosas rojas! ¡Toma una de regalo!',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'raccoon_ch1',
    neighborId: 'raccoon',
    chapter: 1,
    titleAr: 'بكام الطربوش؟',
    titleEs: '¿Cuánto cuesta el tarboush?',
    location: 'souq',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بيلمّع بضاعة السوق]',
        text: {
          user_m: {
            ar: 'أهلاً في السوق! عايز تشتري إيه النهاردة؟',
            translit: 'Ahlan fel-souq! Ayez teshteri eih el-naharda?',
            es: '¡Bienvenido al mercado! ¿Qué quieres comprar hoy?',
          },
          user_f: {
            ar: 'أهلاً في السوق! عايزة تشتري إيه النهاردة؟',
            translit: 'Ahlan fel-souq! Ayza teshteri eih el-naharda?',
            es: '¡Bienvenida al mercado! ¿Qué quieres comprar hoy?',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'بكام الطربوش ده؟ غالي شوية!', translit: 'Bekam el-tarboush da? Ghali shewayya!', es: '¿Cuánto cuesta este tarboush? ¡Está un poco caro!' },
              user_f: { ar: 'بكام الطربوش ده؟ غالي شوية!', translit: 'Bekam el-tarboush da? Ghali shewayya!', es: '¿Cuánto cuesta este tarboush? ¡Está un poco caro!' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { raccoon_bargained: true },
            nextNodeId: 'n2_deal',
          },
          {
            text: {
              user_m: { ar: 'بتفرج بس، شكراً!', translit: 'Batfarrag bas, shokran!', es: 'Solo estoy mirando, ¡gracias!' },
              user_f: { ar: 'بتفرج بس، شكراً!', translit: 'Batfarrag bas, shokran!', es: 'Solo estoy mirando, ¡gracias!' },
            },
            friendshipDelta: 12,
            xpDelta: 15,
            nextNodeId: 'n2_look',
          },
        ],
      },
      {
        id: 'n2_deal',
        speaker: 'npc',
        emotion: 'excited',
        actionTag: '[بيضحك بإعجاب]',
        text: {
          user_m: {
            ar: 'ههه! إنت فصّال شاطر! عشانك هعملك خصم حلو!',
            translit: 'Haha! Enta fassal shater! Ashanak ha3mellak khasm helw!',
            es: '¡Jaja! ¡Eres buen regateador! ¡Para ti haré un buen descuento!',
          },
          user_f: {
            ar: 'ههه! إنتي فصّالة شاطرة! عشانك هعملك خصم حلو!',
            translit: 'Haha! Enti fassala shatra! Ashanik ha3mellik khasm helw!',
            es: '¡Jaja! ¡Eres buena regateadora! ¡Para ti haré un buen descuento!',
          },
        },
        choices: [],
      },
      {
        id: 'n2_look',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بيشاور على الهدوم]',
        text: {
          user_m: {
            ar: 'براحتك يا باشا! السوق سوقك في أي وقت.',
            translit: 'Berahtak ya basha! El-souq souqak fi ayy wa2t.',
            es: '¡Tómate tu tiempo, jefe! El mercado es tuyo cuando quieras.',
          },
          user_f: {
            ar: 'براحتك يا هانم! السوق سوقك في أي وقت.',
            translit: 'Berahtik ya hanem! El-souq souqik fi ayy wa2t.',
            es: '¡Tómate tu tiempo! El mercado es tuyo cuando quieras.',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'panda_ch1',
    neighborId: 'panda',
    chapter: 1,
    titleAr: 'وصفة تيتة السرية',
    titleEs: 'La receta secreta de la abuela',
    location: 'bakery',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'thinking',
        actionTag: '[بيقرا في دفتر قديم]',
        text: {
          user_m: {
            ar: 'أنا جعان أوي! بس نسيت مكون مهم في وصفة العيش البلدي!',
            translit: 'Ana ga3an awi! Bas niseet mekawwen mohemm fi wasfet el-3eish el-baladi!',
            es: '¡Tengo mucha hambre! ¡Pero olvidé un ingrediente importante del pan baladi!',
          },
          user_f: {
            ar: 'أنا جعان أوي! بس نسيت مكون مهم في وصفة العيش البلدي!',
            translit: 'Ana ga3an awi! Bas niseet mekawwen mohemm fi wasfet el-3eish el-baladi!',
            es: '¡Tengo mucha hambre! ¡Pero olvidé un ingrediente importante del pan baladi!',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'ممكن محتاج دقيق ومية دافية؟', translit: 'Momken mehtag de2ee2 we mayya dafya?', es: '¿Quizás necesitas harina y agua tibia?' },
              user_f: { ar: 'ممكن محتاج دقيق ومية دافية؟', translit: 'Momken mehtag de2ee2 we mayya dafya?', es: '¿Quizás necesitas harina y agua tibia?' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { panda_fav_food_learned: true },
            nextNodeId: 'n2_done',
          },
        ],
      },
      {
        id: 'n2_done',
        speaker: 'npc',
        emotion: 'excited',
        actionTag: '[بيطلع عيش سخن من الفرن]',
        text: {
          user_m: {
            ar: 'بالظبط! تسلم إيدك، العيش طلع تحفة!',
            translit: 'Bel-zabt! Teslam eedak, el-3eish tele3 tohfa!',
            es: '¡Exacto! ¡Gracias, el pan salió increíble!',
          },
          user_f: {
            ar: 'بالظبط! تسلم إيدك، العيش طلع تحفة!',
            translit: 'Bel-zabt! Teslam eedik, el-3eish tele3 tohfa!',
            es: '¡Exacto! ¡Gracias, el pan salió increíble!',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'penguin_ch1',
    neighborId: 'penguin',
    chapter: 1,
    titleAr: 'الجو حر أوي!',
    titleEs: '¡Hace muchísimo calor!',
    location: 'park',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'sad',
        actionTag: '[بيهوي على نفسه]',
        text: {
          user_m: {
            ar: 'أوف! الجو حر أوي النهاردة، وأنا مش متعود على الشمس!',
            translit: "Oof! El-gaww harr awi el-naharda, w-ana mish met'awwed 3al-shams!",
            es: '¡Uf! Hoy hace mucho calor, ¡y no estoy acostumbrado al sol!',
          },
          user_f: {
            ar: 'أوف! الجو حر أوي النهاردة، وأنا مش متعود على الشمس!',
            translit: "Oof! El-gaww harr awi el-naharda, w-ana mish met'awwed 3al-shams!",
            es: '¡Uf! Hoy hace mucho calor, ¡y no estoy acostumbrado al sol!',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'ماتقلقش! تعال نشرب عصير مانجة ساقع!', translit: "Mat'ala'sh! Ta3ala neshrab 3aseer manga sa'e3!", es: '¡No te preocupes! ¡Ven a tomar jugo de mango frío!' },
              user_f: { ar: 'ماتقلقش! تعال نشرب عصير مانجة ساقع!', translit: "Mat'ala'sh! Ta3ala neshrab 3aseer manga sa'e3!", es: '¡No te preocupes! ¡Ven a tomar jugo de mango frío!' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { penguin_likes_mango: true },
            nextNodeId: 'n2_cool',
          },
        ],
      },
      {
        id: 'n2_cool',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بيشرب العصير الساقع]',
        text: {
          user_m: {
            ar: 'الله! عصير المانجة المصري ده خطير!',
            translit: 'Allah! Aseer el-manga el-masri da khateer!',
            es: '¡Qué rico! ¡Este jugo de mango egipcio es genial!',
          },
          user_f: {
            ar: 'الله! عصير المانجة المصري ده خطير!',
            translit: 'Allah! Aseer el-manga el-masri da khateer!',
            es: '¡Qué rico! ¡Este jugo de mango egipcio es genial!',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'bluebird_ch1',
    neighborId: 'bluebird',
    chapter: 1,
    titleAr: 'رسالة مستعجلة',
    titleEs: 'Un mensaje urgente',
    location: 'post',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'excited',
        actionTag: '[بتطير بسرعة ومبسوطة]',
        text: {
          user_m: {
            ar: 'صباح الخير! أنا بوصل جوابات الحي كل يوم الساعة ٨!',
            translit: 'Sabah el-kheir! Ana bawassal gawabat el-hayy koll yom el-sa3a 8!',
            es: '¡Buenos días! ¡Entrego las cartas del barrio todos los días a las 8!',
          },
          user_f: {
            ar: 'صباح الخير! أنا بوصل جوابات الحي كل يوم الساعة ٨!',
            translit: 'Sabah el-kheir! Ana bawassal gawabat el-hayy koll yom el-sa3a 8!',
            es: '¡Buenos días! ¡Entrego las cartas del barrio todos los días a las 8!',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'برافو عليكي! بتشتغلي بنشاط كل يوم.', translit: 'Bravo 3aleeki! Beteshtaghali be-nashat koll yom.', es: '¡Bravo! Trabajas con mucha energía cada día.' },
              user_f: { ar: 'برافو عليكي! بتشتغلي بنشاط كل يوم.', translit: 'Bravo 3aleeki! Beteshtaghali be-nashat koll yom.', es: '¡Bravo! Trabajas con mucha energía cada día.' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { bird_8am_route: true },
            nextNodeId: 'n2_happy',
          },
        ],
      },
      {
        id: 'n2_happy',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بتزقزق بفرحة]',
        text: {
          user_m: {
            ar: 'شكراً أوي! لو احتجت أي خبر في الحي اسألني!',
            translit: "Shokran awi! Law ehtagt ayy khabar fel-hayy es'alni!",
            es: '¡Muchas gracias! ¡Si necesitas cualquier noticia del barrio, pregúntame!',
          },
          user_f: {
            ar: 'شكراً أوي! لو احتجتي أي خبر في الحي اسأليني!',
            translit: "Shokran awi! Law ehtagti ayy khabar fel-hayy es'alini!",
            es: '¡Muchas gracias! ¡Si necesitas cualquier noticia del barrio, pregúntame!',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'deer_ch1',
    neighborId: 'deer',
    chapter: 1,
    titleAr: 'رحلة لإسكندرية',
    titleEs: 'Viaje a Alejandría',
    location: 'midan',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[ماسك شنطة السفر]',
        text: {
          user_m: {
            ar: 'هسافر إسكندرية بكرة بالقطر! تحب تسافر فين في مصر؟',
            translit: 'Hasafer Eskendereyya bokra bel-atr! Tehebb tesafer fein fi Masr?',
            es: '¡Viajaré a Alejandría mañana en tren! ¿A dónde te gustaría viajar en Egipto?',
          },
          user_f: {
            ar: 'هسافر إسكندرية بكرة بالقطر! تحبي تسافري فين في مصر؟',
            translit: 'Hasafer Eskendereyya bokra bel-atr! Tehebbi tesafri fein fi Masr?',
            es: '¡Viajaré a Alejandría mañana en tren! ¿A dónde te gustaría viajar en Egipto?',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'نفسي أروح الأقصر وأشوف المعابد!', translit: 'Nefsi arooh El-O2sor w-ashouf el-ma3abed!', es: '¡Me encantaría ir a Luxor y ver los templos!' },
              user_f: { ar: 'نفسي أروح الأقصر وأشوف المعابد!', translit: 'Nefsi arooh El-O2sor w-ashouf el-ma3abed!', es: '¡Me encantaría ir a Luxor y ver los templos!' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { deer_luxor_dream: true },
            nextNodeId: 'n2_luxor',
          },
        ],
      },
      {
        id: 'n2_luxor',
        speaker: 'npc',
        emotion: 'excited',
        actionTag: '[بيبتسم بحماس]',
        text: {
          user_m: {
            ar: 'الأقصر تحفة! المرة الجاية هنسافر سوا!',
            translit: 'El-O2sor tohfa! El-marra el-gayya hansafer sawa!',
            es: '¡Luxor es increíble! ¡La próxima vez viajaremos juntos!',
          },
          user_f: {
            ar: 'الأقصر تحفة! المرة الجاية هنسافر سوا!',
            translit: 'El-O2sor tohfa! El-marra el-gayya hansafer sawa!',
            es: '¡Luxor es increíble! ¡La próxima vez viajaremos juntos!',
          },
        },
        choices: [],
      },
    ],
  },
  {
    id: 'squirrel_ch1',
    neighborId: 'squirrel',
    chapter: 1,
    titleAr: 'يوميات الحارة القديمة',
    titleEs: 'Los diarios antiguos del barrio',
    location: 'library',
    requiredFriendship: 0,
    nodes: [
      {
        id: 'n1',
        speaker: 'npc',
        emotion: 'happy',
        actionTag: '[بتقلب في كتاب قديم]',
        text: {
          user_m: {
            ar: 'إمبارح لقيت يوميات قديمة بتحكي تاريخ الحي كله!',
            translit: 'Embareh la2eet yawmeyyat adeema betehki tareekh el-hayy kollo!',
            es: '¡Ayer encontré diarios antiguos que cuentan toda la historia del barrio!',
          },
          user_f: {
            ar: 'إمبارح لقيت يوميات قديمة بتحكي تاريخ الحي كله!',
            translit: 'Embareh la2eet yawmeyyat adeema betehki tareekh el-hayy kollo!',
            es: '¡Ayer encontré diarios antiguos que cuentan toda la historia del barrio!',
          },
        },
        choices: [
          {
            text: {
              user_m: { ar: 'بجد؟ احكيلي قصة منهم!', translit: 'Begad? Ehkili ossa menhom!', es: '¿En serio? ¡Cuéntame una historia de ellos!' },
              user_f: { ar: 'بجد؟ احكيلي قصة منهم!', translit: 'Begad? Ehkili ossa menhom!', es: '¿En serio? ¡Cuéntame una historia de ellos!' },
            },
            friendshipDelta: 20,
            xpDelta: 25,
            setMemory: { squirrel_shared_diary: true },
            nextNodeId: 'n2_story',
          },
        ],
      },
      {
        id: 'n2_story',
        speaker: 'npc',
        emotion: 'excited',
        actionTag: '[بتقرا بحماس]',
        text: {
          user_m: {
            ar: 'زمان، كل الجيران بنوا القهوة دي بإيديهم سوا!',
            translit: 'Zaman, koll el-giran banou el-ahwa di be-eideihom sawa!',
            es: '¡Hace tiempo, todos los vecinos construyeron esta cafetería juntos con sus manos!',
          },
          user_f: {
            ar: 'زمان، كل الجيران بنوا القهوة دي بإيديهم سوا!',
            translit: 'Zaman, koll el-giran banou el-ahwa di be-eideihom sawa!',
            es: '¡Hace tiempo, todos los vecinos construyeron esta cafetería juntos con sus manos!',
          },
        },
        choices: [],
      },
    ],
  },
];

export function getAvailableChapterForNeighbor(neighborId, completedChapters = [], friendshipLevel = 0) {
  return (
    STORIES.find(
      (s) =>
        s.neighborId === neighborId &&
        !completedChapters.includes(s.id) &&
        friendshipLevel >= (s.requiredFriendship || 0)
    ) ||
    STORIES.find((s) => s.neighborId === neighborId) ||
    null
  );
}
