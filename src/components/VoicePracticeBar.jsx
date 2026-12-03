import React, { useState } from 'react';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

export default function VoicePracticeBar({ arabic, audioFile, compact = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [micError, setMicError] = useState('');
  const [playingRate, setPlayingRate] = useState(null);

  const handlePlay = async (rate) => {
    setPlayingRate(rate);
    await audioService.playDialogue({ arabic, audioFile, rate, manual: true });
    setPlayingRate(null);
  };

  const handleToggleRecord = async () => {
    setMicError('');
    if (!isRecording) {
      try {
        sfx.click();
        await audioService.startRecording();
        setIsRecording(true);
      } catch {
        setMicError('مفيش إذن للمايك');
      }
    } else {
      sfx.correct();
      const url = await audioService.stopRecording();
      setIsRecording(false);
      if (url) {
        setRecordedUrl(url);
        audioService.playRecording(url).catch(() => {});
      }
    }
  };

  const handlePlayMyVoice = () => {
    if (!recordedUrl) return;
    audioService.playRecording(recordedUrl).catch(() => {});
  };

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? '' : 'mt-1.5'}`} dir="rtl">
      <button
        type="button"
        onClick={() => handlePlay(1.0)}
        className={`cozy-btn cozy-btn-yellow rounded-full px-2.5 py-0.5 text-[11px] font-arabic flex items-center gap-1 ${
          playingRate === 1.0 ? 'brightness-105' : ''
        }`}
      >
        <span>🔊</span>
        <span>اسمع</span>
      </button>

      <button
        type="button"
        onClick={() => handlePlay(0.75)}
        className={`cozy-btn cozy-btn-sky rounded-full px-2.5 py-0.5 text-[11px] font-arabic flex items-center gap-1 ${
          playingRate === 0.75 ? 'brightness-105' : ''
        }`}
      >
        <span>🐢</span>
        <span>بالراحة</span>
      </button>

      <button
        type="button"
        onClick={handleToggleRecord}
        className={`cozy-btn rounded-full px-2.5 py-0.5 text-[11px] font-arabic flex items-center gap-1 ${
          isRecording ? 'cozy-btn-coral animate-pulse' : ''
        }`}
      >
        <span>{isRecording ? '⏹️' : '🎙️'}</span>
        <span>{isRecording ? 'وقف' : 'صوتي'}</span>
      </button>

      {recordedUrl && !isRecording && (
        <button
          type="button"
          onClick={handlePlayMyVoice}
          className="cozy-btn cozy-btn-green rounded-full px-2.5 py-0.5 text-[11px] font-arabic"
        >
          ▶️ اسمعني
        </button>
      )}

      {micError && <span className="text-[10px] font-arabic text-rose-700 font-bold">{micError}</span>}
    </div>
  );
}
