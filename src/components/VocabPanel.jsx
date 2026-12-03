import React, { useMemo, useState } from 'react';
import { VOCAB_CATEGORIES, VOCAB_ITEMS } from '../data/vocab';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';
import VoicePracticeBar from './VoicePracticeBar';

const PAGE_SIZE = 20;
const QUIZ_LENGTH = 5;

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function buildQuizRounds(learnedIds) {
    const learnedSet = new Set(learnedIds || []);
    const unlearned = VOCAB_ITEMS.filter((item) => !learnedSet.has(item.id));
    const pool = unlearned.length >= QUIZ_LENGTH ? unlearned : VOCAB_ITEMS;
    const targets = shuffle(pool).slice(0, QUIZ_LENGTH);

    return targets.map((target) => {
        const sameCat = VOCAB_ITEMS.filter(
            (item) => item.id !== target.id && item.cat === target.cat
        );
        const others = sameCat.length >= 3
            ? sameCat
            : VOCAB_ITEMS.filter((item) => item.id !== target.id);
        const distractors = shuffle(others).slice(0, 3);
        const options = shuffle([target, ...distractors]);
        return { target, options };
    });
}

function maskWordInExample(example, word) {
    if (!example) return '';
    if (!word) return example;
    const cleanWord = word.replace(/[؟!.،]/g, '').trim();
    if (!cleanWord) return example;
    if (example.includes(cleanWord)) {
        return example.replace(cleanWord, '____');
    }
    return example;
}

export function VocabPanel({ gameState, onLearnVocab, onAskAboutText }) {
    const [mode, setMode] = useState('study'); // 'study' | 'quiz'
    const [activeCat, setActiveCat] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'new' | 'learned'
    const [searchQuery, setSearchQuery] = useState('');
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

    // Quiz state
    const [quizRounds, setQuizRounds] = useState([]);
    const [quizIndex, setQuizIndex] = useState(0);
    const [selectedOptionId, setSelectedOptionId] = useState(null);
    const [quizScore, setQuizScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(false);

    const learnedSet = useMemo(
        () => new Set(gameState?.learnedVocab || []),
        [gameState?.learnedVocab]
    );

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return VOCAB_ITEMS.filter((item) => {
            if (activeCat !== 'all' && item.cat !== activeCat) return false;
            const isLearned = learnedSet.has(item.id);
            if (statusFilter === 'new' && isLearned) return false;
            if (statusFilter === 'learned' && !isLearned) return false;
            if (q) {
                const hay = `${item.ar} ${item.tr} ${item.example || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [activeCat, statusFilter, searchQuery, learnedSet]);

    const visibleItems = filteredItems.slice(0, visibleCount);
    const hasMore = visibleCount < filteredItems.length;

    const handleMarkLearned = (item) => {
        if (learnedSet.has(item.id)) return;
        sfx.correct();
        onLearnVocab?.([item.id], 5, 12);
    };

    const startQuiz = () => {
        sfx.click();
        const rounds = buildQuizRounds(gameState?.learnedVocab);
        setQuizRounds(rounds);
        setQuizIndex(0);
        setSelectedOptionId(null);
        setQuizScore(0);
        setQuizFinished(false);
        setMode('quiz');
        if (rounds[0]?.target?.ar) {
            audioService.playDialogue({ arabic: rounds[0].target.ar, rate: 0.9 });
        }
    };

    const handleQuizAnswer = (option) => {
        if (selectedOptionId !== null) return;
        const currentRound = quizRounds[quizIndex];
        if (!currentRound) return;

        setSelectedOptionId(option.id);
        const isCorrect = option.id === currentRound.target.id;

        if (isCorrect) {
            sfx.correct();
            setQuizScore((prev) => prev + 1);
            if (!learnedSet.has(currentRound.target.id)) {
                onLearnVocab?.([currentRound.target.id], 5, 12);
            }
        } else {
            sfx.wrong();
        }
    };

    const handleNextQuizRound = () => {
        sfx.click();
        const nextIdx = quizIndex + 1;
        if (nextIdx >= quizRounds.length) {
            setQuizFinished(true);
            sfx.levelUp();
            onLearnVocab?.([], 15, 25);
            return;
        }
        setQuizIndex(nextIdx);
        setSelectedOptionId(null);
        const nextWord = quizRounds[nextIdx]?.target?.ar;
        if (nextWord) {
            audioService.playDialogue({ arabic: nextWord, rate: 0.9 });
        }
    };

    const getCategoryLabel = (catId) => {
        const found = VOCAB_CATEGORIES.find((c) => c.id === catId);
        return found ? `${found.icon} ${found.labelAr}` : catId;
    };

    if (mode === 'quiz') {
        const currentRound = quizRounds[quizIndex];

        if (quizFinished) {
            return (
                <div className="space-y-4 text-center py-2" dir="rtl">
                    <div className="text-4xl">🏆</div>
                    <div>
                        <h3 className="text-base font-black text-[#4A3222] font-arabic">
                            عاش يا بطل! خلّصت تحدي الكلمات
                        </h3>
                        <p className="text-xs font-bold text-[#7B5A42] font-arabic mt-1">
                            جبت {quizScore} من {quizRounds.length} صح!
                        </p>
                    </div>

                    <div className="cozy-card-soft p-3 flex items-center justify-center gap-4">
                        <span className="text-xs font-black text-[#2F6B3B] font-arabic">
                            +٢٥ XP مكافأة التحدي ✨
                        </span>
                        <span className="text-xs font-black text-[#9C5C1E] font-arabic">
                            +١٥ جنيه 🪙
                        </span>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={startQuiz}
                            className="cozy-btn cozy-btn-yellow flex-1 py-2.5 text-xs font-black font-arabic"
                        >
                            🔄 تحدي جديد
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                sfx.click();
                                setMode('study');
                            }}
                            className="cozy-btn flex-1 py-2.5 text-xs font-black font-arabic"
                        >
                            📖 ارجع للكلمات
                        </button>
                    </div>
                </div>
            );
        }

        if (!currentRound) return null;
        const { target, options } = currentRound;
        const maskedExample = maskWordInExample(target.example, target.ar);

        return (
            <div className="space-y-3" dir="rtl">
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => {
                            sfx.click();
                            setMode('study');
                        }}
                        className="cozy-btn px-2.5 py-1 text-[11px] font-bold font-arabic"
                    >
                        ← رجوع
                    </button>
                    <span className="text-xs font-black text-[#4A3222] font-arabic">
                        سؤال {quizIndex + 1} / {quizRounds.length}
                    </span>
                    <span className="text-xs font-black text-[#2F6B3B] font-arabic">
                        النقط: {quizScore}
                    </span>
                </div>

                <div className="cozy-card-soft p-3.5 text-center space-y-2.5">
                    <p className="text-xs font-bold text-[#7B5A42] font-arabic">
                        اسمع الكلمة واختار الصح:
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            sfx.click();
                            audioService.playDialogue({ arabic: target.ar, rate: 0.9 });
                        }}
                        className="cozy-btn cozy-btn-yellow px-4 py-2 text-sm font-black font-arabic inline-flex items-center gap-1.5"
                    >
                        🔊 اسمع الكلمة
                    </button>

                    <div className="text-xs font-bold text-[#9C5C1E] font-mono" dir="ltr">
                        {target.tr}
                    </div>

                    {maskedExample && (
                        <div className="text-xs font-bold text-[#5E402D] font-arabic bg-[#FFF7E6] rounded-xl p-2 border border-[#E5C9A3]">
                            مثال: {maskedExample}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-2">
                    {options.map((opt) => {
                        const isPicked = selectedOptionId === opt.id;
                        const isTarget = opt.id === target.id;
                        let styleClass = 'cozy-btn text-[#4A3222]';
                        if (selectedOptionId !== null) {
                            if (isTarget) {
                                styleClass = 'cozy-btn cozy-btn-green text-white';
                            } else if (isPicked) {
                                styleClass = 'cozy-btn bg-[#E56B6F] border-[#9E2A2B] text-white';
                            }
                        }

                        return (
                            <button
                                key={opt.id}
                                type="button"
                                disabled={selectedOptionId !== null}
                                onClick={() => handleQuizAnswer(opt)}
                                className={`${styleClass} py-2.5 px-3 text-base font-black font-arabic flex items-center justify-between`}
                            >
                                <span>{opt.ar}</span>
                                <span className="text-[11px] font-mono opacity-80" dir="ltr">
                                    {opt.tr}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {selectedOptionId !== null && (
                    <div className="cozy-card-soft p-2.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-black font-arabic text-[#4A3222]">
                            {selectedOptionId === target.id
                                ? '✅ برافو! إجابة صح'
                                : `❌ الصح هو: ${target.ar}`}
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => onAskAboutText?.(target.ar)}
                                className="cozy-btn px-2.5 py-1 text-[11px] font-bold font-arabic"
                            >
                                ❓ معناها إيه؟
                            </button>
                            <button
                                type="button"
                                onClick={handleNextQuizRound}
                                className="cozy-btn cozy-btn-yellow px-3 py-1 text-xs font-black font-arabic"
                            >
                                {quizIndex + 1 >= quizRounds.length ? 'النتيجة ←' : 'اللي بعده ←'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-3" dir="rtl">
            {/* Header stats + Quiz button */}
            <div className="cozy-card-soft p-3 flex items-center justify-between gap-2">
                <div>
                    <div className="text-xs font-black text-[#4A3222] font-arabic">
                        📚 قاموس العامية المصرية
                    </div>
                    <div className="text-[11px] font-bold text-[#7B5A42] font-arabic mt-0.5">
                        اتعلمت {learnedSet.size} من {VOCAB_ITEMS.length} كلمة (+١٢ XP لكل كلمة)
                    </div>
                </div>
                <button
                    type="button"
                    onClick={startQuiz}
                    className="cozy-btn cozy-btn-yellow px-3 py-2 text-xs font-black font-arabic shrink-0"
                >
                    🎯 تحدي الكلمات
                </button>
            </div>

            {/* Search & status filter */}
            <div className="flex gap-1.5 items-center">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="🔍 دوّر على كلمة..."
                    className="flex-1 bg-[#FFF9ED] border-2 border-[#C8A176] rounded-xl px-3 py-1.5 text-xs font-bold text-[#4A3222] placeholder-[#A88563] focus:outline-none focus:border-[#7B4B28] font-arabic"
                />
                <div className="flex gap-1">
                    {[
                        { id: 'all', label: 'الكل' },
                        { id: 'new', label: 'جديد' },
                        { id: 'learned', label: 'اتعلمتها' },
                    ].map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => {
                                sfx.click();
                                setStatusFilter(f.id);
                                setVisibleCount(PAGE_SIZE);
                            }}
                            className={`px-2 py-1.5 rounded-xl text-[11px] font-black font-arabic border-2 transition ${
                                statusFilter === f.id
                                    ? 'bg-[#FFE082] border-[#8A5A2B] text-[#4A3222]'
                                    : 'bg-[#FFF5DE] border-[#D6B48A] text-[#7B5A42]'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Category pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
                {VOCAB_CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                            sfx.click();
                            setActiveCat(cat.id);
                            setVisibleCount(PAGE_SIZE);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-black font-arabic whitespace-nowrap border-2 transition ${
                            activeCat === cat.id
                                ? 'bg-[#7B4B28] border-[#4A3222] text-[#FFF9ED]'
                                : 'bg-[#FFF5DE] border-[#D6B48A] text-[#5E402D]'
                        }`}
                    >
                        {cat.icon} {cat.labelAr}
                    </button>
                ))}
            </div>

            {/* Word list */}
            {visibleItems.length === 0 ? (
                <div className="cozy-card-soft p-6 text-center text-xs font-bold text-[#7B5A42] font-arabic">
                    مفيش كلمات مطابقة للبحث ده.
                </div>
            ) : (
                <div className="space-y-2.5">
                    {visibleItems.map((item) => {
                        const isLearned = learnedSet.has(item.id);
                        return (
                            <div
                                key={item.id}
                                className={`cozy-card-soft p-3 space-y-2 border-2 ${
                                    isLearned ? 'border-[#8BC34A]' : 'border-[#D6B48A]'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="space-y-0.5">
                                        <div className="text-lg font-black text-[#4A3222] font-arabic leading-snug">
                                            {item.ar}
                                        </div>
                                        <div className="text-[11px] font-bold text-[#9C5C1E] font-mono" dir="ltr">
                                            {item.tr}
                                        </div>
                                    </div>
                                    <span className="cozy-pill px-2 py-0.5 text-[10px] font-bold text-[#5E402D] font-arabic shrink-0">
                                        {getCategoryLabel(item.cat)}
                                    </span>
                                </div>

                                {item.example && (
                                    <div className="bg-[#FFF8EA] border border-[#E6CCA8] rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-[#5E402D] font-arabic">
                                            مثال: {item.example}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                sfx.click();
                                                audioService.playDialogue({ arabic: item.example, rate: 0.9 });
                                            }}
                                            className="text-xs px-1.5 py-0.5 rounded-lg bg-[#FFE8B3] border border-[#C89D54] shrink-0"
                                            title="اسمع المثال"
                                        >
                                            🔊
                                        </button>
                                    </div>
                                )}

                                <VoicePracticeBar arabic={item.ar} compact />

                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            sfx.click();
                                            onAskAboutText?.(item.ar);
                                        }}
                                        className="cozy-btn px-2.5 py-1.5 text-[11px] font-bold font-arabic"
                                    >
                                        ❓ معناها إيه؟
                                    </button>

                                    {isLearned ? (
                                        <span className="px-2.5 py-1 rounded-xl bg-[#E8F5E9] border border-[#81C784] text-[11px] font-black text-[#2E7D32] font-arabic">
                                            ✓ متعلمة
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleMarkLearned(item)}
                                            className="cozy-btn cozy-btn-green px-3 py-1.5 text-[11px] font-black font-arabic"
                                        >
                                            ✓ اتعلمتها (+١٢ XP)
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {hasMore && (
                        <button
                            type="button"
                            onClick={() => {
                                sfx.click();
                                setVisibleCount((prev) => prev + PAGE_SIZE);
                            }}
                            className="cozy-btn w-full py-2 text-xs font-black font-arabic"
                        >
                            عرض كلمات أكتر ({filteredItems.length - visibleCount} باقي)
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
