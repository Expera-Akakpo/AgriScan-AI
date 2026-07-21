import { useState, useRef, useEffect } from "react";
import { Play, Square, Volume2, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Remedy } from "../types";

interface AudioGuidePlayerProps {
  remedy: Remedy;
  language: 'fr' | 'en' | 'fon' | 'yo';
}

export default function AudioGuidePlayer({ remedy, language }: AudioGuidePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);
  
  // Track if we are overriding the audio voice to French or English
  const [overrideLanguage, setOverrideLanguage] = useState<'fr' | 'en' | null>(null);

  const audioUrlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeLanguage = overrideLanguage || (language === "en" ? "en" : "fr");
  const isDirectlyPlayable = language === "fr" || language === "en";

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

  // Reset override language whenever language prop shifts
  useEffect(() => {
    stopVoice();
    setOverrideLanguage(null);
  }, [language]);

  // Generates complete speech script depending on the chosen vocal language
  const getSpeechText = () => {
    if (activeLanguage === "en") {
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

  const startVoiceTTS = async (langOverride?: 'fr' | 'en') => {
    let targetLang = activeLanguage;
    if (langOverride) {
      targetLang = langOverride;
      setOverrideLanguage(langOverride);
    }

    setIsLoading(true);
    setErrorMessage("");
    setUsingFallback(false);

    // Stop currently running voice if any
    stopVoice();

    const speakScript = getSpeechText();

    try {
      console.log(`Starting TTS request for language: ${targetLang}`);
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: speakScript, language: targetLang }),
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
        runSpeechSynthesisFallback(speakScript, targetLang);
      };

      await audioRef.current.play();
      setIsPlaying(true);
      setIsLoading(false);
    } catch (err: any) {
      console.warn("Hugging Face TTS failed, starting browser SpeechSynthesis fallback:", err);
      runSpeechSynthesisFallback(speakScript, targetLang);
    }
  };

  const runSpeechSynthesisFallback = (text: string, targetLang: 'fr' | 'en') => {
    setUsingFallback(true);
    if (!window.speechSynthesis) {
      setErrorMessage("La synthèse vocale n'est pas supportée sur ce téléphone.");
      setIsLoading(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      if (targetLang === "en") {
        utterance.lang = "en-US";
      } else {
        utterance.lang = "fr-FR";
      }

      utterance.onend = () => {
        setIsPlaying(false);
      };
      
      utterance.onerror = (e) => {
        console.warn("SpeechSynthesis notification (normal on stop/cancel):", e.error || e);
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
      case "fon": return "Fon 🇧🇯 (Texte traduit par IA)";
      case "yo": return "Yoruba 🇧🇯 (Texte traduit par IA)";
      case "en": return "Audio in English (Speak)";
      default: return "Audio en Français (Assistant)";
    }
  };

  const getActiveVoiceLabel = () => {
    const currentLang = overrideLanguage || language;
    if (currentLang === "en") return "Vocalisé en Anglais 🇬🇧";
    return "Vocalisé en Français 🇫🇷";
  };

  return (
    <div className="p-5 bg-cream border border-earth/15 rounded-3xl flex flex-col gap-3.5 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="h-6 w-6 text-primary" />
          <span className="font-semibold text-soil text-md font-display">{getLanguageLabel()}</span>
        </div>
        {(usingFallback || overrideLanguage) && (
          <span className="text-[10px] uppercase font-bold bg-earth/10 text-earth px-2.5 py-1 rounded-xl">
            {overrideLanguage ? getActiveVoiceLabel() : "Lecture Locale"}
          </span>
        )}
      </div>

      {isDirectlyPlayable ? (
        <>
          <p className="text-xs text-soil/85 italic font-medium">
            Écoutez les conseils de préparation vocale guidée de votre assistant.
          </p>

          <div className="flex flex-wrap gap-2 items-center mt-1">
            {!isPlaying ? (
              <button
                onClick={() => startVoiceTTS()}
                disabled={isLoading}
                className="flex-1 min-h-[50px] bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl flex items-center justify-center gap-2 px-5 py-2 cursor-pointer disabled:opacity-50 shadow-xs active:scale-98 transition-transform"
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
                className="flex-1 min-h-[50px] bg-mango text-soil font-black rounded-2xl flex items-center justify-center gap-2 px-5 py-2 cursor-pointer shadow-xs active:scale-98 transition-transform"
              >
                <Square className="h-4 w-4 fill-current" />
                <span className="text-sm tracking-wide uppercase">ARRÊTER LA VOIX</span>
              </button>
            )}

            <button
              onClick={() => startVoiceTTS()}
              disabled={isLoading || isPlaying}
              title="Réessayer"
              className="h-[50px] w-[50px] border border-earth/25 hover:bg-earth/5 text-earth flex items-center justify-center rounded-2xl cursor-pointer disabled:opacity-30 transition"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </>
      ) : (
        <div className="bg-cream-dark/20 p-4 rounded-2xl border border-mango/20 flex flex-col gap-3">
          <div className="flex gap-2 text-xs text-amber-900 font-medium">
            <AlertCircle className="h-4.5 w-4.5 text-mango shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">🎙️ Lecture vocale indisponible pour cette langue locale.</p>
              <p className="text-[11px] text-stone-600 mt-1 leading-relaxed">
                Le lecteur audio n'est pas encore fonctionnel en {language === "fon" ? "Fon" : "Yoruba"}. 
                Cependant, vous pouvez écouter la version lue en <strong>Français</strong> ou en <strong>Anglais</strong> ci-dessous :
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-1">
            {!isPlaying ? (
              <>
                <button
                  onClick={() => startVoiceTTS('fr')}
                  disabled={isLoading}
                  className="flex-1 min-h-[44px] bg-primary hover:bg-primary/95 text-white text-xs font-black rounded-xl flex items-center justify-center gap-1.5 px-4 py-2 cursor-pointer shadow-2xs transition active:scale-95"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>ÉCOUTER EN FRANÇAIS</span>
                </button>
                <button
                  onClick={() => startVoiceTTS('en')}
                  disabled={isLoading}
                  className="flex-1 min-h-[44px] bg-earth hover:bg-earth/90 text-white text-xs font-black rounded-xl flex items-center justify-center gap-1.5 px-4 py-2 cursor-pointer shadow-2xs transition active:scale-95"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>LISTEN IN ENGLISH</span>
                </button>
              </>
            ) : (
              <button
                onClick={stopVoice}
                className="w-full min-h-[44px] bg-mango text-soil font-black text-xs rounded-xl flex items-center justify-center gap-2 px-4 py-2 cursor-pointer shadow-2xs transition active:scale-95"
              >
                <Square className="h-4 w-4 fill-current" />
                <span className="tracking-wide uppercase">ARRÊTER LA VOIX ({overrideLanguage === 'en' ? 'ENGLISH' : 'FRANÇAIS'})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2 bg-red-50 text-red-900 text-xs p-3 rounded-2xl border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
