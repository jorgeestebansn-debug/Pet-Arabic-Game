/**
 * Estructura de Niveles (1 al 5) y Guiones Conversacionales Guiados
 * Estrictamente en Árabe Egipcio Coloquial (العامية المصرية) con variantes de género:
 *   pet_m_user_m | pet_m_user_f | pet_f_user_m | pet_f_user_f
 *
 * Contenido completo jugable para Nivel 1 (3 misiones) y Nivel 2 (2 misiones),
 * más los Niveles 3, 4 y 5 estructurados con misión jugable inicial y plantillas listas para expandir.
 */

// Helper para crear líneas invariantes o semi-variantes sin repetir código innecesario
function makeVariants({ mm, mf, fm, ff }) {
  return {
    pet_m_user_m: mm,
    pet_m_user_f: mf || mm,
    pet_f_user_m: fm || mm,
    pet_f_user_f: ff || mf || fm || mm,
  };
}

export const LEVELS = [
  // =========================================================================
  // NIVEL 1 — PRIMEROS PASOS (COMPLETO)
  // =========================================================================
  {
    level: 1,
    titleEs: 'Primeros pasos',
    titleAr: 'أول خطوة',
    translit: 'Awwel khotwa',
    unlockLevel: 1,
    topicsAr: 'التحيات (أهلاً، إزيك)، الجوع والنوم، أيوة ولأ، لو سمحت وشكراً.',
    missions: [
      {
        id: 'lvl1_m1_welcome',
        titleEs: '¡Bienvenido a casa!',
        titleAr: 'أهلاً بيك في البيت',
        rewardCoins: 35,
        rewardXp: 55,
        steps: [
          {
            petLine: {
              id: 'lvl1_greet_01',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'أهلاً! إزيك؟ أنا مبسوط أوي إني معاك!',
                  translit: "Ahlan! Ezayyak? Ana mabsout awi enni ma'ak!",
                  spanish: '¡Hola! ¿Cómo estás? ¡Estoy muy feliz de estar contigo!',
                  audioFile: '/audio/lvl1_greet_01_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'أهلاً! إزيك؟ أنا مبسوط أوي إني معاكي!',
                  translit: "Ahlan! Ezayyek? Ana mabsout awi enni ma'aki!",
                  spanish: '¡Hola! ¿Cómo estás? ¡Estoy muy feliz de estar contigo!',
                  audioFile: '/audio/lvl1_greet_01_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'أهلاً! إزيك؟ أنا مبسوطة أوي إني معاك!',
                  translit: "Ahlan! Ezayyak? Ana mabsouta awi enni ma'ak!",
                  spanish: '¡Hola! ¿Cómo estás? ¡Estoy muy feliz de estar contigo!',
                  audioFile: '/audio/lvl1_greet_01_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'أهلاً! إزيك؟ أنا مبسوطة أوي إني معاكي!',
                  translit: "Ahlan! Ezayyek? Ana mabsouta awi enni ma'aki!",
                  spanish: '¡Hola! ¿Cómo estás? ¡Estoy muy feliz de estar contigo!',
                  audioFile: '/audio/lvl1_greet_01_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'رد على السلام وقوله إنك كويس:',
              hintAr: 'في مصر بنرد على "إزيك؟" بـ "الحمد لله، أنا كويس / كويسة".',
              options: [
                {
                  id: 'opt_a',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'الحمد لله، أنا كويس! وأنا كمان مبسوط!',
                      translit: 'El-hamdulellah, ana kwayyes! Wana kaman mabsout!',
                      spanish: '¡Gracias a Dios, estoy bien! ¡Y yo también estoy feliz!',
                    },
                    mf: {
                      arabic: 'الحمد لله، أنا كويسة! وأنا كمان مبسوطة!',
                      translit: 'El-hamdulellah, ana kwayyesa! Wana kaman mabsouta!',
                      spanish: '¡Gracias a Dios, estoy bien! ¡Y yo también estoy feliz!',
                    },
                  }),
                },
                {
                  id: 'opt_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'مع السلامة، أشوفك بكرة!',
                      translit: "Ma'a el-salama, ashoufak bokra!",
                      spanish: '¡Adiós, te veo mañana!',
                    },
                    fm: {
                      arabic: 'مع السلامة، أشوفك بكرة!',
                      translit: "Ma'a el-salama, ashoufek bokra!",
                      spanish: '¡Adiós, te veo mañana!',
                    },
                  }),
                },
                {
                  id: 'opt_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'بكام الطربوش ده لو سمحت؟',
                      translit: 'Bekam el-tarboush da law samaht?',
                      spanish: '¿Cuánto cuesta este tarboush, por favor?',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl1_greet_02',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'يا سلام! الأوضة دي حلوة أوي ودافية، عاجباني خالص!',
                  translit: 'Ya salam! El-oda di helwa awi we dafya, 3agbani khales!',
                  spanish: '¡Qué maravilla! Este cuarto es muy lindo y cálido, ¡me encanta!',
                  audioFile: '/audio/lvl1_greet_02_mm.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رتّب الكلمات عشان ترحب بيه في بيته:',
              hintAr: 'ابدأ بـ "أهلاً"، وبعدين "بيك / بيكي"، وفي الآخر "في بيتك!".',
              variants: {
                pet_m_user_m: {
                  blocks: [
                    { arabic: 'أهلاً', translit: 'Ahlan' },
                    { arabic: 'بيك', translit: 'bik' },
                    { arabic: 'في', translit: 'fi' },
                    { arabic: 'بيتك!', translit: 'beitak!' },
                  ],
                  spanish: '¡Bienvenido a tu casa!',
                },
                pet_m_user_f: {
                  blocks: [
                    { arabic: 'أهلاً', translit: 'Ahlan' },
                    { arabic: 'بيك', translit: 'bik' },
                    { arabic: 'في', translit: 'fi' },
                    { arabic: 'بيتك!', translit: 'beitak!' },
                  ],
                  spanish: '¡Bienvenido a tu casa!',
                },
                pet_f_user_m: {
                  blocks: [
                    { arabic: 'أهلاً', translit: 'Ahlan' },
                    { arabic: 'بيكي', translit: 'biki' },
                    { arabic: 'في', translit: 'fi' },
                    { arabic: 'بيتك!', translit: 'beitek!' },
                  ],
                  spanish: '¡Bienvenida a tu casa!',
                },
                pet_f_user_f: {
                  blocks: [
                    { arabic: 'أهلاً', translit: 'Ahlan' },
                    { arabic: 'بيكي', translit: 'biki' },
                    { arabic: 'في', translit: 'fi' },
                    { arabic: 'بيتك!', translit: 'beitek!' },
                  ],
                  spanish: '¡Bienvenida a tu casa!',
                },
              },
            },
          },
          {
            petLine: {
              id: 'lvl1_greet_03',
              speaker: 'pet',
              emotion: 'idle',
              variants: {
                pet_m_user_m: {
                  arabic: 'شكراً أوي يا صاحبي! قولي، إنت جاهز نتعلم مصري سوا؟',
                  translit: 'Shokran awi ya sahbi! Olli, enta gahez net3allem Masri sawa?',
                  spanish: '¡Muchas gracias, amigo! Dime, ¿estás listo para aprender egipcio juntos?',
                  audioFile: '/audio/lvl1_greet_03_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'شكراً أوي يا صاحبتي! قوليلي، إنتي جاهزة نتعلم مصري سوا؟',
                  translit: 'Shokran awi ya sahbeti! Olili, enti gahza net3allem Masri sawa?',
                  spanish: '¡Muchas gracias, amiga! Dime, ¿estás lista para aprender egipcio juntos?',
                  audioFile: '/audio/lvl1_greet_03_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'شكراً أوي يا صاحبي! قولي، إنت جاهز نتعلم مصري سوا؟',
                  translit: 'Shokran awi ya sahbi! Olli, enta gahez net3allem Masri sawa?',
                  spanish: '¡Muchas gracias, amigo! Dime, ¿estás listo para aprender egipcio juntos?',
                  audioFile: '/audio/lvl1_greet_03_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'شكراً أوي يا قمر! قوليلي، إنتي جاهزة نتعلم مصري سوا؟',
                  translit: 'Shokran awi ya amar! Olili, enti gahza net3allem Masri sawa?',
                  spanish: '¡Muchas gracias, linda! Dime, ¿estás lista para aprender egipcio juntas?',
                  audioFile: '/audio/lvl1_greet_03_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'قول "أيوة طبعاً! أنا جاهز / جاهزة":',
              hintAr: 'بالمصري بنقول "أيوة" و"جاهز / جاهزة".',
              options: [
                {
                  id: 'opt_1',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'لأ، أنا نعسان أوي دلوقتي.',
                      translit: "La', ana na'san awi delwa'ti.",
                      spanish: 'No, tengo mucho sueño ahora mismo.',
                    },
                    mf: {
                      arabic: 'لأ، أنا نعسانة أوي دلوقتي.',
                      translit: "La', ana na'sana awi delwa'ti.",
                      spanish: 'No, tengo mucho sueño ahora mismo.',
                    },
                  }),
                },
                {
                  id: 'opt_2',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أيوة طبعاً! أنا جاهز، يلا بينا!',
                      translit: "Aywa tab'an! Ana gahez, yalla bina!",
                      spanish: '¡Sí, por supuesto! ¡Estoy listo, vamos!',
                    },
                    mf: {
                      arabic: 'أيوة طبعاً! أنا جاهزة، يلا بينا!',
                      translit: "Aywa tab'an! Ana gahza, yalla bina!",
                      spanish: '¡Sí, por supuesto! ¡Estoy lista, vamos!',
                    },
                  }),
                },
                {
                  id: 'opt_3',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أنا مش عارف فين السوق.',
                      translit: 'Ana mish 3aref fein el-souq.',
                      spanish: 'No sé dónde está el mercado.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl1_greet_04',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'شاطر أوي! شكراً ليك يا أحلى صاحب في الدنيا!',
                  translit: 'Shater awi! Shokran lik ya ahla saheb fel-donya!',
                  spanish: '¡Muy bien hecho! ¡Gracias a ti, el mejor amigo del mundo!',
                  audioFile: '/audio/lvl1_greet_04_mm.mp3',
                },
                mf: {
                  arabic: 'شاطرة أوي! شكراً ليكي يا أحلى صاحبة في الدنيا!',
                  translit: 'Shatra awi! Shokran liki ya ahla sahba fel-donya!',
                  spanish: '¡Muy bien hecho! ¡Gracias a ti, la mejor amiga del mundo!',
                  audioFile: '/audio/lvl1_greet_04_mf.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رد بأدب وقوله "العفو! يلا نلعب سوا!":',
              hintAr: '"العفو!" في الأول، وبعدها "يلا نلعب سوا!".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'العفو!', translit: 'El-3afw!' },
                    { arabic: 'يلا', translit: 'Yalla' },
                    { arabic: 'نلعب', translit: 'nel3ab' },
                    { arabic: 'سوا!', translit: 'sawa!' },
                  ],
                  spanish: '¡De nada! ¡Vamos a jugar juntos!',
                },
              }),
            },
          },
        ],
      },

      // ----------------- MISIÓN 1.2: HAMBRE Y SUEÑO -----------------
      {
        id: 'lvl1_m2_needs',
        titleEs: '¿Hambre o sueño?',
        titleAr: 'جعان ولا نعسان؟',
        rewardCoins: 40,
        rewardXp: 60,
        steps: [
          {
            petLine: {
              id: 'lvl1_needs_01',
              speaker: 'pet',
              emotion: 'sad',
              variants: {
                pet_m_user_m: {
                  arabic: 'بطني بتصوصو... أنا جعان شوية يا صاحبي!',
                  translit: "Batni betsawso... ana ga'an shwayya ya sahbi!",
                  spanish: 'Me ruge la pancita... ¡Tengo un poco de hambre, amigo!',
                  audioFile: '/audio/lvl1_needs_01_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'بطني بتصوصو... أنا جعان شوية يا صاحبتي!',
                  translit: "Batni betsawso... ana ga'an shwayya ya sahbeti!",
                  spanish: 'Me ruge la pancita... ¡Tengo un poco de hambre, amiga!',
                  audioFile: '/audio/lvl1_needs_01_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'بطني بتصوصو... أنا جعانة شوية يا صاحبي!',
                  translit: "Batni betsawso... ana ga'ana shwayya ya sahbi!",
                  spanish: 'Me ruge la pancita... ¡Tengo un poco de hambre, amigo!',
                  audioFile: '/audio/lvl1_needs_01_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'بطني بتصوصو... أنا جعانة شوية يا قمر!',
                  translit: "Batni betsawso... ana ga'ana shwayya ya amar!",
                  spanish: 'Me ruge la pancita... ¡Tengo un poco de hambre, linda!',
                  audioFile: '/audio/lvl1_needs_01_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'اسأله لو عايز ياكل دلوقتي:',
              hintAr: 'اختار الجملة اللي فيها "عايز تاكل / عايزة تاكلي دلوقتي؟".',
              options: [
                {
                  id: 'n1_a',
                  correct: true,
                  variants: {
                    pet_m_user_m: {
                      arabic: 'يا حبيبي! إنت عايز تاكل دلوقتي؟',
                      translit: "Ya habibi! Enta 3ayez takol delwa'ti?",
                      spanish: '¡Ay querido! ¿Quieres comer ahora mismo?',
                    },
                    pet_m_user_f: {
                      arabic: 'يا حبيبي! إنت عايز تاكل دلوقتي؟',
                      translit: "Ya habibi! Enta 3ayez takol delwa'ti?",
                      spanish: '¡Ay querido! ¿Quieres comer ahora mismo?',
                    },
                    pet_f_user_m: {
                      arabic: 'يا حبيبتي! إنتي عايزة تاكلي دلوقتي؟',
                      translit: "Ya habibti! Enti 3ayza takli delwa'ti?",
                      spanish: '¡Ay querida! ¿Quieres comer ahora mismo?',
                    },
                    pet_f_user_f: {
                      arabic: 'يا حبيبتي! إنتي عايزة تاكلي دلوقتي؟',
                      translit: "Ya habibti! Enti 3ayza takli delwa'ti?",
                      spanish: '¡Ay querida! ¿Quieres comer ahora mismo?',
                    },
                  },
                },
                {
                  id: 'n1_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'لأ، الدنيا حر أوي النهاردة.',
                      translit: "La', el-donya harr awi el-naharda.",
                      spanish: 'No, hace muchísimo calor hoy.',
                    },
                  }),
                },
                {
                  id: 'n1_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'تصبح على خير!',
                      translit: 'Tesbah 3ala kheir!',
                      spanish: '¡Buenas noches!',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl1_needs_02',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'أيوة، لو سمحت! عيش بلدي وطعمية سخنة!',
                  translit: "Aywa, law samaht! 3eish baladi we ta'meya sokhna!",
                  spanish: '¡Sí, por favor! ¡Pan baladi y ta’meya calentita!',
                  audioFile: '/audio/lvl1_needs_02_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'أيوة، لو سمحتي! عيش بلدي وطعمية سخنة!',
                  translit: "Aywa, law samahti! 3eish baladi we ta'meya sokhna!",
                  spanish: '¡Sí, por favor! ¡Pan baladi y ta’meya calentita!',
                  audioFile: '/audio/lvl1_needs_02_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'أيوة، لو سمحت! عيش بلدي وطعمية سخنة!',
                  translit: "Aywa, law samaht! 3eish baladi we ta'meya sokhna!",
                  spanish: '¡Sí, por favor! ¡Pan baladi y ta’meya calentita!',
                  audioFile: '/audio/lvl1_needs_02_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'أيوة، لو سمحتي! عيش بلدي وطعمية سخنة!',
                  translit: "Aywa, law samahti! 3eish baladi we ta'meya sokhna!",
                  spanish: '¡Sí, por favor! ¡Pan baladi y ta’meya calentita!',
                  audioFile: '/audio/lvl1_needs_02_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رتّب جملة "اتفضل / اتفضلي، بالهنا والشفا!":',
              hintAr: 'ابدأ بـ "اتفضل / اتفضلي" وبعدين "بالهنا والشفا!".',
              variants: {
                pet_m_user_m: {
                  blocks: [
                    { arabic: 'اتفضل،', translit: 'Etfaddal,' },
                    { arabic: 'بالهنا', translit: 'bel-hana' },
                    { arabic: 'والشفا!', translit: 'wel-shefa!' },
                  ],
                  spanish: '¡Toma, buen provecho!',
                },
                pet_m_user_f: {
                  blocks: [
                    { arabic: 'اتفضل،', translit: 'Etfaddal,' },
                    { arabic: 'بالهنا', translit: 'bel-hana' },
                    { arabic: 'والشفا!', translit: 'wel-shefa!' },
                  ],
                  spanish: '¡Toma, buen provecho!',
                },
                pet_f_user_m: {
                  blocks: [
                    { arabic: 'اتفضلي،', translit: 'Etfaddali,' },
                    { arabic: 'بالهنا', translit: 'bel-hana' },
                    { arabic: 'والشفا!', translit: 'wel-shefa!' },
                  ],
                  spanish: '¡Toma, buen provecho!',
                },
                pet_f_user_f: {
                  blocks: [
                    { arabic: 'اتفضلي،', translit: 'Etfaddali,' },
                    { arabic: 'بالهنا', translit: 'bel-hana' },
                    { arabic: 'والشفا!', translit: 'wel-shefa!' },
                  ],
                  spanish: '¡Toma, buen provecho!',
                },
              },
            },
          },
          {
            petLine: {
              id: 'lvl1_needs_03',
              speaker: 'pet',
              emotion: 'eating',
              variants: makeVariants({
                mm: {
                  arabic: 'مممم! الله يهنيك! شبعت خالص، بس بقيت نعسان شوية.',
                  translit: "Mmmm! Allah yehannik! Shebe3t khales, bas ba2eit na'san shwayya.",
                  spanish: '¡Mmmm! ¡Qué rico! Quedé súper lleno, pero me dio un poquito de sueño.',
                  audioFile: '/audio/lvl1_needs_03_mm.mp3',
                },
                mf: {
                  arabic: 'مممم! الله يهنيكي! شبعت خالص، بس بقيت نعسان شوية.',
                  translit: "Mmmm! Allah yehanniki! Shebe3t khales, bas ba2eit na'san shwayya.",
                  spanish: '¡Mmmm! ¡Qué rico! Quedé súper lleno, pero me dio un poquito de sueño.',
                  audioFile: '/audio/lvl1_needs_03_mf.mp3',
                },
                fm: {
                  arabic: 'مممم! الله يهنيك! شبعت خالص، بس بقيت نعسانة شوية.',
                  translit: "Mmmm! Allah yehannik! Shebe3t khales, bas ba2eit na'sana shwayya.",
                  spanish: '¡Mmmm! ¡Qué rico! Quedé súper llena, pero me dio un poquito de sueño.',
                  audioFile: '/audio/lvl1_needs_03_fm.mp3',
                },
                ff: {
                  arabic: 'مممم! الله يهنيكي! شبعت خالص، بس بقيت نعسانة شوية.',
                  translit: "Mmmm! Allah yehanniki! Shebe3t khales, bas ba2eit na'sana shwayya.",
                  spanish: '¡Mmmm! ¡Qué rico! Quedé súper llena, pero me dio un poquito de sueño.',
                  audioFile: '/audio/lvl1_needs_03_ff.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'اقترح عليه يرتاح شوية ويشرب شاي بالنعناع:',
              hintAr: 'دور على "ارتاح شوية... شاي بالنعناع!".',
              options: [
                {
                  id: 'n3_a',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أنا زعلان أوي النهاردة.',
                      translit: "Ana za'lan awi el-naharda.",
                      spanish: 'Estoy muy triste hoy.',
                    },
                  }),
                },
                {
                  id: 'n3_b',
                  correct: true,
                  variants: {
                    pet_m_user_m: {
                      arabic: 'خلاص ارتاح شوية، وأنا هعملك شاي بالنعناع!',
                      translit: "Khalas ertah shwayya, wana ha3mellak shay bel-na3na3!",
                      spanish: '¡Bueno, descansa un ratito y te preparo té con menta!',
                    },
                    pet_m_user_f: {
                      arabic: 'خلاص ارتاح شوية، وأنا هعملك شاي بالنعناع!',
                      translit: "Khalas ertah shwayya, wana ha3mellak shay bel-na3na3!",
                      spanish: '¡Bueno, descansa un ratito y te preparo té con menta!',
                    },
                    pet_f_user_m: {
                      arabic: 'خلاص ارتاحي شوية، وأنا هعملك شاي بالنعناع!',
                      translit: "Khalas ertahi shwayya, wana ha3mellek shay bel-na3na3!",
                      spanish: '¡Bueno, descansa un ratito y te preparo té con menta!',
                    },
                    pet_f_user_f: {
                      arabic: 'خلاص ارتاحي شوية، وأنا هعملك شاي بالنعناع!',
                      translit: "Khalas ertahi shwayya, wana ha3mellek shay bel-na3na3!",
                      spanish: '¡Bueno, descansa un ratito y te preparo té con menta!',
                    },
                  },
                },
                {
                  id: 'n3_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'إزيك يا عم؟ الحساب كام؟',
                      translit: 'Ezayyak ya 3amm? El-hesab kam?',
                      spanish: '¿Cómo estás, señor? ¿Cuánto es la cuenta?',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl1_needs_04',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'يا سلام ع الشاي! تسلم إيدك، كدة فوقت وبقيت مية مية!',
                  translit: 'Ya salam 3al-shay! Teslam idak, keda fo2t we ba2eit meyya meyya!',
                  spanish: '¡Qué maravilla de té! ¡Gracias, ya desperté y estoy al cien!',
                  audioFile: '/audio/lvl1_needs_04_mm.mp3',
                },
                mf: {
                  arabic: 'يا سلام ع الشاي! تسلم إيديكي، كدة فوقت وبقيت مية مية!',
                  translit: 'Ya salam 3al-shay! Teslam idiki, keda fo2t we ba2eit meyya meyya!',
                  spanish: '¡Qué maravilla de té! ¡Gracias, ya desperté y estoy al cien!',
                  audioFile: '/audio/lvl1_needs_04_mf.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'اختم بجملة مصرية مشهورة "كله تمام، الحمد لله!":',
              hintAr: 'ابدأ بـ "كله" وبعدين "تمام،" وفي الآخر "الحمد لله!".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'كله', translit: 'Kollo' },
                    { arabic: 'تمام،', translit: 'tamam,' },
                    { arabic: 'الحمد', translit: 'el-hamdu' },
                    { arabic: 'لله!', translit: 'lellah!' },
                  ],
                  spanish: '¡Todo perfecto, gracias a Dios!',
                },
              }),
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // NIVEL 2 — GUSTOS, ROPA Y COMIDA (COMPLETO)
  // =========================================================================
  {
    level: 2,
    titleEs: 'Gustos, ropa y comida',
    titleAr: 'الأكل والهدوم',
    translit: 'El-akl wel-hodoum',
    unlockLevel: 2,
    topicsAr: 'الألوان، الهدوم، الأكل المصري، عايز/عايزة، بحب/مابحبش، وبكام ده؟',
    missions: [
      {
        id: 'lvl2_m1_food_tastes',
        titleEs: 'Antojo de Koshari y Mango',
        titleAr: 'بحب الكشري وعصير المانجة',
        rewardCoins: 45,
        rewardXp: 70,
        steps: [
          {
            petLine: {
              id: 'lvl2_food_01',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'قولي يا صاحبي، إنت بتحب الأكل المصري؟ أنا بموت في الكشري!',
                  translit: 'Olli ya sahbi, enta betheb el-akl el-Masri? Ana bamout fel-koshari!',
                  spanish: 'Dime amigo, ¿te gusta la comida egipcia? ¡Yo muero por el koshari!',
                  audioFile: '/audio/lvl2_food_01_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'قوليلي يا صاحبتي، إنتي بتحبي الأكل المصري؟ أنا بموت في الكشري!',
                  translit: 'Olili ya sahbeti, enti bethebbi el-akl el-Masri? Ana bamout fel-koshari!',
                  spanish: 'Dime amiga, ¿te gusta la comida egipcia? ¡Yo muero por el koshari!',
                  audioFile: '/audio/lvl2_food_01_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'قولي يا صاحبي، إنت بتحب الأكل المصري؟ أنا بحب الكشري أوي!',
                  translit: 'Olli ya sahbi, enta betheb el-akl el-Masri? Ana baheb el-koshari awi!',
                  spanish: 'Dime amigo, ¿te gusta la comida egipcia? ¡Me encanta el koshari!',
                  audioFile: '/audio/lvl2_food_01_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'قوليلي يا قمر، إنتي بتحبي الأكل المصري؟ أنا بحب الكشري أوي!',
                  translit: 'Olili ya amar, enti bethebbi el-akl el-Masri? Ana baheb el-koshari awi!',
                  spanish: 'Dime linda, ¿te gusta la comida egipcia? ¡Me encanta el koshari!',
                  audioFile: '/audio/lvl2_food_01_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'قوله إنك بتحب الكشري والطعمية:',
              hintAr: 'اختار الجملة اللي فيها "أنا بحب الكشري وبحب الطعمية".',
              options: [
                {
                  id: 'f1_a',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أيوة، أنا بحب الكشري وبحب الطعمية السخنة كمان!',
                      translit: "Aywa, ana baheb el-koshari we baheb el-ta'meya el-sokhna kaman!",
                      spanish: '¡Sí, me gusta el koshari y también me gusta la ta’meya caliente!',
                    },
                  }),
                },
                {
                  id: 'f1_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'لأ، أنا لابس طربوش أحمر.',
                      translit: "La', ana labes tarboush ahmar.",
                      spanish: 'No, llevo puesto un tarboush rojo.',
                    },
                  }),
                },
                {
                  id: 'f1_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'الساعة كام دلوقتي لو سمحت؟',
                      translit: "El-sa3a kam delwa'ti law samaht?",
                      spanish: '¿Qué hora es ahora, por favor?',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl2_food_02',
              speaker: 'pet',
              emotion: 'idle',
              variants: makeVariants({
                mm: {
                  arabic: 'طب والشطة؟ أنا مابحبش الشطة الكتير أوي... وإنت؟',
                  translit: 'Tab wel-shatta? Ana ma-bahebbesh el-shatta el-ketir awi... wenta?',
                  spanish: '¿Y el picante (shatta)? A mí no me gusta mucho picante... ¿y a ti?',
                  audioFile: '/audio/lvl2_food_02_mm.mp3',
                },
                mf: {
                  arabic: 'طب والشطة؟ أنا مابحبش الشطة الكتير أوي... وإنتي؟',
                  translit: 'Tab wel-shatta? Ana ma-bahebbesh el-shatta el-ketir awi... wenti?',
                  spanish: '¿Y el picante (shatta)? A mí no me gusta mucho picante... ¿y a ti?',
                  audioFile: '/audio/lvl2_food_02_mf.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رتّب جملة "أنا كمان مابحبش الشطة!":',
              hintAr: '"أنا" + "كمان" + "مابحبش" + "الشطة!".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'أنا', translit: 'Ana' },
                    { arabic: 'كمان', translit: 'kaman' },
                    { arabic: 'مابحبش', translit: 'ma-bahebbesh' },
                    { arabic: 'الشطة!', translit: 'el-shatta!' },
                  ],
                  spanish: '¡A mí tampoco me gusta el picante!',
                },
              }),
            },
          },
          {
            petLine: {
              id: 'lvl2_food_03',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'أحسن حاجة بعد الأكل عصير مانجة ساقع! تحب نشرب عصير؟',
                  translit: 'Ahsan haga ba3d el-akl 3asir manga sa2e3! Teheb neshrab 3asir?',
                  spanish: '¡Lo mejor después de comer es un jugo de mango frío! ¿Te gustaría tomar jugo?',
                  audioFile: '/audio/lvl2_food_03_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'أحسن حاجة بعد الأكل عصير مانجة ساقع! تحبي نشرب عصير؟',
                  translit: 'Ahsan haga ba3d el-akl 3asir manga sa2e3! Tehebbi neshrab 3asir?',
                  spanish: '¡Lo mejor después de comer es un jugo de mango frío! ¿Te gustaría tomar jugo?',
                  audioFile: '/audio/lvl2_food_03_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'أحسن حاجة بعد الأكل عصير مانجة ساقع! تحب نشرب عصير؟',
                  translit: 'Ahsan haga ba3d el-akl 3asir manga sa2e3! Teheb neshrab 3asir?',
                  spanish: '¡Lo mejor después de comer es un jugo de mango frío! ¿Te gustaría tomar jugo?',
                  audioFile: '/audio/lvl2_food_03_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'أحسن حاجة بعد الأكل عصير مانجة ساقع! تحبي نشرب عصير؟',
                  translit: 'Ahsan haga ba3d el-akl 3asir manga sa2e3! Tehebbi neshrab 3asir?',
                  spanish: '¡Lo mejor después de comer es un jugo de mango frío! ¿Te gustaría tomar jugo?',
                  audioFile: '/audio/lvl2_food_03_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'قوله إنك عايز عصير مانجة كبير:',
              hintAr: 'اختار "يا ريت! أنا عايز / عايزة عصير مانجة كبير!".',
              options: [
                {
                  id: 'f3_a',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'معلش، المحل قافل إمبارح.',
                      translit: "Ma3lesh, el-mahall 2afel embareh.",
                      spanish: 'Disculpa, la tienda cerró ayer.',
                    },
                  }),
                },
                {
                  id: 'f3_b',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'يا ريت! أنا عايز عصير مانجة كبير!',
                      translit: 'Ya reit! Ana 3ayez 3asir manga kebir!',
                      spanish: '¡Ojalá! ¡Quiero un jugo de mango grande!',
                    },
                    mf: {
                      arabic: 'يا ريت! أنا عايزة عصير مانجة كبير!',
                      translit: 'Ya reit! Ana 3ayza 3asir manga kebir!',
                      spanish: '¡Ojalá! ¡Quiero un jugo de mango grande!',
                    },
                  }),
                },
                {
                  id: 'f3_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'النضارة دي لونها أسود.',
                      translit: 'El-naddara di lonha eswed.',
                      spanish: 'Estos lentes son de color negro.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl2_food_04',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'العصير بـ ٢٠ جنيه بس! طعمه تحفة وساقع أوي!',
                  translit: 'El-3asir be-20 geneh bas! Ta3mo tohfa we sa2e3 awi!',
                  spanish: '¡El jugo cuesta solo 20 libras! ¡Sabe increíble y está súper frío!',
                  audioFile: '/audio/lvl2_food_04_mm.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رتّب جملة "السعر حلو أوي، يلا نشتري!":',
              hintAr: 'ابدأ بـ "السعر" وبعدين "حلو أوي،" وفي الآخر "يلا نشتري!".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'السعر', translit: 'El-se3r' },
                    { arabic: 'حلو أوي،', translit: 'helw awi,' },
                    { arabic: 'يلا', translit: 'yalla' },
                    { arabic: 'نشتري!', translit: 'neshteri!' },
                  ],
                  spanish: '¡El precio está muy bueno, vamos a comprar!',
                },
              }),
            },
          },
        ],
      },

      // ----------------- MISIÓN 2.2: ROPA, COLORES Y PRECIOS -----------------
      {
        id: 'lvl2_m2_clothes_colors',
        titleEs: 'Colores y ropa en el Souq',
        titleAr: 'بكام التيشيرت ده؟',
        rewardCoins: 50,
        rewardXp: 75,
        steps: [
          {
            petLine: {
              id: 'lvl2_shop_01',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'بص يا صاحبي! أنا عايز أشتري هدوم جديدة من السوق. تحب اللون الأحمر ولا الأزرق؟',
                  translit: 'Boss ya sahbi! Ana 3ayez ashteri hodoum gedida men el-souq. Teheb el-lon el-ahmar walla el-azra2?',
                  spanish: '¡Mira amigo! Quiero comprar ropa nueva en el mercado. ¿Prefieres el color rojo o el azul?',
                  audioFile: '/audio/lvl2_shop_01_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'بصي يا صاحبتي! أنا عايز أشتري هدوم جديدة. تحبي اللون الأحمر ولا الأزرق؟',
                  translit: 'Bossi ya sahbeti! Ana 3ayez ashteri hodoum gedida. Tehebbi el-lon el-ahmar walla el-azra2?',
                  spanish: '¡Mira amiga! Quiero comprar ropa nueva. ¿Prefieres el color rojo o el azul?',
                  audioFile: '/audio/lvl2_shop_01_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'بص يا صاحبي! أنا عايزة أشتري هدوم جديدة. تحب اللون الأحمر ولا الأزرق؟',
                  translit: 'Boss ya sahbi! Ana 3ayza ashteri hodoum gedida. Teheb el-lon el-ahmar walla el-azra2?',
                  spanish: '¡Mira amigo! Quiero comprar ropa nueva. ¿Prefieres el color rojo o el azul?',
                  audioFile: '/audio/lvl2_shop_01_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'بصي يا قمر! أنا عايزة أشتري هدوم جديدة. تحبي اللون الأحمر ولا الأزرق؟',
                  translit: 'Bossi ya amar! Ana 3ayza ashteri hodoum gedida. Tehebbi el-lon el-ahmar walla el-azra2?',
                  spanish: '¡Mira linda! Quiero comprar ropa nueva. ¿Prefieres el color rojo o el azul?',
                  audioFile: '/audio/lvl2_shop_01_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'قوله إن التيشيرت الأزرق شكله حلو أوي:',
              hintAr: 'اختار الجملة اللي فيها "التيشيرت الأزرق شكله حلو أوي".',
              options: [
                {
                  id: 's1_a',
                  correct: true,
                  variants: {
                    pet_m_user_m: {
                      arabic: 'التيشيرت الأزرق شكله حلو أوي عليك!',
                      translit: 'El-t-shirt el-azra2 shaklo helw awi 3aleik!',
                      spanish: '¡La camiseta azul se te ve súper linda!',
                    },
                    pet_m_user_f: {
                      arabic: 'التيشيرت الأزرق شكله حلو أوي عليك!',
                      translit: 'El-t-shirt el-azra2 shaklo helw awi 3aleik!',
                      spanish: '¡La camiseta azul se te ve súper linda!',
                    },
                    pet_f_user_m: {
                      arabic: 'التيشيرت الأزرق شكله حلو أوي عليكي!',
                      translit: 'El-t-shirt el-azra2 shaklo helw awi 3aleiki!',
                      spanish: '¡La camiseta azul se te ve súper linda!',
                    },
                    pet_f_user_f: {
                      arabic: 'التيشيرت الأزرق شكله حلو أوي عليكي!',
                      translit: 'El-t-shirt el-azra2 shaklo helw awi 3aleiki!',
                      spanish: '¡La camiseta azul se te ve súper linda!',
                    },
                  },
                },
                {
                  id: 's1_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'الفول بالزيت والليمون سخن أوي.',
                      translit: 'El-ful bel-zeit wel-lamoun sokhn awi.',
                      spanish: 'El ful con aceite y limón está muy caliente.',
                    },
                  }),
                },
                {
                  id: 's1_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أنا ساكن جنب المترو.',
                      translit: 'Ana saken ganb el-metro.',
                      spanish: 'Vivo al lado del metro.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl2_shop_02',
              speaker: 'pet',
              emotion: 'idle',
              variants: makeVariants({
                mm: {
                  arabic: 'صح! وكمان فيه طربوش أحمر ونضارة شمس! نسأل البياع عن السعر إزاي؟',
                  translit: 'Sah! We kaman fih tarboush ahmar we naddaret shams! Nes2al el-bayya3 3an el-se3r ezzay?',
                  spanish: '¡Cierto! ¡Y también hay un tarboush rojo y lentes de sol! ¿Cómo le preguntamos el precio al vendedor?',
                  audioFile: '/audio/lvl2_shop_02_mm.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'اسأل "لو سمحت، بكام الطربوش ده؟":',
              hintAr: 'ابدأ بـ "لو سمحت،" وبعدين "بكام" + "الطربوش" + "ده؟".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'لو سمحت،', translit: 'Law samaht,' },
                    { arabic: 'بكام', translit: 'bekam' },
                    { arabic: 'الطربوش', translit: 'el-tarboush' },
                    { arabic: 'ده؟', translit: 'da?' },
                  ],
                  spanish: 'Disculpa, ¿cuánto cuesta este tarboush?',
                },
              }),
            },
          },
          {
            petLine: {
              id: 'lvl2_shop_03',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'البياع قال بـ ٤٥ جنيه! سعره معقول أوي، إيه رأيك نجيبه؟',
                  translit: 'El-bayya3 2al be-45 geneh! Se3ro ma32oul awi, eh ra2yak negibo?',
                  spanish: '¡El vendedor dijo 45 libras! Su precio es muy razonable, ¿qué opinas si lo compramos?',
                  audioFile: '/audio/lvl2_shop_03_mm.mp3',
                },
                mf: {
                  arabic: 'البياع قال بـ ٤٥ جنيه! سعره معقول أوي، إيه رأيك نجيبه؟',
                  translit: 'El-bayya3 2al be-45 geneh! Se3ro ma32oul awi, eh ra2yek negibo?',
                  spanish: '¡El vendedor dijo 45 libras! Su precio es muy razonable, ¿qué opinas si lo compramos?',
                  audioFile: '/audio/lvl2_shop_03_mf.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'وافق بحماس وقول "حلو أوي وعاجبني! يلا نشتريه دلوقتي!":',
              hintAr: 'اختار الجملة اللي فيها "حلو أوي وعاجبني!".',
              options: [
                {
                  id: 's3_a',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'لأ، مابحبش اللون الأخضر خالص.',
                      translit: "La', ma-bahebbesh el-lon el-akhdar khales.",
                      spanish: 'No, no me gusta el color verde para nada.',
                    },
                  }),
                },
                {
                  id: 's3_b',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'حلو أوي وعاجبني! يلا نشتريه دلوقتي!',
                      translit: "Helw awi we 3agebni! Yalla neshterih delwa'ti!",
                      spanish: '¡Es muy bonito y me encanta! ¡Comprémoslo ahora!',
                    },
                  }),
                },
                {
                  id: 's3_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أنا رايح أنام، تصبح على خير.',
                      translit: 'Ana rayeh anam, tesbah 3ala kheir.',
                      spanish: 'Me voy a dormir, buenas noches.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl2_shop_04',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'الله! أنا كدة شيك خالص يا معلم! شكراً ليك!',
                  translit: 'Allah! Ana keda shik khales ya m3allem! Shokran lik!',
                  spanish: '¡Guau! ¡Así me veo súper elegante, jefe! ¡Gracias!',
                  audioFile: '/audio/lvl2_shop_04_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'الله! أنا كدة شيك خالص! ذوقك يجنن!',
                  translit: 'Allah! Ana keda shik khales! Zo2ek yegannen!',
                  spanish: '¡Guau! ¡Así me veo súper elegante! ¡Tu gusto es increíble!',
                  audioFile: '/audio/lvl2_shop_04_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'الله! أنا كدة شيك وأمورة خالص! شكراً ليك!',
                  translit: 'Allah! Ana keda shik we ammoura khales! Shokran lik!',
                  spanish: '¡Guau! ¡Así me veo súper elegante y linda! ¡Gracias!',
                  audioFile: '/audio/lvl2_shop_04_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'الله! أنا كدة شيك وأمورة خالص يا حبيبتي!',
                  translit: 'Allah! Ana keda shik we ammoura khales ya habibti!',
                  spanish: '¡Guau! ¡Así me veo súper elegante y linda, querida!',
                  audioFile: '/audio/lvl2_shop_04_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'باركله على الهدوم الجديدة:',
              hintAr: '"مبروك" + "عليك / عليكي" + "الهدوم" + "الجديدة!".',
              variants: {
                pet_m_user_m: {
                  blocks: [
                    { arabic: 'مبروك', translit: 'Mabrouk' },
                    { arabic: 'عليك', translit: '3aleik' },
                    { arabic: 'الهدوم', translit: 'el-hodoum' },
                    { arabic: 'الجديدة!', translit: 'el-gedida!' },
                  ],
                  spanish: '¡Felicidades por la ropa nueva!',
                },
                pet_m_user_f: {
                  blocks: [
                    { arabic: 'مبروك', translit: 'Mabrouk' },
                    { arabic: 'عليك', translit: '3aleik' },
                    { arabic: 'الهدوم', translit: 'el-hodoum' },
                    { arabic: 'الجديدة!', translit: 'el-gedida!' },
                  ],
                  spanish: '¡Felicidades por la ropa nueva!',
                },
                pet_f_user_m: {
                  blocks: [
                    { arabic: 'مبروك', translit: 'Mabrouk' },
                    { arabic: 'عليكي', translit: '3aleiki' },
                    { arabic: 'الهدوم', translit: 'el-hodoum' },
                    { arabic: 'الجديدة!', translit: 'el-gedida!' },
                  ],
                  spanish: '¡Felicidades por la ropa nueva!',
                },
                pet_f_user_f: {
                  blocks: [
                    { arabic: 'مبروك', translit: 'Mabrouk' },
                    { arabic: 'عليكي', translit: '3aleiki' },
                    { arabic: 'الهدوم', translit: 'el-hodoum' },
                    { arabic: 'الجديدة!', translit: 'el-gedida!' },
                  ],
                  spanish: '¡Felicidades por la ropa nueva!',
                },
              },
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // NIVEL 3 — RUTINA DIARIA Y PRESENTE (ESTRUCTURADO + MISIÓN JUGABLE)
  // =========================================================================
  {
    level: 3,
    titleEs: 'Rutina diaria y presente',
    titleAr: 'يومنا في القاهرة',
    translit: 'Yomna fel-Qahera',
    unlockLevel: 3,
    topicsAr: 'المضارع بـ (بـ)، اسم الفاعل (رايح/رايحة، عارف/عارفة)، والوقت (دلوقتي، النهاردة، بكرة).',
    expansionReady: true,
    missions: [
      {
        id: 'lvl3_m1_routine',
        titleEs: '¿Adónde vas hoy?',
        titleAr: 'رايح فين النهاردة؟',
        rewardCoins: 60,
        rewardXp: 90,
        steps: [
          {
            petLine: {
              id: 'lvl3_rt_01',
              speaker: 'pet',
              emotion: 'idle',
              variants: {
                pet_m_user_m: {
                  arabic: 'صباح الفل! كل يوم الصبح بشرب شاي وبتمشى شوية. إنت بتعمل إيه النهاردة؟',
                  translit: 'Sabah el-fol! Koll yom el-sobh bashrab shay we batmasha shwayya. Enta bet3mel eh el-naharda?',
                  spanish: '¡Buenos días! Cada mañana tomo té y camino un poco. ¿Qué haces hoy?',
                  audioFile: '/audio/lvl3_rt_01_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'صباح الفل! كل يوم الصبح بشرب شاي وبتمشى شوية. إنتي بتعملي إيه النهاردة؟',
                  translit: 'Sabah el-fol! Koll yom el-sobh bashrab shay we batmasha shwayya. Enti bet3meli eh el-naharda?',
                  spanish: '¡Buenos días! Cada mañana tomo té y camino un poco. ¿Qué haces hoy?',
                  audioFile: '/audio/lvl3_rt_01_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'صباح الفل! كل يوم الصبح بشرب شاي وبتمشى شوية. إنت بتعمل إيه النهاردة؟',
                  translit: 'Sabah el-fol! Koll yom el-sobh bashrab shay we batmasha shwayya. Enta bet3mel eh el-naharda?',
                  spanish: '¡Buenos días! Cada mañana tomo té y camino un poco. ¿Qué haces hoy?',
                  audioFile: '/audio/lvl3_rt_01_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'صباح الفل! كل يوم الصبح بشرب شاي وبتمشى شوية. إنتي بتعملي إيه النهاردة؟',
                  translit: 'Sabah el-fol! Koll yom el-sobh bashrab shay we batmasha shwayya. Enti bet3meli eh el-naharda?',
                  spanish: '¡Buenos días! Cada mañana tomo té y camino un poco. ¿Qué haces hoy?',
                  audioFile: '/audio/lvl3_rt_01_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'استخدم "رايح / رايحة" عشان تقول رايح وسط البلد:',
              hintAr: 'اختار "أنا رايح / رايحة وسط البلد دلوقتي".',
              options: [
                {
                  id: 'r1_a',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أنا رايح وسط البلد دلوقتي، وبذاكر عربي كل يوم!',
                      translit: "Ana rayeh West el-Balad delwa'ti, we bazaker 3arabi koll yom!",
                      spanish: '¡Voy al centro (Downtown) ahora mismo, y estudio árabe todos los días!',
                    },
                    mf: {
                      arabic: 'أنا رايحة وسط البلد دلوقتي، وبذاكر عربي كل يوم!',
                      translit: "Ana rayha West el-Balad delwa'ti, we bazaker 3arabi koll yom!",
                      spanish: '¡Voy al centro (Downtown) ahora mismo, y estudio árabe todos los días!',
                    },
                  }),
                },
                {
                  id: 'r1_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'الكشري بـ ٢٨ جنيه.',
                      translit: 'El-koshari be-28 geneh.',
                      spanish: 'El koshari cuesta 28 libras.',
                    },
                  }),
                },
                {
                  id: 'r1_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'لأ، أنا ماكلتش إمبارح.',
                      translit: "La', ana ma-kaltesh embareh.",
                      spanish: 'No, no comí ayer.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl3_rt_02',
              speaker: 'pet',
              emotion: 'happy',
              variants: {
                pet_m_user_m: {
                  arabic: 'حلو أوي! أنا عارف كافيه جميل هناك جنب النيل، تيجي نروح بكرة؟',
                  translit: 'Helw awi! Ana 3aref café gamil henak ganb el-Nil, tigi nerouh bokra?',
                  spanish: '¡Qué genial! Conozco un café bonito allá junto al Nilo, ¿vamos mañana?',
                  audioFile: '/audio/lvl3_rt_02_mm.mp3',
                },
                pet_m_user_f: {
                  arabic: 'حلو أوي! أنا عارف كافيه جميل هناك جنب النيل، تيجي نروح بكرة؟',
                  translit: 'Helw awi! Ana 3aref café gamil henak ganb el-Nil, tigi nerouh bokra?',
                  spanish: '¡Qué genial! Conozco un café bonito allá junto al Nilo, ¿vamos mañana?',
                  audioFile: '/audio/lvl3_rt_02_mf.mp3',
                },
                pet_f_user_m: {
                  arabic: 'حلو أوي! أنا عارفة كافيه جميل هناك جنب النيل، تيجي نروح بكرة؟',
                  translit: 'Helw awi! Ana 3arfa café gamil henak ganb el-Nil, tigi nerouh bokra?',
                  spanish: '¡Qué genial! Conozco un café bonito allá junto al Nilo, ¿vamos mañana?',
                  audioFile: '/audio/lvl3_rt_02_fm.mp3',
                },
                pet_f_user_f: {
                  arabic: 'حلو أوي! أنا عارفة كافيه جميل هناك جنب النيل، تيجي نروح بكرة؟',
                  translit: 'Helw awi! Ana 3arfa café gamil henak ganb el-Nil, tigi nerouh bokra?',
                  spanish: '¡Qué genial! Conozco un café bonito allá junto al Nilo, ¿vamos mañana?',
                  audioFile: '/audio/lvl3_rt_02_ff.mp3',
                },
              },
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رتّب جملة "طبعاً، بكرة نروح سوا ع النيل!":',
              hintAr: '"طبعاً،" + "بكرة" + "نروح سوا" + "ع النيل!".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'طبعاً،', translit: "Tab'an," },
                    { arabic: 'بكرة', translit: 'bokra' },
                    { arabic: 'نروح سوا', translit: 'nerouh sawa' },
                    { arabic: 'ع النيل!', translit: '3al-Nil!' },
                  ],
                  spanish: '¡Claro, mañana vamos juntos al Nilo!',
                },
              }),
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // NIVEL 4 — CHARLA COTIDIANA Y PASADO (ESTRUCTURADO + MISIÓN JUGABLE)
  // =========================================================================
  {
    level: 4,
    titleEs: 'Charla cotidiana y pasado',
    titleAr: 'إمبارح حصل إيه؟',
    translit: 'Embareh hasal eh?',
    unlockLevel: 4,
    topicsAr: 'الماضي مع (إمبارح)، النفي (مش، ما...ش)، وكلمات مصرية يومية (يا سلام، خلاص، مش مشكلة).',
    expansionReady: true,
    missions: [
      {
        id: 'lvl4_m1_yesterday',
        titleEs: '¿Qué pasó ayer?',
        titleAr: 'عملت إيه إمبارح؟',
        rewardCoins: 75,
        rewardXp: 110,
        steps: [
          {
            petLine: {
              id: 'lvl4_pst_01',
              speaker: 'pet',
              emotion: 'idle',
              variants: makeVariants({
                mm: {
                  arabic: 'إمبارح الجو كان جميل، بس أنا ماخرجتش م البيت. وإنت عملت إيه إمبارح؟',
                  translit: 'Embareh el-gaw kan gamil, bas ana ma-kharagtesh mel-beit. Wenta 3amalt eh embareh?',
                  spanish: 'Ayer el clima estuvo lindo, pero yo no salí de casa. ¿Y tú qué hiciste ayer?',
                  audioFile: '/audio/lvl4_pst_01_mm.mp3',
                },
                mf: {
                  arabic: 'إمبارح الجو كان جميل، بس أنا ماخرجتش م البيت. وإنتي عملتي إيه إمبارح؟',
                  translit: 'Embareh el-gaw kan gamil, bas ana ma-kharagtesh mel-beit. Wenti 3amalti eh embareh?',
                  spanish: 'Ayer el clima estuvo lindo, pero yo no salí de casa. ¿Y tú qué hiciste ayer?',
                  audioFile: '/audio/lvl4_pst_01_mf.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'احكي عملت إيه إمبارح بالمصري:',
              hintAr: 'اختار الجملة اللي فيها "مش مشكلة! أنا روحت القهوة إمبارح".',
              options: [
                {
                  id: 'p1_a',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'مش مشكلة! أنا روحت القهوة إمبارح وقعدت مع صحابي، والنهاردة نخرج سوا!',
                      translit: 'Mish moshkela! Ana roht el-ahwa embareh we 2a3adt ma3 sohabi, wel-naharda nekhrog sawa!',
                      spanish: '¡No hay problema! Yo fui al café ayer con mis amigos, ¡y hoy salimos juntos!',
                    },
                  }),
                },
                {
                  id: 'p1_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'بكرة هشرب عصير مانجة.',
                      translit: 'Bokra hashrab 3asir manga.',
                      spanish: 'Mañana tomaré jugo de mango.',
                    },
                  }),
                },
                {
                  id: 'p1_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'الطربوش لونه أحمر.',
                      translit: 'El-tarboush lono ahmar.',
                      spanish: 'El tarboush es rojo.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl4_pst_02',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'يا سلام! خلاص اتفقنا، يلا بينا نلبس وننزل!',
                  translit: 'Ya salam! Khalas ettafa2na, yalla bina nelbes we nenzel!',
                  spanish: '¡Qué maravilla! ¡Listo, trato hecho, vistámonos y bajemos!',
                  audioFile: '/audio/lvl4_pst_02_mm.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'رتّب جملة "خلاص، مش مشكلة، يلا بينا!":',
              hintAr: '"خلاص،" + "مش" + "مشكلة،" + "يلا بينا!".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'خلاص،', translit: 'Khalas,' },
                    { arabic: 'مش', translit: 'mish' },
                    { arabic: 'مشكلة،', translit: 'moshkela,' },
                    { arabic: 'يلا بينا!', translit: 'yalla bina!' },
                  ],
                  spanish: '¡Listo, no hay problema, vamos!',
                },
              }),
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // NIVEL 5 — MINI JUEGOS DE ROL (ESTRUCTURADO + MISIÓN JUGABLE)
  // =========================================================================
  {
    level: 5,
    titleEs: 'Mini juegos de rol',
    titleAr: 'خروجة في القاهرة',
    translit: 'Khorouga fel-Qahera',
    unlockLevel: 5,
    topicsAr: 'تمثيل خروجات حقيقية: التاكسي، الفصال في خان الخليلي، والطلب في القهوة.',
    expansionReady: true,
    missions: [
      {
        id: 'lvl5_m1_cairo_outing',
        titleEs: 'Taxi, Souq y Ahwa',
        titleAr: 'تاكسي وخان الخليلي والقهوة',
        rewardCoins: 95,
        rewardXp: 130,
        steps: [
          {
            petLine: {
              id: 'lvl5_rp_01',
              speaker: 'pet',
              emotion: 'happy',
              variants: makeVariants({
                mm: {
                  arabic: 'إحنا في التاكسي دلوقتي ووصلنا خان الخليلي! قول للسواق يقف هنا إزاي؟',
                  translit: "Ehna fel-taxi delwa'ti we weselna Khan el-Khalili! Oul lel-sawwa2 ye2af hena ezzay?",
                  spanish: '¡Estamos en el taxi y ya llegamos a Khan el-Khalili! ¿Cómo le dices al chofer que pare aquí?',
                  audioFile: '/audio/lvl5_rp_01_mm.mp3',
                },
                mf: {
                  arabic: 'إحنا في التاكسي دلوقتي ووصلنا خان الخليلي! قولي للسواق يقف هنا إزاي؟',
                  translit: "Ehna fel-taxi delwa'ti we weselna Khan el-Khalili! Ouli lel-sawwa2 ye2af hena ezzay?",
                  spanish: '¡Estamos en el taxi y ya llegamos a Khan el-Khalili! ¿Cómo le dices al chofer que pare aquí?',
                  audioFile: '/audio/lvl5_rp_01_mf.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'choice',
              promptAr: 'قول لسواق التاكسي يقف على جنب هنا:',
              hintAr: 'اختار "على جنب هنا يا أسطى لو سمحت!".',
              options: [
                {
                  id: 'rp_a',
                  correct: true,
                  variants: makeVariants({
                    mm: {
                      arabic: 'على جنب هنا يا أسطى لو سمحت!',
                      translit: '3ala ganb hena ya osta law samaht!',
                      spanish: '¡Aquí a un lado, maestro, por favor!',
                    },
                  }),
                },
                {
                  id: 'rp_b',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'واحد كشري زيادة بصل لو سمحت.',
                      translit: 'Wahed koshari zeyada basal law samaht.',
                      spanish: 'Un koshari con extra cebolla, por favor.',
                    },
                  }),
                },
                {
                  id: 'rp_c',
                  correct: false,
                  variants: makeVariants({
                    mm: {
                      arabic: 'أنا نعسان ورايح أنام.',
                      translit: "Ana na'san we rayeh anam.",
                      spanish: 'Tengo sueño y me voy a dormir.',
                    },
                  }),
                },
              ],
            },
          },
          {
            petLine: {
              id: 'lvl5_rp_02',
              speaker: 'pet',
              emotion: 'idle',
              variants: makeVariants({
                mm: {
                  arabic: 'في السوق البياع بيقول التاج بـ ٢٠٠ جنيه! نفاصل معاه بالمصري إزاي؟',
                  translit: 'Fel-souq el-bayya3 bey2oul el-tag be-200 geneh! Nefasel ma3ah bel-Masri ezzay?',
                  spanish: '¡En el bazar el vendedor pide 200 libras por la corona! ¿Cómo regateamos con él en egipcio?',
                  audioFile: '/audio/lvl5_rp_02_mm.mp3',
                },
              }),
            },
            userChallenge: {
              type: 'builder',
              promptAr: 'فاصل مع البياع بالمصري "غالي أوي! آخره كام يا حاج؟":',
              hintAr: '"غالي أوي!" + "آخره" + "كام" + "يا حاج؟".',
              variants: makeVariants({
                mm: {
                  blocks: [
                    { arabic: 'غالي أوي!', translit: 'Ghali awi!' },
                    { arabic: 'آخره', translit: 'Akhro' },
                    { arabic: 'كام', translit: 'kam' },
                    { arabic: 'يا حاج؟', translit: 'ya hagg?' },
                  ],
                  spanish: '¡Está muy caro! ¿Cuál es su último precio, señor?',
                },
              }),
            },
          },
        ],
      },
    ],
  },
];
