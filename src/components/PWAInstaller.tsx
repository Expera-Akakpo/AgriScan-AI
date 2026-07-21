import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, X, Share, Smartphone, Sparkles, Leaf } from "lucide-react";

export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // 1. Check if already installed / standalone
    const isStandalone = 
      window.matchMedia("(display-mode: standalone)").matches || 
      (window.navigator as any).standalone === true;
    
    setIsInstalled(isStandalone);

    // 2. Check if iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // 3. Check if user already dismissed or installed
    const hasBeenDismissed = localStorage.getItem("pwa_prompt_dismissed") === "true";

    // If already installed or dismissed, do not proceed with showing the banner
    if (isStandalone || hasBeenDismissed) {
      return;
    }

    // 4. Listen for beforeinstallprompt event (Android / Chrome Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Auto-show for new users if not dismissed
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // 5. For iOS users, we can proactively suggest PWA installation after 6 seconds of their first session
    if (isIosDevice && !isStandalone && !hasBeenDismissed) {
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 6000);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      return;
    }
    // Show the native browser installation prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User installation choice outcome: ${outcome}`);
    
    // Clear prompt and close banner
    setDeferredPrompt(null);
    setShowBanner(false);
    localStorage.setItem("pwa_prompt_dismissed", "true");
  };

  const handleDismiss = () => {
    setShowBanner(false);
    // Dismiss for current session/future sessions to respect user choice
    localStorage.setItem("pwa_prompt_dismissed", "true");
  };

  if (isInstalled || !showBanner) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 150, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 150, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 180 }}
        className="fixed bottom-24 left-4 right-4 md:left-auto md:right-4 md:w-[380px] bg-white border border-stone-200 shadow-2xl rounded-2xl p-5 z-50 text-left flex flex-col gap-4 overflow-hidden"
      >
        {/* Subtle accent backdrop */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-xl -mr-6 -mt-6 pointer-events-none"></div>

        <div className="flex items-start justify-between gap-3 relative">
          <div className="flex gap-3">
            <div className="h-10 w-10 shrink-0 bg-primary/10 border border-primary/20 text-primary rounded-xl flex items-center justify-center shadow-2xs">
              <Leaf className="h-5.5 w-5.5 fill-current text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="font-extrabold text-soil text-[13.5px] leading-tight">Installer AgriScan IA</h4>
                <div className="bg-primary/10 text-primary text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full tracking-wider flex items-center gap-0.5 select-none">
                  <Sparkles className="h-2.5 w-2.5 text-primary fill-current" />
                  <span>Offline</span>
                </div>
              </div>
              <p className="text-[11.5px] text-stone-500 font-semibold mt-1 leading-relaxed">
                Ajoutez l'application à votre écran d'accueil pour diagnostiquer vos cultures hors ligne et recevoir des alertes locales.
              </p>
            </div>
          </div>
          <button 
            onClick={handleDismiss}
            className="p-1 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-stone-600 cursor-pointer transition shrink-0"
            title="Fermer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {isIOS ? (
          /* iOS Guide */
          <div className="bg-stone-50 border border-stone-150 rounded-xl p-3 text-[11px] text-stone-600 flex flex-col gap-1.5 relative">
            <p className="font-extrabold text-soil flex items-center gap-1 text-[11.5px]">
              <Smartphone className="h-4 w-4 text-stone-500" />
              <span>Sur votre appareil iPhone ou iPad :</span>
            </p>
            <ol className="list-decimal pl-4 space-y-1 font-semibold leading-relaxed text-stone-500">
              <li>
                Appuyez sur le bouton de partage{" "}
                <Share className="h-3.5 w-3.5 inline mx-0.5 text-blue-600 align-text-bottom" /> de Safari.
              </li>
              <li>
                Faites défiler et sélectionnez{" "}
                <span className="text-soil font-extrabold">Sur l'écran d'accueil</span>.
              </li>
              <li>
                Appuyez sur <span className="text-soil font-extrabold">Ajouter</span> pour finaliser.
              </li>
            </ol>
          </div>
        ) : (
          /* Standard install buttons (Android / Chrome Desktop) */
          <div className="grid grid-cols-2 gap-2 mt-1 relative">
            <button
              onClick={handleDismiss}
              className="py-2.5 border border-stone-200 hover:bg-stone-50 text-stone-600 font-bold text-xs rounded-xl transition cursor-pointer text-center"
            >
              Plus tard
            </button>
            <button
              onClick={handleInstallClick}
              disabled={!deferredPrompt}
              className={`py-2.5 font-black text-xs rounded-xl transition text-center flex items-center justify-center gap-1.5 shadow-sm cursor-pointer ${
                deferredPrompt 
                  ? "bg-primary hover:bg-primary/95 text-white" 
                  : "bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200"
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Installer</span>
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
