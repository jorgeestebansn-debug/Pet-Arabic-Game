import React, { useEffect, useRef, useState } from 'react';
import PetAvatar from './PetAvatar';
import VoicePracticeBar from './VoicePracticeBar';
import { sendChatMessage } from '../services/chatService';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

// Palabras clave de la interfaz que el usuario puede tocar con 1 clic para que la mascota se las explique
const QUICK_ASK_WORDS = [
  'مهمات',
  'السوق',
  'زينة',
  'دولابي',
  'الشبع',
  'جنيه',
  'إزيك',
  'جعان',
  'طربوش',
  'كشري',
  'شباك',
  'بكام',
];

export default function FreeChatModal({
  gameState,
  initialQuestion = '',
  onRewardChatTurn,
  onClose,
  embedded = false,
}) {
  const isUserF = gameState.userGender === 'f';
  const isEn = gameState.settings?.studyLanguage === 'en';

  const initialGreeting = {
    id: 'welcome_msg',
    sender: 'pet',
    payload: {
      arabic: isUserF
        ? `أهلاً يا قمر! لو فيه أي كلمة في اللعبة مش فاهماها اسأليني هنا وأنا أشرحلك معناها!`
        : `أهلاً يا صاحبي! لو فيه أي كلمة في اللعبة مش فاهمها اسألني هنا وأنا أشرحلك معناها!`,
      explanation: isEn
        ? '💬 Ask me what any Arabic word means, or type any word/sentence in English or Spanish to translate it to Egyptian Arabic.'
        : '💬 Pregúntame qué significa cualquier palabra en árabe, o escribe cualquier palabra en español o inglés (ej. "¿cómo se dice agua?" / "how do you say coffee?") y te la traduzco al árabe.',
      emotion: 'happy',
    },
  };

  const [messages, setMessages] = useState([initialGreeting]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [petEmotion, setPetEmotion] = useState('happy');
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micHint, setMicHint] = useState('');

  const recognizerRef = useRef(null);
  const chatEndRef = useRef(null);
  const lastAutoQuestionRef = useRef('');

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    if (!initialQuestion) {
      audioService.playDialogue({
        arabic: initialGreeting.payload.arabic,
        rate: 1.0,
      });
    }
    return () => {
      recognizerRef.current?.stop?.();
      audioService.stopPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitQuestionText = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    sfx.click();
    const userMsg = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInputText('');
    setIsSending(true);

    const reply = await sendChatMessage({
      userMessage: trimmed,
      history: updatedHistory,
      gameState,
    });

    const petMsg = {
      id: `p_${Date.now()}`,
      sender: 'pet',
      payload: reply,
    };

    setMessages((prev) => [...prev, petMsg]);
    setPetEmotion(reply.emotion || 'idle');
    setIsSending(false);

    sfx.coin();
    onRewardChatTurn?.();
    audioService.playDialogue({ arabic: reply.arabic, rate: 1.0 });
  };

  // Si venimos de tocar "❓" sobre una frase específica, la preguntamos automáticamente
  useEffect(() => {
    if (initialQuestion && initialQuestion !== lastAutoQuestionRef.current) {
      lastAutoQuestionRef.current = initialQuestion;
      submitQuestionText(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const handleToggleSpeechToText = () => {
    setMicHint('');
    if (isListeningMic) {
      recognizerRef.current?.stop?.();
      setIsListeningMic(false);
      return;
    }

    if (!audioService.isSpeechRecognitionSupported()) {
      setMicHint('المتصفح مش بيدعم الميكروفون ده.');
      return;
    }

    const rec = audioService.createEgyptianSpeechRecognizer({
      onResult: (transcript) => setInputText(transcript),
      onEnd: () => setIsListeningMic(false),
      onError: () => {
        setIsListeningMic(false);
        setMicHint('مفيش صوت مسموع من المايك.');
      },
    });

    if (rec) {
      sfx.click();
      recognizerRef.current = rec;
      setIsListeningMic(true);
      rec.start();
    }
  };

  const handleSend = (e) => {
    e?.preventDefault();
    submitQuestionText(inputText);
  };

  const hasApiKey = Boolean(
    gameState.settings?.llmApiKey?.trim() ||
      import.meta.env?.VITE_GEMINI_API_KEY ||
      import.meta.env?.VITE_OPENAI_API_KEY
  );

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col overflow-hidden ${
        embedded ? '' : 'cozy-card'
      }`}
    >
      {/* Cabecera en árabe egipcio */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="bg-gradient-to-b from-[#cdeaff] to-[#a6d6fa] border border-[#c89f70] rounded-xl p-0.5 shrink-0">
            <PetAvatar
              petId={gameState.petId}
              equipped={gameState.equipped}
              animation={petEmotion}
              sizeClass="w-9 h-9"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-arabic font-extrabold text-sm text-[#3d2314] truncate" dir="rtl">
                اسأل {gameState.petName}
              </h2>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-[#fff3d1] border border-[#d48817] font-bold text-[#6e3e12]">
                {hasApiKey ? '🤖 ذكي' : '💬 جاهز'}
              </span>
            </div>
            <p className="font-arabic text-[10px] font-bold text-[#8a4f24]" dir="rtl">
              +٥ جنيه كل رسالة
            </p>
          </div>
        </div>

        {!embedded && (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose();
            }}
            className="cozy-btn px-2.5 py-1 text-xs rounded-xl shrink-0 font-arabic"
          >
            ✕ رجوع
          </button>
        )}
      </div>

      {/* Cinta de palabras clave de la interfaz para consultar con 1 toque */}
      <div className="px-2.5 py-1.5 bg-[#fdf3e1] border-b border-[#e5c9a4] space-y-1 shrink-0">
        <div className="flex items-center justify-between">
          <span className="font-arabic text-[11px] font-bold text-[#6e492e]" dir="rtl">
            دوس على أي كلمة عشان أشرحلك معناها:
          </span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5" dir="rtl">
          {QUICK_ASK_WORDS.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => submitQuestionText(word)}
              className="bg-[#fffaf0] hover:bg-[#ffe8a3] border border-[#cfa87b] rounded-full px-2.5 py-0.5 text-xs font-arabic font-bold text-[#4a2810] shrink-0 cursor-pointer"
            >
              ؟ {word}
            </button>
          ))}
        </div>
      </div>

      {/* Historial de mensajes */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2.5 bg-[#fff9ef]">
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[84%] bg-gradient-to-b from-[#ffe27a] to-[#ffc942] text-[#3d2314] border-2 border-[#d48817] rounded-2xl rounded-br-sm px-3 py-1.5 shadow-sm">
                  <p className="font-arabic text-sm font-extrabold" dir="auto">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          }

          const { payload } = msg;

          return (
            <div key={msg.id} className="flex justify-start">
              <div className="max-w-[92%] cozy-card-soft rounded-2xl rounded-bl-sm p-2.5 space-y-1.5">
                <p className="font-arabic text-base font-extrabold text-[#3d2314] leading-snug" dir="rtl">
                  {payload.arabic}
                </p>

                {payload.explanation && (
                  <p className="text-xs text-[#4a2810] bg-[#fff3cd] px-2.5 py-1.5 rounded-xl border border-[#f5d076] leading-snug font-semibold">
                    {payload.explanation}
                  </p>
                )}

                <VoicePracticeBar arabic={payload.arabic} compact />
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="text-xs font-arabic text-[#8a4f24] font-bold animate-pulse" dir="rtl">
            {gameState.petName} بيفكر...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Entrada inferior (acepta español o árabe para preguntar dudas) */}
      <form
        onSubmit={handleSend}
        className="p-2 bg-[#f5dfc0] border-t-2 border-[#dfc19a] space-y-1 shrink-0"
      >
        {micHint && (
          <p className="text-[10px] font-arabic text-[#991b1b] font-bold" dir="rtl">
            {micHint}
          </p>
        )}
        {isListeningMic && (
          <p className="text-[10px] font-arabic text-[#166534] font-bold animate-pulse" dir="rtl">
            🎤 بتسمع دلوقتي...
          </p>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleSpeechToText}
            className={`cozy-btn px-2.5 py-2 text-xs rounded-xl shrink-0 ${
              isListeningMic ? 'cozy-btn-coral animate-pulse' : 'cozy-btn-sky'
            }`}
            title="اتكلم بالمصري"
          >
            {isListeningMic ? '⏹️' : '🎤'}
          </button>

          <input
            type="text"
            dir="auto"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="اسألني أو ترجم: ¿Cómo se dice...? / How do you say...?"
            className="flex-1 min-w-0 bg-[#fffdf9] border-2 border-[#c89f70] focus:border-[#d48817] rounded-xl outline-none px-3 py-1.5 text-xs text-[#3d2314] font-semibold"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="cozy-btn cozy-btn-green px-3.5 py-2 text-xs rounded-xl shrink-0"
          >
            ▶
          </button>
        </div>
      </form>
    </div>
  );
}
