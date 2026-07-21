import { useState, FormEvent } from "react";
import { 
  AlertTriangle, 
  MapPin, 
  Plus, 
  Shield, 
  CheckCircle, 
  Flame, 
  Filter, 
  Radio, 
  Clock, 
  Leaf, 
  HeartHandshake, 
  Award, 
  MessageSquare,
  AlertCircle,
  Sparkles,
  Volume2,
  Phone
} from "lucide-react";
import { GeoAlert } from "../types";

interface GeoAlertsMapProps {
  alerts: GeoAlert[];
  onAddAlert: (alertData: Omit<GeoAlert, "id" | "created_at">) => void;
  onUpdateAlert: (updatedAlert: GeoAlert) => void;
  userRole: 'agriculteur' | 'ong' | 'admin';
  userOrganizationName?: string | null;
  userLatitude: number | null;
  userLongitude: number | null;
  userRegionName?: string;
}

// Haversine distance calculator
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return Number((R * c).toFixed(1));
}

export default function GeoAlertsMap({ 
  alerts, 
  onAddAlert, 
  onUpdateAlert,
  userRole,
  userOrganizationName,
  userLatitude,
  userLongitude,
  userRegionName 
}: GeoAlertsMapProps) {
  const [filter, setFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Selected alert for NGO verification overlay
  const [selectedVerificationAlert, setSelectedVerificationAlert] = useState<GeoAlert | null>(null);
  const [ngoNotes, setNgoNotes] = useState("");
  
  // Selected alert for NGO intervention deployment overlay
  const [selectedInterventionAlert, setSelectedInterventionAlert] = useState<GeoAlert | null>(null);
  const [interventionDetails, setInterventionDetails] = useState("");

  // Speech synthesizers stats & settings presets
  const [activeSpeechInfo, setActiveSpeechInfo] = useState<{ id: string; type: 'confirm' | 'intervention'; lang: string } | null>(null);

  const DEFAULT_CONFIRM_TEMPLATES: Record<string, string> = {
    fr: "Alerte validée scientifiquement par l'ONG. Le foyer épidémique est confirmé. Veuillez appliquer immédiatement le traitement biologique préventif recommandé pour protéger l'ensemble du périmètre maraîcher de la région. Rapprochez-vous de notre équipe locale pour toute assistance.",
    bm: "Kulu laka noli soun: Alerte yani sogo dji. Aw fura ba la tila dege djonya maraicher fãa dèmè. Aw bulu nani kâ dji ye joona.",
    moore: "Zemsg m boond: Sinseng n dege saare fãa. Reeg-y tibo soagrã dẽenem n bas tɩ soagrã fãa rɩk ne fãagre kãngã. Sõngr fãa gã n laka so n ye."
  };

  const DEFAULT_INTERVENT_TEMPLATES: Record<string, string> = {
    fr: "Support Biologique Urgent : Une équipe mobile de l'ONG est en route vers votre secteur avec des intrants de secours gratuits (extraits concentrés de neem pur, bicarbonate biologique et asperseurs). Nous offrons aussi une aide technique gratuite sur place.",
    bm: "ONG can dego soun bè na ni fura ye ka neem dji gansan ni bicarbonate dji di aw ma. Aw lôn dèmè sogo bè bla u bolo joona kâ dji ye.",
    moore: "ONG dẽeneg rampa tɩ dɩgd pãng b kẽed n yõg yamba. D na rɩk ne tɩɩm dẽenem (neem dji ni bicarbonate) n kõ bãmb gansogo neem n boond dji dãmba."
  };

  const speakAlertNotes = (alertId: string, customText: string | undefined, type: 'confirm' | 'intervention', targetLang: 'fr' | 'bm' | 'moore') => {
    if (!('speechSynthesis' in window)) {
      alert("La synthèse vocale n'est pas supportée dans votre navigateur.");
      return;
    }

    if (activeSpeechInfo?.id === alertId && activeSpeechInfo?.type === type && activeSpeechInfo?.lang === targetLang) {
      window.speechSynthesis.cancel();
      setActiveSpeechInfo(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Check if we use preset fallback translation or customized user string
    let speakMessage = "";
    if (type === 'confirm') {
      const isUsingDefault = !customText || customText.includes("Alerte validée") || customText.length < 15;
      speakMessage = isUsingDefault ? DEFAULT_CONFIRM_TEMPLATES[targetLang] : customText;
    } else {
      const isUsingDefault = !customText || customText.includes("Support Biologique") || customText.length < 15;
      speakMessage = isUsingDefault ? DEFAULT_INTERVENT_TEMPLATES[targetLang] : customText;
    }

    const utterance = new SpeechSynthesisUtterance(speakMessage);
    utterance.lang = "fr-FR"; // Optimal West African pronunciation simulation
    utterance.rate = 0.78; // extremely clear, patient pace
    utterance.pitch = 1.0;
    
    utterance.onend = () => setActiveSpeechInfo(null);
    utterance.onerror = () => setActiveSpeechInfo(null);

    setActiveSpeechInfo({ id: alertId, type, lang: targetLang });
    window.speechSynthesis.speak(utterance);
  };

  const [successMsg, setSuccessMsg] = useState("");
  
  const getCropLabelFr = (crop: string | undefined) => {
    if (!crop) return "Inconnu";
    switch (crop) {
      case 'Tomato': return 'Tomate';
      case 'Corn': return 'Maïs';
      case 'Potato': return 'Pomme de terre';
      case 'Cowpea': return 'Niébé';
      case 'Peanut': return 'Arachide';
      case 'Squash': return 'Courge';
      case 'Pepper': return 'Piment';
      case 'Banana': return 'Banane';
      default: return crop;
    }
  };

  // Refined Add Alert form coordinates
  const [newAlert, setNewAlert] = useState({
    disease: "Gale Bactérienne (Tomate)",
    crop: "Tomato",
    latitude: userLatitude || 6.4481,
    longitude: userLongitude || 2.3557,
    region: userRegionName || "Abomey-Calavi",
    radius_km: 40,
    remedy_name: "Extrait Aqueux de Feuilles d'Eucalyptus"
  });

  const handleSubmitAlert = (e: FormEvent) => {
    e.preventDefault();
    onAddAlert({
      disease: `${newAlert.disease} (${getCropLabelFr(newAlert.crop)})`,
      latitude: Number(newAlert.latitude),
      longitude: Number(newAlert.longitude),
      radius_km: Number(newAlert.radius_km),
      is_active: true,
      crop: newAlert.crop,
      region: newAlert.region,
      remedy_name: newAlert.remedy_name,
      date_time: new Date().toISOString()
    });

    setSuccessMsg("⚠️ Signalement propagé d'urgence aux maraîchers & ONG de la région !");
    setShowAddModal(false);
    setTimeout(() => setSuccessMsg(""), 5000);
  };

  // Triggers mock sound
  const playTestAlertSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playBeep = (freq: number, start: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      playBeep(659.25, audioCtx.currentTime, 0.15); // E5
      playBeep(880, audioCtx.currentTime + 0.15, 0.3); // A5
    } catch (e) {
      console.warn("Audio Context not allowed on browser without user touch first.");
    }
  };

  const handleNgoConfirmSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedVerificationAlert) return;

    const updated: GeoAlert = {
      ...selectedVerificationAlert,
      confirmed_by_ngo: true,
      confirmed_by_ngo_name: userOrganizationName || "ONG Agricole Partenaire",
      ngo_notes: ngoNotes || "Pathologie identifiée et confirmée par inspection."
    };
    
    onUpdateAlert(updated);
    setSelectedVerificationAlert(null);
    setNgoNotes("");
    setSuccessMsg("✅ Alerte officiellement validée par l'ONG !");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const handleNgoInterventionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedInterventionAlert) return;

    const updated: GeoAlert = {
      ...selectedInterventionAlert,
      intervened: true,
      intervention_details: interventionDetails || "Distribution d'intrants organiques préventifs aux maraîchers."
    };

    onUpdateAlert(updated);
    setSelectedInterventionAlert(null);
    setInterventionDetails("");
    setSuccessMsg("🛡️ Plan d'intervention biologique enregistré avec succès !");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'all') return true;
    return a.crop === filter || (a.disease.toLowerCase().includes(filter.toLowerCase()));
  });

  const getCropColor = (crop: string | undefined) => {
    if (!crop) return "bg-stone-100 text-stone-800 border-stone-200";
    if (crop.toLowerCase().includes("tomato") || crop.toLowerCase().includes("tomate")) {
      return "bg-red-50 text-red-800 border-red-200";
    }
    if (crop.toLowerCase().includes("corn") || crop.toLowerCase().includes("maïs")) {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
    return "bg-yellow-50 text-yellow-800 border-yellow-200";
  };

  // Coordinates helper for center (Abomey-Calavi default)
  const currentLat = userLatitude || 6.4481;
  const currentLon = userLongitude || 2.3557;

  return (
    <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-6 text-left">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
        <div>
          <h3 className="font-extrabold text-soil text-lg flex items-center gap-2 font-display">
            <Radio className="h-5.5 w-5.5 text-mango animate-pulse" />
            <span>Réseau de Géo-Alertes</span>
          </h3>
          <p className="text-xs text-stone-550 font-bold">
            Alertes phytosanitaires intelligentes propagées dans un rayon utile de <span className="text-mango font-black">40 km</span>
          </p>
        </div>
        
        {/* Test Alarm sound button */}
        <div className="flex items-center gap-2">
          <button
            onClick={playTestAlertSound}
            className="p-2 border border-stone-200 hover:bg-stone-50 rounded-xl text-stone-500 cursor-pointer transition flex items-center gap-1.5 text-[10px] font-black"
            title="Tester la sonnerie buzzer"
          >
            <Volume2 className="h-3.5 w-3.5 text-mango" />
            <span>TEST SONNERIE</span>
          </button>

          {(userRole === 'agriculteur' || userRole === 'admin') && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-primary hover:bg-primary/95 text-white font-black text-xs px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer transition transform active:scale-95 shadow-xs"
            >
              <Plus className="h-4 w-4 stroke-[3px]" />
              <span>SIGNALER FOYER</span>
            </button>
          )}
        </div>
      </div>

      {userRole === 'ong' && (
        <div className="bg-blue-50/70 border border-blue-200 p-4 rounded-2xl flex items-start gap-3">
          <Shield className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-black text-blue-700 uppercase">Compte ONG Activé ({userOrganizationName || "Conseil local"})</h4>
            <p className="text-[11px] text-blue-900 font-bold mt-0.5">
              Vous bénéficiez de droits de priorité pour les interventions. Vous pouvez valider scientifiquement les foyers et renseigner les remèdes ou plans d'actions biologiques pour protéger les paysans.
            </p>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-green-50 text-green-800 border border-green-250 rounded-2xl text-xs font-black flex items-center gap-2 animate-bounce">
          <CheckCircle className="h-4.5 w-4.5 text-green-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter Options */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
        <span className="text-xs text-stone-500 mr-1.5 flex items-center gap-1 shrink-0 font-bold">
          <Filter className="h-3 w-3" /> Filtrer :
        </span>
        {[
          { id: 'all', label: `Tous (${alerts.length})` },
          { id: 'Tomato', label: '🍅 Tomates' },
          { id: 'Corn', label: '🌽 Maïs' },
          { id: 'Potato', label: '🥔 Pomme de Terre' },
          { id: 'Cowpea', label: '🌱 Niébé' },
          { id: 'Peanut', label: '🥜 Arachide' },
          { id: 'Squash', label: '🎃 Courge' },
          { id: 'Pepper', label: '🌶️ Piment' },
          { id: 'Banana', label: '🍌 Banane' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id)}
            className={`px-4 py-1.5 rounded-xl text-xs font-black cursor-pointer shrink-0 transition ${
              filter === item.id ? 'bg-primary text-white shadow-xs' : 'bg-stone-100 text-earth hover:bg-stone-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Alerts Visual Map Radar - spans 5 cols */}
        <div className="lg:col-span-5 bg-cream border border-earth/15 rounded-3xl p-5 flex flex-col justify-between items-center relative overflow-hidden min-h-[260px] shadow-inner">
          <div className="absolute inset-0 opacity-12 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          
          <div className="relative w-full flex items-center justify-between z-10">
            <span className="text-[10px] font-black text-soil bg-white px-2.5 py-1 rounded-xl border border-earth/10 flex items-center gap-1 shadow-xs">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span>Champ : {userRegionName || "Abomey-Calavi"}</span>
            </span>
            <span className="text-[9.5px] uppercase font-black text-red-700 bg-red-100 px-2.5 py-1 rounded-xl border border-red-200 animate-pulse">
              🛡️ Zone Sous Protection
            </span>
          </div>

          {/* Radar circle */}
          <div className="relative w-36 h-36 border border-earth/20 rounded-full flex items-center justify-center z-10">
            <div className="absolute w-28 h-28 border border-mango/20 rounded-full animate-ping opacity-45 duration-1000"></div>
            <div className="absolute w-20 h-20 border border-primary/20 rounded-full"></div>
            <div className="w-4 h-4 bg-primary rounded-full relative shadow-md flex items-center justify-center">
              <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-75"></div>
            </div>
            
            {/* Display active outbreaks inside simulated area */}
            {filteredAlerts.map((alert, idx) => {
              const distance = calculateDistanceKm(currentLat, currentLon, alert.latitude, alert.longitude);
              // Scatter dots visually of nearby alerts
              const mapScale = 1.3;
              const topOffset = 50 + (alert.latitude - currentLat) * 90 * mapScale;
              const leftOffset = 50 + (alert.longitude - currentLon) * 90 * mapScale;
              const isUrgent = distance <= 40;
              
              return (
                <div 
                  key={idx}
                  style={{ top: `${Math.max(10, Math.min(90, topOffset))}%`, left: `${Math.max(10, Math.min(90, leftOffset))}%` }}
                  className="absolute cursor-pointer group"
                >
                  <AlertTriangle className={`h-55 w-5.5 drop-shadow-md animate-bounce ${isUrgent ? 'text-red-650 fill-red-100' : 'text-mango fill-white'}`} style={{ animationDelay: `${idx * 200}ms` }} />
                  
                  <div className="hidden group-hover:block absolute bg-stone-900/95 text-white text-[10px] p-2.5 rounded-xl -mt-14 -ml-16 w-36 text-left shadow-2xl z-50 border border-white/10 leading-tight">
                    <p className="font-extrabold text-mango truncate">{alert.disease}</p>
                    <p className="text-[9px] mt-0.5 text-stone-300">Entouré : {distance} km</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full text-center text-[10px] text-earth z-10 font-bold bg-white/70 backdrop-blur-xs py-1.5 px-3 rounded-xl border border-earth/5">
            <span>📡 Alerte active : Rayon utile de {newAlert.radius_km} km</span>
          </div>
        </div>

        {/* Timeline details and alerts cards - spans 7 cols */}
        <div className="lg:col-span-7 flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
          {filteredAlerts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-stone-50 rounded-[24px] border border-stone-100 flex-1">
              <Shield className="h-10 w-10 text-green-700 mb-2 animate-pulse" />
              <p className="text-sm font-extrabold text-stone-700">Votre zone de culture est saine</p>
              <p className="text-xs text-stone-500 mt-1">Aucune alerte active signalée à moins de 40 km.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const distance = calculateDistanceKm(currentLat, currentLon, alert.latitude, alert.longitude);
              const isClose = distance <= 40;
              const formattedDate = alert.date_time 
                ? new Date(alert.date_time).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
                : "Récemment";

              return (
                <div 
                  key={alert.id}
                  className={`p-4 border rounded-[22px] flex flex-col gap-3.5 transition-all shadow-xs ${
                    isClose 
                      ? 'border-red-200 bg-red-50/20 hover:bg-red-50/40' 
                      : 'border-stone-155 bg-stone-50/65 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-2.5">
                      <div className={`p-2 rounded-xl shrink-0 mt-0.5 shadow-xs ${
                        isClose ? 'bg-red-100 text-red-650' : 'bg-mango/15 text-soil'
                      }`}>
                        <Flame className="h-4 w-4 animate-pulse" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-xs font-black text-soil">{alert.disease}</h4>
                          {isClose && (
                            <span className="bg-red-600 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md animate-pulse">
                              Danger &lt;40km
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] mt-1 font-semibold text-stone-550">
                          <span className="flex items-center gap-1 text-primary">
                            <MapPin className="h-3.5 w-3.5 text-primary" /> Region: {alert.region || "Inconnue"}
                          </span>
                          <span>&bull;</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-stone-400" /> {formattedDate}
                          </span>
                          <span>&bull;</span>
                          <span className="font-extrabold text-soil">
                            Distance : {distance} km
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className={`text-[9.5px] px-2 py-0.5 rounded-lg border font-bold shadow-xs whitespace-nowrap ${getCropColor(alert.crop)}`}>
                      {getCropLabelFr(alert.crop)}
                    </span>
                  </div>

                  {/* Farmer profile and One-click NGO Call Panel */}
                  <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 mt-1.5 text-xs text-stone-700 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-stone-500">Maraîcher :</span>
                      <span className="text-[9.5px] px-1.5 py-0.5 bg-soil/10 text-soil font-black rounded-md uppercase">
                        Langue : {alert.local_language?.toUpperCase() || 'FR'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span className="font-extrabold text-soil text-[11px]">{alert.farmer_name || "Producteur AgriScan"}</span>
                      {alert.farmer_phone ? (
                        <a 
                          href={`tel:${alert.farmer_phone}`}
                          className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/95 text-white font-black text-[9.5px] uppercase py-1 px-2.5 rounded-lg transition shadow-xs"
                          title={`Appeler directement ${alert.farmer_name || 'le maraîcher'}`}
                        >
                          <Phone className="h-3 w-3 animate-pulse" />
                          <span>Appeler ({alert.farmer_phone})</span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-stone-400 italic">Aucun téléphone enregistré</span>
                      )}
                    </div>
                  </div>

                  {/* Registered natural remedy info */}
                  {alert.remedy_name && (
                    <div className="bg-white/80 p-2.5 rounded-xl border border-stone-200 text-[11px] text-stone-700 font-medium">
                      <span className="font-black text-soil block uppercase text-[9.5px] tracking-wide">Traitement Naturel Préventif Recommandé :</span>
                      <p className="mt-0.5 italic">{alert.remedy_name}</p>
                    </div>
                  )}

                  {/* NGO Validation & Intervention Status layout with Lecture & Local Vocal Buttons */}
                  <div className="flex flex-col gap-2 border-t border-stone-100 pt-2.5">
                    {alert.confirmed_by_ngo ? (
                      <div className="flex flex-col gap-1.5 bg-green-50/70 p-3 rounded-xl border border-green-200">
                        <div className="flex items-start gap-1.5 text-[10.5px] text-green-800 font-extrabold">
                          <Award className="h-4 w-4 text-green-700 shrink-0" />
                          <div>
                            <span className="text-stone-500 font-medium text-[9px] block uppercase tracking-wide">Validation Scientifique par {alert.confirmed_by_ngo_name} :</span>
                            <span className="leading-relaxed">{alert.ngo_notes}</span>
                          </div>
                        </div>
                        {/* Native Multi-lingual Audio Translation Player Bar */}
                        <div className="flex flex-col gap-1 mt-1 pt-1.5 border-t border-green-200/50">
                          <span className="text-[8.5px] text-green-700/80 font-black uppercase tracking-wider">Écouter le message de validation :</span>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              onClick={() => speakAlertNotes(alert.id, alert.ngo_notes, 'confirm', 'fr')}
                              className={`py-1 px-2 text-[9px] font-black rounded-lg transition ${
                                activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'confirm' && activeSpeechInfo?.lang === 'fr'
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-green-100 text-green-800 hover:bg-green-200'
                              }`}
                            >
                              {activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'confirm' && activeSpeechInfo?.lang === 'fr' ? '■ Arrêter' : 'Français'}
                            </button>
                            <button
                              onClick={() => speakAlertNotes(alert.id, alert.ngo_notes, 'confirm', 'bm')}
                              className={`py-1 px-2 text-[9px] font-black rounded-lg transition ${
                                activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'confirm' && activeSpeechInfo?.lang === 'bm'
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-green-100 text-green-800 hover:bg-green-200'
                              }`}
                            >
                              {activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'confirm' && activeSpeechInfo?.lang === 'bm' ? '■ Arrêter' : 'Dioula/Bambara'}
                            </button>
                            <button
                              onClick={() => speakAlertNotes(alert.id, alert.ngo_notes, 'confirm', 'moore')}
                              className={`py-1 px-2 text-[9px] font-black rounded-lg transition ${
                                activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'confirm' && activeSpeechInfo?.lang === 'moore'
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-green-100 text-green-800 hover:bg-green-200'
                              }`}
                            >
                              {activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'confirm' && activeSpeechInfo?.lang === 'moore' ? '■ Arrêter' : 'Mooré'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[10.5px] text-stone-450 font-bold px-1">
                        <AlertCircle className="h-3.5 w-3.5 text-stone-400" />
                        <span>Statut scientifique : Authentification ONG en attente</span>
                      </div>
                    )}

                    {alert.intervened ? (
                      <div className="flex flex-col gap-1.5 bg-blue-50/70 p-3 rounded-xl border border-blue-200">
                        <div className="flex items-start gap-1.5 text-[10.5px] text-blue-800 font-extrabold">
                          <HeartHandshake className="h-4 w-4 text-blue-600 shrink-0" />
                          <div>
                            <span className="text-stone-500 font-medium text-[9px] block uppercase tracking-wide">Déploiement d'aide physique direct :</span>
                            <span className="leading-relaxed">{alert.intervention_details}</span>
                          </div>
                        </div>
                        {/* Native Multi-lingual Audio Translation Player Bar */}
                        <div className="flex flex-col gap-1 mt-1 pt-1.5 border-t border-blue-200/50">
                          <span className="text-[8.5px] text-blue-700/80 font-black uppercase tracking-wider">Écouter le secours d'urgence :</span>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              onClick={() => speakAlertNotes(alert.id, alert.intervention_details, 'intervention', 'fr')}
                              className={`py-1 px-2 text-[9px] font-black rounded-lg transition ${
                                activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'intervention' && activeSpeechInfo?.lang === 'fr'
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                              }`}
                            >
                              {activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'intervention' && activeSpeechInfo?.lang === 'fr' ? '■ Arrêter' : 'Français'}
                            </button>
                            <button
                              onClick={() => speakAlertNotes(alert.id, alert.intervention_details, 'intervention', 'bm')}
                              className={`py-1 px-2 text-[9px] font-black rounded-lg transition ${
                                activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'intervention' && activeSpeechInfo?.lang === 'bm'
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                              }`}
                            >
                              {activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'intervention' && activeSpeechInfo?.lang === 'bm' ? '■ Arrêter' : 'Dioula'}
                            </button>
                            <button
                              onClick={() => speakAlertNotes(alert.id, alert.intervention_details, 'intervention', 'moore')}
                              className={`py-1 px-2 text-[9px] font-black rounded-lg transition ${
                                activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'intervention' && activeSpeechInfo?.lang === 'moore'
                                  ? 'bg-red-600 text-white animate-pulse'
                                  : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                              }`}
                            >
                              {activeSpeechInfo?.id === alert.id && activeSpeechInfo?.type === 'intervention' && activeSpeechInfo?.lang === 'moore' ? '■ Arrêter' : 'Mooré'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[10px] text-stone-450 font-bold px-1">Aucune aide physique coordonnée enregistrée pour ce foyer.</p>
                    )}
                  </div>

                  {/* NGO Interactive Buttons (Only displays for registered ONG) */}
                  {userRole === 'ong' && (
                    <div className="flex items-center gap-1.5 mt-1 pt-1 justify-end border-t border-dashed border-stone-200">
                      {!alert.confirmed_by_ngo && (
                        <button
                          onClick={() => setSelectedVerificationAlert(alert)}
                          className="bg-green-700 hover:bg-green-800 text-white font-black text-[10px] uppercase py-1.5 px-3 rounded-lg cursor-pointer transition"
                        >
                          Confirmer l'Alerte
                        </button>
                      )}
                      {!alert.intervened && (
                        <button
                          onClick={() => setSelectedInterventionAlert(alert)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] uppercase py-1.5 px-3 rounded-lg cursor-pointer transition"
                        >
                          Déployer Aide / Intervenir
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Manual Report Modal Dialog */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-earth/20 rounded-[24px] w-full max-w-sm p-5 shadow-2xl animate-in fade-in zoom-in-95 text-left">
            <h4 className="font-extrabold text-soil text-base flex items-center gap-1.5 border-b border-stone-100 pb-2.5 mb-3 font-display">
              <AlertTriangle className="h-5 w-5 text-mango" />
              <span>Signaler Foyer Épidémique</span>
            </h4>

            <form onSubmit={handleSubmitAlert} className="flex flex-col gap-3">
              <div>
                <label className="text-[11.5px] font-black text-stone-600 block mb-1">Culture Maraîchère touchée</label>
                <select
                  value={newAlert.crop}
                  onChange={(e) => {
                    const selected = e.target.value;
                    let defaultDisease = "Gale Bactérienne";
                    let defaultRemedy = "Extrait Aqueux de Feuilles d'Eucalyptus";
                    if (selected === "Corn") {
                      defaultDisease = "Rouille Commune";
                      defaultRemedy = "Décoction de Neem et Savon Noir";
                    } else if (selected === "Potato") {
                      defaultDisease = "Mildiou de la patate";
                      defaultRemedy = "Bicarbonate Protecteur et Acide Citrique";
                    } else if (selected === "Cowpea") {
                      defaultDisease = "Anthracnose du Niébé";
                      defaultRemedy = "Extrait de graines de Balanites aegyptiaca";
                    } else if (selected === "Peanut") {
                      defaultDisease = "Cercosporiose de l'Arachide";
                      defaultRemedy = "Extrait de feuilles de Moringa";
                    } else if (selected === "Squash") {
                      defaultDisease = "Oïdium des Cucurbitacées";
                      defaultRemedy = "Lait de vache écrémé";
                    } else if (selected === "Pepper") {
                      defaultDisease = "Flétrissement Bactérien du Piment";
                      defaultRemedy = "Extraits de plantes de la famille des Lamiacées";
                    } else if (selected === "Banana") {
                      defaultDisease = "Maladie de Panama (Fusariose)";
                      defaultRemedy = "Solutions de Bio-fumigation";
                    }
                    setNewAlert({ ...newAlert, crop: selected, disease: defaultDisease, remedy_name: defaultRemedy });
                  }}
                  className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-bold focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Tomato">Tomate (Tomato)</option>
                  <option value="Corn">Maïs (Corn)</option>
                  <option value="Potato">Pomme de Terre (Potato)</option>
                  <option value="Cowpea">Niébé (Cowpea)</option>
                  <option value="Peanut">Arachide (Peanut)</option>
                  <option value="Squash">Courge (Squash)</option>
                  <option value="Pepper">Piment (Pepper)</option>
                  <option value="Banana">Banane (Banana)</option>
                </select>
              </div>

              <div>
                <label className="text-[11.5px] font-black text-stone-600 block mb-1">Pathologie Diagnostiquée</label>
                {newAlert.crop === "Tomato" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => {
                      const selectedDis = e.target.value;
                      let rem = "Extrait Aqueux de Feuilles d'Eucalyptus";
                      if (selectedDis.includes("Alternariose")) rem = "Extrait de Feuilles de Margousier (Neem)";
                      if (selectedDis.includes("Mildiou")) rem = "Mélange de Bicarbonate et de Vinaigre";
                      setNewAlert({ ...newAlert, disease: selectedDis, remedy_name: rem });
                    }}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Gale Bactérienne">Gale Bactérienne (Bacterial Spot)</option>
                    <option value="Alternariose">Alternariose (Early Blight)</option>
                    <option value="Mildiou de la tomate">Mildiou de la Tomate (Late Blight)</option>
                  </select>
                )}
                {newAlert.crop === "Corn" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => {
                      const selectedDis = e.target.value;
                      let rem = "Décoction de Neem et Savon Noir";
                      if (selectedDis.includes("Northern")) rem = "Extrait de Compost et Cendres de Bois";
                      if (selectedDis.includes("Cercosporiose")) rem = "Extrait Antifongique d'Ail et de Gingembre";
                      setNewAlert({ ...newAlert, disease: selectedDis, remedy_name: rem });
                    }}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Rouille Commune">Rouille Commune (Common Rust)</option>
                    <option value="Northern Leaf Blight">Northern Leaf Blight (Helminthosporiose)</option>
                    <option value="Cercosporiose">Cercosporiose (Cercospora Spot)</option>
                  </select>
                )}
                {newAlert.crop === "Potato" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => {
                      const selectedDis = e.target.value;
                      let rem = "Extrait de Neem Antifongique des Tubercules";
                      if (selectedDis.includes("Mildiou")) rem = "Bicarbonate Protecteur et Acide Citrique";
                      setNewAlert({ ...newAlert, disease: selectedDis, remedy_name: rem });
                    }}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Alternariose de la patate">Alternariose (Early Blight)</option>
                    <option value="Mildiou de la patate">Mildiou de la Patate (Late Blight)</option>
                  </select>
                )}
                {newAlert.crop === "Cowpea" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => setNewAlert({ ...newAlert, disease: e.target.value, remedy_name: "Extrait de graines de Balanites aegyptiaca" })}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Anthracnose du Niébé">Anthracnose du Niébé</option>
                  </select>
                )}
                {newAlert.crop === "Peanut" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => setNewAlert({ ...newAlert, disease: e.target.value, remedy_name: "Extrait de feuilles de Moringa" })}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Cercosporiose de l'Arachide">Cercosporiose de l'Arachide</option>
                  </select>
                )}
                {newAlert.crop === "Squash" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => setNewAlert({ ...newAlert, disease: e.target.value, remedy_name: "Lait de vache écrémé" })}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Oïdium des Cucurbitacées">Oïdium des Cucurbitacées</option>
                  </select>
                )}
                {newAlert.crop === "Pepper" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => setNewAlert({ ...newAlert, disease: e.target.value, remedy_name: "Extraits de plantes de la famille des Lamiacées" })}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Flétrissement Bactérien du Piment">Flétrissement Bactérien du Piment</option>
                  </select>
                )}
                {newAlert.crop === "Banana" && (
                  <select
                    value={newAlert.disease}
                    onChange={(e) => setNewAlert({ ...newAlert, disease: e.target.value, remedy_name: "Solutions de Bio-fumigation" })}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-semibold focus:outline-none"
                  >
                    <option value="Maladie de Panama (Fusariose)">Maladie de Panama (Fusariose)</option>
                  </select>
                )}
              </div>

              <div>
                <label className="text-[11.5px] font-black text-stone-600 block mb-1">Localité / Ville</label>
                <input
                  type="text"
                  value={newAlert.region}
                  onChange={(e) => setNewAlert({ ...newAlert, region: e.target.value })}
                  className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700"
                  placeholder="Ex: Banfora, Bobo, Ouahigouya"
                  required
                />
              </div>

              <div className="flex gap-2 text-xs text-stone-500 mt-1">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-0.5">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newAlert.latitude}
                    onChange={(e) => setNewAlert({ ...newAlert, latitude: Number(e.target.value) })}
                    className="w-full p-2 border border-stone-205 rounded text-stone-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-0.5">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newAlert.longitude}
                    onChange={(e) => setNewAlert({ ...newAlert, longitude: Number(e.target.value) })}
                    className="w-full p-2 border border-stone-205 rounded text-stone-700"
                  />
                </div>
              </div>

              <div className="flex gap-2 items-center justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs border border-stone-200 rounded-xl text-stone-550 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-primary text-white font-black rounded-xl cursor-pointer"
                >
                  Provoquer l'alerte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NGO Alert Confirmation Modal */}
      {selectedVerificationAlert && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-earth/20 rounded-[24px] w-full max-w-sm p-5 shadow-2xl animate-in fade-in zoom-in-95 text-left">
            <h4 className="font-extrabold text-soil text-base flex items-center gap-1.5 border-b border-stone-100 pb-2 mb-3 font-display">
              <Award className="h-5 w-5 text-green-700" />
              <span>Validation Scientifique</span>
            </h4>

            <form onSubmit={handleNgoConfirmSubmit} className="flex flex-col gap-3">
              <p className="text-[11px] text-stone-500 font-medium leading-relaxed">
                Rédigez ou sélectionnez instantanément une consigne agronomique par défaut pour rassurer et guider les maraîchers locaux à propos du diagnostic <strong className="text-soil">{selectedVerificationAlert.disease}</strong> :
              </p>

              <div>
                <label className="text-[10px] font-black text-stone-600 block mb-1 uppercase">Modèles de Message Rapide</label>
                <div className="flex gap-1.5 mb-2.5">
                  <button
                    type="button"
                    onClick={() => setNgoNotes(DEFAULT_CONFIRM_TEMPLATES.fr)}
                    className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border transition ${
                      ngoNotes === DEFAULT_CONFIRM_TEMPLATES.fr ? 'bg-green-700 text-white border-green-700' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    Français 🇫🇷
                  </button>
                  <button
                    type="button"
                    onClick={() => setNgoNotes(DEFAULT_CONFIRM_TEMPLATES.bm)}
                    className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border transition ${
                      ngoNotes === DEFAULT_CONFIRM_TEMPLATES.bm ? 'bg-green-700 text-white border-green-700' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    Dioula 🇧🇫
                  </button>
                  <button
                    type="button"
                    onClick={() => setNgoNotes(DEFAULT_CONFIRM_TEMPLATES.moore)}
                    className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border transition ${
                      ngoNotes === DEFAULT_CONFIRM_TEMPLATES.moore ? 'bg-green-700 text-white border-green-700' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    Mooré 🇧🇫
                  </button>
                </div>

                <label className="text-[10px] font-black text-stone-600 block mb-1 uppercase">Remarques ou Conseils d'experts</label>
                <textarea
                  value={ngoNotes}
                  onChange={(e) => setNgoNotes(e.target.value)}
                  className="w-full min-h-[90px] text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-medium"
                  placeholder="Saisissez vos remarques agronomiques..."
                  required
                />
              </div>

              <div className="flex gap-2 items-center justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setSelectedVerificationAlert(null)}
                  className="px-3.5 py-2 text-xs border border-stone-200 rounded-xl text-stone-550 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs bg-green-700 text-white font-black rounded-xl cursor-pointer"
                >
                  Publier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NGO Intervention Deployment Modal */}
      {selectedInterventionAlert && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-earth/20 rounded-[24px] w-full max-w-sm p-5 shadow-2xl animate-in fade-in zoom-in-95 text-left">
            <h4 className="font-extrabold text-soil text-base flex items-center gap-1.5 border-b border-[#5D4037]/10 pb-2 mb-3 font-display">
              <HeartHandshake className="h-5 w-5 text-blue-600" />
              <span>Déployer Secours d'Urgence</span>
            </h4>

            <form onSubmit={handleNgoInterventionSubmit} className="flex flex-col gap-3">
              <p className="text-[11px] text-stone-500 font-medium leading-relaxed">
                Sélectionnez ou modifiez un plan de soutien physique en intrants biologiques pour aider le maraîcher et stopper la progression :
              </p>

              <div>
                <label className="text-[10px] font-black text-stone-600 block mb-1 uppercase">Plans d'intervention Rapides</label>
                <div className="flex gap-1.5 mb-2.5">
                  <button
                    type="button"
                    onClick={() => setInterventionDetails(DEFAULT_INTERVENT_TEMPLATES.fr)}
                    className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border transition ${
                      interventionDetails === DEFAULT_INTERVENT_TEMPLATES.fr ? 'bg-blue-600 text-white border-blue-600' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    Français 🇫🇷
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterventionDetails(DEFAULT_INTERVENT_TEMPLATES.bm)}
                    className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border transition ${
                      interventionDetails === DEFAULT_INTERVENT_TEMPLATES.bm ? 'bg-blue-600 text-white border-blue-600' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    Dioula 🇧🇫
                  </button>
                  <button
                    type="button"
                    onClick={() => setInterventionDetails(DEFAULT_INTERVENT_TEMPLATES.moore)}
                    className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border transition ${
                      interventionDetails === DEFAULT_INTERVENT_TEMPLATES.moore ? 'bg-blue-600 text-white border-blue-600' : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    Mooré 🇧🇫
                  </button>
                </div>

                <label className="text-[10px] font-black text-stone-600 block mb-1 uppercase">Détails de l'aide déployée</label>
                <textarea
                  value={interventionDetails}
                  onChange={(e) => setInterventionDetails(e.target.value)}
                  className="w-full min-h-[90px] text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-stone-700 font-medium"
                  placeholder="Saisissez les détails de distribution..."
                  required
                />
              </div>

              <div className="flex gap-2 items-center justify-end mt-1">
                <button
                  type="button"
                  onClick={() => setSelectedInterventionAlert(null)}
                  className="px-3.5 py-2 text-xs border border-stone-200 rounded-xl text-stone-550 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs bg-blue-600 text-white font-black rounded-xl cursor-pointer"
                >
                  Lancer l'Aide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
