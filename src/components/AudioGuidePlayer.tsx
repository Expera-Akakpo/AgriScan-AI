import { useState, useRef, useEffect } from "react";
import { Play, Square, Volume2, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Remedy } from "../types";

interface AudioGuidePlayerProps {
  remedy: Remedy;
  language: 'fr' | 'bm' | 'en';
}

export default function AudioGuidePlayer({ remedy, language }: AudioGuidePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);
  const audioUrlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Clean up audio url allocations
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [remedy, language]);

  // Generates complete speech script depending on the user selection language
  const getSpeechText = () => {
    if (language === "bm") {
      // Bambara speech script
      const diseaseName = remedy.disease_name_bm;
      const remedyName = remedy.remedy_name_bm;
      const ingredients = remedy.ingredients_bm.join(". ");
      const prep = remedy.preparation_steps_bm.join(". ");
      const app = remedy.application_steps_bm.join(". ");
      return `AgriScan IA dèmè fura. Bana: ${diseaseName}. Fura tɔgɔ: ${remedyName}. A kofe, sogo bulu fula fen nugu: ${ingredients}. A lanyini cogo: ${prep}. A dèmè kɛ cogo: ${app}. Alabarakadji.`;
    } else if (language === "en") {
      // English speech script
      const diseaseName = remedy.disease_name;
      const remedyName = remedy.remedy_name;
      const ingredients = remedy.ingredients.join(". ");
      const prep = remedy.preparation_steps.join(". ");
      const app = remedy.application_steps.join(". ");
      return `AgriScan IA Guidance. Disease diagnosed: ${diseaseName}. Recommended Remedy: ${remedyName}. Required ingredients: ${ingredients}. Preparation steps: ${prep}. Application routine: ${app}. Treatment duration is ${remedy.duration_days}.`;
    } else {
      // French speech script (fr / default)
      const diseaseName = remedy.disease_name_fr;
      const remedyName = remedy.remedy_name_fr;
      const ingredients = remedy.ingredients_fr.join(". ");
      const prep = remedy.preparation_steps_fr.join(". ");
      const app = remedy.application_steps_fr.join(". ");
      return `AgriScan IA Conseiller de Culture. Maladie détectée: ${diseaseName}. Remède recommandé: ${remedyName}. Ingrédients requis: ${ingredients}. Préparation du remède: ${prep}. Étapes d'utilisation: ${app}. Durée du traitement conseillée: ${remedy.duration_days_fr}.`;
    }
  };

  const startVoiceTTS = async () => {
    setIsLoading(true);
    setErrorMessage("");
    setUsingFallback(false);

    const speakScript = getSpeechText();

    try {
      console.log(`Starting TTS request for language: ${language}`);
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: speakScript, language }),
      });

      if (!response.ok) {
        throw new Error("HuggingFace TTS service unavailable or loading");
      }

      const audioBlob = await response.blob();
      if (audioBlob.size < 1000) {
        throw new Error("Sparsely generated audio byte size");
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      
      audioRef.current.src = audioUrl;
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
      };

      audioRef.current.onerror = () => {
        runSpeechSynthesisFallback(speakScript);
      };

      await audioRef.current.play();
      setIsPlaying(true);
      setIsLoading(false);
    } catch (err: any) {
      console.warn("Hugging Face TTS failed, starting browser SpeechSynthesis fallback:", err);
      runSpeechSynthesisFallback(speakScript);
    }
  };

  const runSpeechSynthesisFallback = (text: string) => {
    setUsingFallback(true);
    if (!window.speechSynthesis) {
      setErrorMessage("La synthèse vocale n'est pas supportée sur ce téléphone.");
      setIsLoading(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      
      // Use standard Utterance
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Select appropriate SpeechSynthesis voice
      if (language === "en") {
        utterance.lang = "en-US";
      } else {
        utterance.lang = "fr-FR"; // Bambara will fallback to French reading as requested
      }

      utterance.onend = () => {
        setIsPlaying(false);
      };
      
      utterance.onerror = (e) => {
        console.error("SpeechSynthesis error:", e);
        setErrorMessage("Erreur lors de la lecture audio locale.");
        setIsPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
      setIsLoading(false);
    } catch (error) {
      setErrorMessage("Échec de l'audio vocal du navigateur.");
      setIsLoading(false);
    }
  };

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const getLanguageLabel = () => {
    switch (language) {
      case "bm": return "Son en Bambara (Dônkili)";
      case "en": return "Audio in English (Speak)";
      default: return "Audio en Français (Assistant)";
    }
  };

  return (
    <div className="p-5 bg-[#FFF8E1] border border-earth/15 rounded-3xl flex flex-col gap-3.5 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="h-6 w-6 text-[#1B5E20]" />
          <span className="font-semibold text-soil text-md font-display">{getLanguageLabel()}</span>
        </div>
        {usingFallback && (
          <span className="text-[10px] uppercase font-bold bg-[#5D4037]/10 text-[#5D4037] px-2.5 py-1 rounded-xl">
            Lecture Locale
          </span>
        )}
      </div>

      <p className="text-xs text-soil/85 italic font-medium">
        {language === "bm" 
          ? "I mian fura ke cogo dônkili dèmè la." 
          : "Écoutez les conseils de préparation vocale guidée."}
      </p>

      <div className="flex flex-wrap gap-2 items-center mt-1">
        {!isPlaying ? (
          <button
            onClick={startVoiceTTS}
            disabled={isLoading}
            className="flex-1 min-h-[50px] bg-[#1B5E20] hover:bg-[#1B5E20]/95 text-white font-bold rounded-2xl flex items-center justify-center gap-2 px-5 py-2 cursor-pointer disabled:opacity-50 shadow-xs"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Chargement de la voix...</span>
              </>
            ) : (
              <>
                <Play className="h-5 w-5 fill-current" />
                <span className="text-sm tracking-wide uppercase font-black">ÉCOUTER L'AUDIO</span>
              </>
            )}
          </button>
        ) : (
          <button
            onClick={stopVoice}
            className="flex-1 min-h-[50px] bg-[#F9A825] text-[#3E2723] font-black rounded-2xl flex items-center justify-center gap-2 px-5 py-2 cursor-pointer shadow-xs"
          >
            <Square className="h-4 w-4 fill-current" />
            <span className="text-sm tracking-wide uppercase">ARRÊTER LA VOIX</span>
          </button>
        )}

        <button
          onClick={startVoiceTTS}
          disabled={isLoading || isPlaying}
          title="Réessayer"
          className="h-[50px] w-[50px] border border-earth/25 hover:bg-earth/5 text-earth flex items-center justify-center rounded-2xl cursor-pointer disabled:opacity-30 transition"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {errorMessage && (
        <div className="flex items-start gap-2 bg-red-50 text-red-900 text-xs p-3 rounded-2xl border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {language === "bm" && usingFallback && (
        <p className="text-[11px] text-[#5D4037] bg-[#F9A825]/15 p-3 rounded-2xl border border-[#F9A825]/20 font-medium leading-relaxed">
          ⚠️ <strong>Note:</strong> Le modèle Bambara complet est indisponible pour la lecture locale. L'assistant formule une traduction mixte en version simplifiée.
        </p>
      )}
    </div>
  );
}
