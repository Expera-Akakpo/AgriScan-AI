import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { 
  Leaf, 
  Trash2, 
  MapPin, 
  Bell, 
  Info, 
  Settings, 
  Clock, 
  Activity, 
  Camera, 
  Sparkles, 
  HelpCircle, 
  Loader2, 
  ShieldAlert, 
  CheckCircle, 
  RefreshCw, 
  ArrowRight,
  User,
  AudioLines,
  Sun,
  Moon,
  PlusCircle,
  Map,
  ShoppingBag,
  Volume2,
  Square,
  Play,
  MessageSquare,
  Phone
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Profile, Diagnostic, Remedy, GeoAlert, Supplier, REMEDIES_DATA, MOCK_SUPPLIERS, AppNotification, ChemicalProduct, CHEMICAL_PRODUCTS_DATA } from "./types";
import { COUNTRIES_DATA } from "./data/countries";
import AuthScreen from "./components/AuthScreen";
import PWAInstaller from "./components/PWAInstaller";
import AudioGuidePlayer from "./components/AudioGuidePlayer";
import WeatherWidget from "./components/WeatherWidget";
import GeoAlertsMap from "./components/GeoAlertsMap";
import SuppliersList, { PRODUCT_CATALOG } from "./components/SuppliersList";
import OngConsole from "./components/OngConsole";
import ShopConsole from "./components/ShopConsole";
import AdminConsole from "./components/AdminConsole";
import { getSupabaseClient } from "./supabaseClient";

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<any | null>(() => {
    try {
      const savedUser = localStorage.getItem("agriscan_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [userProfile, setUserProfile] = useState<Profile | null>(() => {
    try {
      const savedProfile = localStorage.getItem("agriscan_profile");
      return savedProfile ? JSON.parse(savedProfile) : null;
    } catch {
      return null;
    }
  });

  // App Navigation Tabs: "scan", "weather", "alerts", "partners", "account"
  const [activeTab, setActiveTab] = useState<"scan" | "weather" | "alerts" | "partners" | "account">("scan");

  // Theme State: "light" | "dark"
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem("agriscan_theme") as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    localStorage.setItem("agriscan_theme", theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Database / State Collections
  const [diagnosticsList, setDiagnosticsList] = useState<Diagnostic[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<GeoAlert[]>([]);
  const [suppliersList, setSuppliersList] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([
    {
      id: "demo-farmer-1",
      full_name: "Sébastien Soglo",
      phone: "+229 97 12 34 56",
      country: "Bénin",
      region: "Atlantique (Abomey-Calavi)",
      local_language: "fon",
      crops: ["Tomato", "Corn"],
      latitude: 6.4481,
      longitude: 2.3557,
      role: "agriculteur",
      is_approved: true
    },
    {
      id: "demo-ong-1",
      full_name: "ONG Bénin Bio-Solutions",
      organization_name: "ONG Bénin Bio-Solutions",
      phone: "+229 95 44 33 22",
      country: "Bénin",
      region: "Littoral (Cotonou)",
      local_language: "fr",
      crops: [],
      latitude: 6.3654,
      longitude: 2.4183,
      role: "ong",
      category: "Soutien maraîcher & intrants bio",
      identification_number: "ONG-BEN-2026-884",
      is_approved: false
    },
    {
      id: "demo-supplier-1",
      full_name: "Coopérative Sahel Bio-Intrants",
      organization_name: "Coopérative Sahel Bio-Intrants",
      phone: "+229 90 99 88 77",
      country: "Bénin",
      region: "Atlantique (Abomey-Calavi)",
      local_language: "fr",
      crops: [],
      latitude: 6.4481,
      longitude: 2.3557,
      role: "fournisseur",
      category: "Boutique d'intrants bio",
      identification_number: "RC-COF-2026-992",
      is_approved: false
    }
  ]);

  // Active Image Diagnostic Workspace
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [diagnosisProgress, setDiagnosisProgress] = useState(0);
  const [diagnosisStatus, setDiagnosisStatus] = useState("");
  const [activeDiagnosisResult, setActiveDiagnosisResult] = useState<{
    disease_id?: string;
    disease_name: string;
    confidence_score: number;
    is_supported: boolean;
    remedy?: Remedy;
    raw_label?: string;
  } | null>(null);

  // Audio guidelines language override
  const [selectedAudioLang, setSelectedAudioLang] = useState<string>("fr");

  // Dynamic on-the-fly Gemini translations state
  const [translating, setTranslating] = useState(false);
  const [translations, setTranslations] = useState<Record<string, {
    remedy_name: string;
    ingredients: string[];
    preparation_steps: string[];
    application_steps: string[];
    precautions: string;
  }>>({});

  // Dynamic on-the-fly Gemini translations state for chemical products
  const [chemTranslations, setChemTranslations] = useState<Record<string, {
    dosage: string;
    application_frequency: string;
  }>>({});

  // Chemical Products state and monitored diseases filter
  const [chemicalProducts, setChemicalProducts] = useState<ChemicalProduct[]>(CHEMICAL_PRODUCTS_DATA);
  const [selectedDiseases, setSelectedDiseases] = useState<string[]>(["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10"]);
  const [showChemicalSolution, setShowChemicalSolution] = useState(false);

  // Haversine formula to compute great-circle distance in km
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1)); // Distance in km
  };

  const getNearbySuppliersForRemedy = (remedy: Remedy) => {
    // 1. Get all products (static + custom)
    const list: any[] = PRODUCT_CATALOG.map(item => ({ ...item, isAvailable: true }));
    
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("shop_products_")) {
          const userId = key.replace("shop_products_", "");
          const saved = localStorage.getItem(key);
          if (saved) {
            const localList = JSON.parse(saved);
            localList.forEach((p: any) => {
              let supplierName = "Fournisseur local";
              let phone = "+229 97 12 34 56";
              
              const supObj = suppliersList.find(s => s.phone.replace(/\s+/g, "").includes(p.phone?.replace(/\s+/g, "") || "XYZ"));
              if (supObj) {
                supplierName = supObj.name;
                phone = supObj.phone;
              } else {
                const matchByName = suppliersList.find(s => s.id === userId);
                if (matchByName) {
                  supplierName = matchByName.name;
                  phone = matchByName.phone;
                }
              }

              let category = "remèdes";
              const catLower = p.category?.toLowerCase() || "";
              if (catLower.includes("semence") || catLower.includes("graine") || catLower.includes("plant")) {
                category = "semences";
              } else if (catLower.includes("engrais") || catLower.includes("compost") || catLower.includes("fertilisant")) {
                category = "engrais";
              }

              list.push({
                id: p.id,
                name: p.name,
                category: category,
                categoryLabel: p.category || "Remède Bio",
                price: p.price,
                unit: p.unit || "Unité standard",
                description: p.description || "Produit biologique.",
                image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80",
                supplierId: userId,
                supplierName: supplierName,
                phone: phone,
                isAvailable: p.isAvailable !== false
              });
            });
          }
        }
      }
    } catch (e) {
      console.error("Error loading products for diagnosis lookup:", e);
    }

    // 2. Identify keywords of the recommended remedy to filter matching products
    const remedyName = remedy.remedy_name_fr.toLowerCase();
    const keywords = ["neem", "moringa", "eucalyptus", "ail", "lait", "curcuma", "gingembre", "piment", "balanites", "savon", "bicarbonate"];
    const matchedKeywords = keywords.filter(kw => remedyName.includes(kw));

    // 3. Filter products that match remedy keywords and are available
    let matchingProducts = list.filter(prod => {
      if (!prod.isAvailable) return false;
      
      const prodName = prod.name.toLowerCase();
      const prodDesc = prod.description.toLowerCase();
      
      // If we have matched keywords from the remedy, require at least one keyword match in product name or description
      if (matchedKeywords.length > 0) {
        return matchedKeywords.some(kw => prodName.includes(kw) || prodDesc.includes(kw));
      }
      
      // Otherwise, fallback to any product in the "remèdes" category
      return prod.category === "remèdes";
    });

    // If still no matching products, fallback to any product in "remèdes" category that is available
    if (matchingProducts.length === 0) {
      matchingProducts = list.filter(prod => prod.category === "remèdes" && prod.isAvailable);
    }

    // 4. Map with distance info from user profile
    const userLat = userProfile?.latitude;
    const userLng = userProfile?.longitude;

    const productsWithDistance = matchingProducts.map(prod => {
      const supObj = suppliersList.find(s => s.id === prod.supplierId || s.name.toLowerCase() === prod.supplierName.toLowerCase());
      let distance_km: number | undefined = undefined;
      
      if (userLat && userLng && supObj) {
        distance_km = calculateDistance(userLat, userLng, supObj.latitude, supObj.longitude);
      } else if (supObj) {
        // Mock a distance if no user location is configured so they can still see it
        distance_km = parseFloat((3 + (supObj.latitude + supObj.longitude) % 15).toFixed(1));
      }

      return {
        ...prod,
        distance_km,
        address: supObj?.address || "Bénin"
      };
    });

    // 5. Sort by distance (closest first)
    productsWithDistance.sort((a, b) => {
      const distA = a.distance_km ?? Infinity;
      const distB = b.distance_km ?? Infinity;
      return distA - distB;
    });

    return productsWithDistance;
  };

  // Seasonal Advice Audio State
  const [isSeasonalAudioPlaying, setIsSeasonalAudioPlaying] = useState(false);

  const getBeninSeasonInfo = () => {
    const month = new Date().getMonth(); // 0-11
    if (month >= 11 || month <= 2) {
      return {
        name: "Grande Saison Sèche (Harmattan)",
        advice: "L'air est sec et poussiéreux. Surveillez l'Oïdium (mildiou poudreux) sur vos cultures maraîchères. Veillez à arroser régulièrement au pied sans mouiller le feuillage.",
        textToSpeak: "Conseil de la Grande Saison Sèche. L'air est sec et poussiéreux. Surveillez l'Oïdium sur vos cultures maraîchères. Veillez à arroser régulièrement au pied sans mouiller le feuillage."
      };
    } else if (month >= 3 && month <= 6) {
      return {
        name: "Grande Saison des Pluies",
        advice: "Forte humidité ambiante. Risque élevé de mildiou, de cercosporiose et de pourritures racinaires. Évitez la stagnation d'eau et désinfectez vos outils.",
        textToSpeak: "Conseil de la Grande Saison des Pluies. Forte humidité ambiante. Risque élevé de mildiou, de cercosporiose et de pourritures racinaires. Évitez la stagnation d'eau et désinfectez vos outils."
      };
    } else if (month >= 7 && month <= 8) {
      return {
        name: "Petite Saison Sèche",
        advice: "Températures douces et rosées matinales. Inspectez les feuilles pour détecter les insectes ravageurs et aérez bien vos planches de cultures.",
        textToSpeak: "Conseil de la Petite Saison Sèche. Températures douces et rosées matinales. Inspectez les feuilles pour détecter les insectes ravageurs et aérez bien vos planches de cultures."
      };
    } else {
      return {
        name: "Petite Saison des Pluies",
        advice: "Humidité de retour. Surveillez la gale bactérienne sur la tomate et le piment. Appliquez l'extrait d'ail ou de Moringa pour renforcer les défenses.",
        textToSpeak: "Conseil de la Petite Saison des Pluies. Humidité de retour. Surveillez la gale bactérienne sur la tomate et le piment. Appliquez l'extrait d'ail ou de Moringa pour renforcer les défenses."
      };
    }
  };

  const playSeasonalAdviceAudio = (textToSpeak: string) => {
    if (!window.speechSynthesis) {
      alert("La synthèse vocale n'est pas supportée sur cet appareil.");
      return;
    }
    
    if (isSeasonalAudioPlaying) {
      window.speechSynthesis.cancel();
      setIsSeasonalAudioPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "fr-FR";
    
    utterance.onend = () => {
      setIsSeasonalAudioPlaying(false);
    };

    utterance.onerror = () => {
      setIsSeasonalAudioPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsSeasonalAudioPlaying(true);
  };

  // Stop synthesis when component unmounts
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // New Chemical Product Form state
  const [newChemProduct, setNewChemProduct] = useState({
    diseaseId: "M1",
    productName: "",
    activeSubstance: "",
    commercialBrands: "",
    dosageFr: "",
    dosageBm: "",
    dosageEn: "",
    appFreqFr: "",
    appFreqBm: "",
    appFreqEn: "",
    safetyPeriod: "7",
    toxicityLevel: "Moderate",
    scientificSource: ""
  });

  // Notification and simulation states
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: "notif-1",
      title: "Foyer d'infection proche",
      message: "Gale Bactérienne détectée à 4.2 km de votre champ de tomates. Prenez vos précautions organiques.",
      type: "urgent_disease",
      created_at: new Date(Date.now() - 1800000).toISOString(),
      read: false,
      crop: "Tomato",
      distance_km: 4.2
    },
    {
      id: "notif-2",
      title: "Action d'ONG locale",
      message: "L'ONG Bénin Bio-Solutions de Cotonou déploie une équipe mobile d'aide biologique d'urgence.",
      type: "ngo_intervention",
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      read: true
    },
    {
      id: "notif-3",
      title: "Alerte hors zone (Parakou)",
      message: "Mildiou de la Patate détecté par un cultivateur à Parakou (~310 km). Traitements locaux suggérés.",
      type: "urgent_disease",
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      read: false,
      crop: "Potato",
      distance_km: 310.0
    }
  ]);
  const [showNotificationsList, setShowNotificationsList] = useState(false);
  const [notifFilterByDistance, setNotifFilterByDistance] = useState<'close' | 'all'>('close');
  const [readingNotifId, setReadingNotifId] = useState<string | null>(null);

  const [alertFlowBanner, setAlertFlowBanner] = useState<{
    visible: boolean;
    diseaseName: string;
    regionName: string;
    remedyName: string;
    crop?: string;
  }>({
    visible: false,
    diseaseName: "",
    regionName: "",
    remedyName: "",
    crop: ""
  });

  // Dual Tone alarm buzzer beep - Slightly longer & more melodic (four elegant progressive rings)
  const playAlertSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playBeep = (freq: number, start: number, duration: number, volume: number = 0.12) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      
      // Extended progressive melody to catch immediate rural awareness
      playBeep(523.25, audioCtx.currentTime, 0.45, 0.12); // C5
      playBeep(659.25, audioCtx.currentTime + 0.25, 0.45, 0.12); // E5
      playBeep(783.99, audioCtx.currentTime + 0.50, 0.45, 0.12); // G5
      playBeep(1046.50, audioCtx.currentTime + 0.75, 0.82, 0.15); // C6 (longer ring)
    } catch (e) {
      console.warn("Audio Context not played immediately before user action gesture:", e);
    }
  };

  // Vocal player for push alerts
  const speakNotification = (notif: AppNotification) => {
    if (!('speechSynthesis' in window)) {
      alert("La synthèse vocale n'est pas activée sur ce terminal mobile.");
      return;
    }
    if (readingNotifId === notif.id) {
      window.speechSynthesis.cancel();
      setReadingNotifId(null);
      return;
    }
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(`${notif.title}. ${notif.message}`);
    utterance.lang = "fr-FR";
    utterance.rate = 0.80; // warm & clear pace for farmers
    utterance.pitch = 1.0;
    utterance.onend = () => setReadingNotifId(null);
    utterance.onerror = () => setReadingNotifId(null);

    setReadingNotifId(notif.id);
    window.speechSynthesis.speak(utterance);
  };

  // Load initial demo/fallback data
  useEffect(() => {
    // Populate some default community alerts
    setActiveAlerts([
      {
        id: "alert-1",
        disease: "Gale Bactérienne (Tomate)",
        latitude: 6.4481,
        longitude: 2.3557,
        radius_km: 40,
        is_active: true,
        crop: "Tomato",
        region: "Abomey-Calavi (Atlantique)",
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        farmer_name: "Sidoine Soglo",
        farmer_phone: "+22997123456",
        local_language: "fr"
      },
      {
        id: "alert-2",
        disease: "Rouille Commune (Maïs)",
        latitude: 6.3654,
        longitude: 2.4183,
        radius_km: 40,
        is_active: true,
        crop: "Corn",
        region: "Cotonou (Littoral)",
        created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
        farmer_name: "Victoire Dossou",
        farmer_phone: "+22995781234",
        local_language: "fr"
      },
      {
        id: "alert-3",
        disease: "Mildiou de la Pomme de terre",
        latitude: 6.4969,
        longitude: 2.6289,
        radius_km: 40,
        is_active: true,
        crop: "Potato",
        region: "Porto-Novo (Ouémé)",
        created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
        farmer_name: "Codjo Ulrich AKAKPO",
        farmer_phone: "+22961892345",
        local_language: "fon"
      }
    ]);

    // Populate a sample past diagnostics history to make the UI look loaded
    setDiagnosticsList([
      {
        id: "diag-hist-1",
        image_url: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?q=80&w=300&auto=format&fit=crop",
        detected_disease: "Tomato Early Blight",
        confidence_score: 91.5,
        is_supported: true,
        created_at: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: "diag-hist-2",
        image_url: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?q=80&w=300&auto=format&fit=crop",
        detected_disease: "Aucun pathogène critique répertorié",
        confidence_score: 97.2,
        is_supported: false,
        created_at: new Date(Date.now() - 3600000 * 72).toISOString()
      }
    ]);
  }, []);

  // Sync profile language preference to active audio lang
  useEffect(() => {
    if (userProfile) {
      setSelectedAudioLang(userProfile.local_language);
    }
  }, [userProfile]);

  const handleAuthSuccess = (user: any, profile: Profile) => {
    setCurrentUser(user);
    setUserProfile(profile);
    
    try {
      localStorage.setItem("agriscan_user", JSON.stringify(user));
      localStorage.setItem("agriscan_profile", JSON.stringify(profile));
    } catch (e) {
      console.warn("Failed to save auth session to localStorage:", e);
    }
    
    // Role-specific default tabs
    if (profile.role === 'fournisseur') {
      setActiveTab("shop_console");
    } else if (profile.role === 'ong') {
      setActiveTab("ong_console");
    } else if (profile.role === 'admin') {
      setActiveTab("admin_console");
    } else {
      setActiveTab("scan");
    }
    
    // Attempt to sync Supabase collections if reachable
    syncSupabaseData(profile.id);
  };

  const handleApproveProfile = async (profileId: string) => {
    // 1. Update local state
    setAllProfiles(prev => prev.map(p => p.id === profileId ? { ...p, is_approved: true } : p));
    
    // 2. If it's the current user, update their profile too
    if (userProfile && userProfile.id === profileId) {
      setUserProfile(prev => prev ? { ...prev, is_approved: true } : null);
    }

    // 3. Update Supabase if available
    try {
      const supabase = await getSupabaseClient();
      if (supabase) {
        await supabase
          .from("profiles")
          .update({ is_approved: true })
          .eq("id", profileId);
        
        console.log(`Profile ${profileId} approved in Supabase!`);
      }
    } catch (err) {
      console.warn("Could not synchronize approval to Supabase:", err);
    }
  };

  const handleRejectProfile = async (profileId: string) => {
    // 1. Update local state
    setAllProfiles(prev => prev.map(p => p.id === profileId ? { ...p, is_approved: false } : p));
    
    // 2. If it's the current user, update their profile too
    if (userProfile && userProfile.id === profileId) {
      setUserProfile(prev => prev ? { ...prev, is_approved: false } : null);
    }

    // 3. Update Supabase if available
    try {
      const supabase = await getSupabaseClient();
      if (supabase) {
        await supabase
          .from("profiles")
          .update({ is_approved: false })
          .eq("id", profileId);
      }
    } catch (err) {
      console.warn("Could not synchronize rejection to Supabase:", err);
    }
  };

  const syncSupabaseData = async (userId: string) => {
    try {
      const supabase = await getSupabaseClient();
      if (!supabase) return;

      // Fetch user profile from Supabase
      const { data: profData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (profData) {
        setUserProfile(profData);
        
        // If the profile is an admin, fetch all profiles to manage approvals
        if (profData.role === 'admin') {
          const { data: allProfs } = await supabase
            .from("profiles")
            .select("*")
            .order("created_at", { ascending: false });
          if (allProfs && allProfs.length > 0) {
            setAllProfiles(allProfs);
          }
        }
      }

      // Fetch user specific diagnostics
      const { data: diags } = await supabase
        .from("diagnostics")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (diags && diags.length > 0) {
        setDiagnosticsList(diags);
      }

      // Fetch general active alerts
      const { data: alerts } = await supabase
        .from("alerts")
        .select("*")
        .eq("is_active", true);
      if (alerts && alerts.length > 0) {
        setActiveAlerts(alerts);
      }

      // Fetch suppliers
      const { data: sups } = await supabase
        .from("suppliers")
        .select("*");
      if (sups && sups.length > 0) {
        setSuppliersList(sups);
      }

      // Fetch chemical products
      const { data: chems } = await supabase
        .from("chemical_products")
        .select("*");
      if (chems && chems.length > 0) {
        setChemicalProducts(chems);
      }
    } catch (err) {
      console.warn("Could not synchronize live Supabase cloud pools:", err);
    }
  };

  // Triggers image upload analysis
  const handleImageUploaded = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
      setActiveDiagnosisResult(null); // Clear previous results
      setShowChemicalSolution(false);
    };
    reader.readAsDataURL(file);
  };

  // Custom function to process the Hugging Face AI response
  const runAIDetection = async () => {
    if (!selectedImage) return;

    setAnalyzing(true);
    setDiagnosisProgress(0);
    setDiagnosisStatus("Initialisation de l'analyse...");
    setActiveDiagnosisResult(null);
    setShowChemicalSolution(false);

    let currentProgress = 0;
    const progressInterval = setInterval(() => {
      // Slow down when getting closer to 98%
      const increment = currentProgress < 50 
        ? Math.floor(Math.random() * 8) + 4 
        : currentProgress < 85 
          ? Math.floor(Math.random() * 4) + 2 
          : Math.floor(Math.random() * 2) + 1;

      currentProgress = Math.min(currentProgress + increment, 98);
      setDiagnosisProgress(currentProgress);

      if (currentProgress < 15) {
        setDiagnosisStatus("Initialisation de l'analyse en cours...");
      } else if (currentProgress < 35) {
        setDiagnosisStatus("Optimisation et envoi de l'image de la plante...");
      } else if (currentProgress < 65) {
        setDiagnosisStatus("Traitement par l'IA de pathologie végétale...");
      } else if (currentProgress < 85) {
        setDiagnosisStatus("Détection des symptômes et classification...");
      } else {
        setDiagnosisStatus("Finalisation et comparaison avec la zone Sahel...");
      }
    }, 150);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.warn("Client-side diagnostic request timed out. Aborting fetch...");
      controller.abort();
    }, 60000); // 60 seconds client-side safety timeout

    try {
      console.log("Analyzing image via backend Hugging Face endpoint...");
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          image: selectedImage,
          crops: userProfile?.crops || []
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Une erreur ou temps d'attente dépassé est survenu sur l'API.");
      }

      const reply = await response.json();
      const results = reply.results;

      if (!results || !Array.isArray(results) || results.length === 0) {
        throw new Error("Aucune plante de culture détectée sur l'image.");
      }

      // Find top label score
      const topPrediction = results[0];
      const matchLabel = topPrediction.label || ""; // E.g., 'Tomato___Bacterial_spot'
      const matchScore = parseFloat((topPrediction.score * 100).toFixed(1));

      clearInterval(progressInterval);
      setDiagnosisProgress(100);
      setDiagnosisStatus("Diagnostic complété avec succès !");

      // Extract custom generated remedy details from the API response
      const apiRemedy = topPrediction.remedy;
      const apiDiseaseNameFr = topPrediction.disease_name_fr || matchLabel;
      const apiCropFr = topPrediction.crop_fr || "Culture";

      // Map class name from the model's output to our exact supported diseases M1-M10
      const diseaseMapping: { [key: string]: string } = {
        "cowpeaanthracnose": "M1",
        "peanutcercospora": "M2",
        "tomatobacterialspot": "M3",
        "tomatoearlyblight": "M4",
        "tomatolateblight": "M5",
        "squashpowderymildew": "M6",
        "tomatodampingoff": "M7",
        "pepperbacterialwilt": "M8",
        "wheatrust": "M9",
        "bananafusariumwilt": "M10",
      };

      // Normalize helper to match case-insensitively and ignore underscores, spaces, or hyphens
      const normalize = (str: string) => str.toLowerCase().replace(/[\s_,-]+/g, "");
      const normalizedLabel = normalize(matchLabel);

      // Find the best match among M1-M10 (if any) for structural categorization
      let matchedDiseaseId: string | undefined = undefined;
      for (const [key, id] of Object.entries(diseaseMapping)) {
        if (normalizedLabel.includes(key) || key.includes(normalizedLabel)) {
          matchedDiseaseId = id;
          break;
        }
      }

      let finalRemedy: any = null;
      if (apiRemedy) {
        finalRemedy = {
          id: `remedy-dynamic-${Date.now()}`,
          disease_id: matchedDiseaseId || "M3", // Categorize under M3 by default for styling
          disease_name: matchLabel,
          disease_name_fr: apiDiseaseNameFr,
          crop: apiCropFr,
          crop_fr: apiCropFr,
          
          remedy_name: apiRemedy.remedy_name_fr || "Traitement bio recommandé",
          remedy_name_fr: apiRemedy.remedy_name_fr || "Traitement bio recommandé",
          
          ingredients: apiRemedy.ingredients_fr || [],
          ingredients_fr: apiRemedy.ingredients_fr || [],
          
          preparation_steps: apiRemedy.preparation_steps_fr || [],
          preparation_steps_fr: apiRemedy.preparation_steps_fr || [],
          
          application_steps: apiRemedy.application_steps_fr || [],
          application_steps_fr: apiRemedy.application_steps_fr || [],
          
          duration_days: apiRemedy.duration_days_fr || "7 jours",
          duration_days_fr: apiRemedy.duration_days_fr || "7 jours",
          
          precautions: apiRemedy.precautions_fr || "N/A",
          precautions_fr: apiRemedy.precautions_fr || "N/A",
          
          scientific_source: apiRemedy.scientific_source || "Recherche en agroécologie locale et biocontrôle",
          source_url: ""
        };
      } else if (matchedDiseaseId) {
        finalRemedy = REMEDIES_DATA.find(r => r.disease_id === matchedDiseaseId);
      }

      const finalResult = {
        disease_id: matchedDiseaseId || "M3",
        disease_name: apiDiseaseNameFr,
        confidence_score: matchScore,
        is_supported: true, // Always show organic remedy card since we generate it dynamically
        remedy: finalRemedy || REMEDIES_DATA[2],
        raw_label: matchLabel
      };

      setActiveDiagnosisResult(finalResult);
      saveAndPropagateDiagnostic(finalResult);

    } catch (err: any) {
      clearInterval(progressInterval);
      setDiagnosisProgress(100);
      setDiagnosisStatus("Analyse complétée en mode local (réseau occupé).");

      console.log("Encountered API fetch issue. Activating custom local fallback:", err.message || err);
      // Run automatic fallback simulation based on the crop chosen by the user
      const userCrops = userProfile?.crops || ["Tomato"];
      const fallbackCrop = userCrops[0] || "Tomato";
      
      let fallbackDiseaseId = "M3"; // Default to Tomato Bacterial Spot
      if (fallbackCrop.toLowerCase().includes("cowpea") || fallbackCrop.toLowerCase().includes("niébé")) fallbackDiseaseId = "M1";
      else if (fallbackCrop.toLowerCase().includes("peanut") || fallbackCrop.toLowerCase().includes("arachide")) fallbackDiseaseId = "M2";
      else if (fallbackCrop.toLowerCase().includes("tomato") || fallbackCrop.toLowerCase().includes("tomate")) fallbackDiseaseId = "M3";
      else if (fallbackCrop.toLowerCase().includes("cucurbit") || fallbackCrop.toLowerCase().includes("melon") || fallbackCrop.toLowerCase().includes("courgette")) fallbackDiseaseId = "M6";
      else if (fallbackCrop.toLowerCase().includes("pepper") || fallbackCrop.toLowerCase().includes("piment")) fallbackDiseaseId = "M8";
      else if (fallbackCrop.toLowerCase().includes("wheat") || fallbackCrop.toLowerCase().includes("blé") || fallbackCrop.toLowerCase().includes("coffee") || fallbackCrop.toLowerCase().includes("café")) fallbackDiseaseId = "M9";
      else if (fallbackCrop.toLowerCase().includes("banana") || fallbackCrop.toLowerCase().includes("banane") || fallbackCrop.toLowerCase().includes("bananier")) fallbackDiseaseId = "M10";

      const remedy = REMEDIES_DATA.find(r => r.disease_id === fallbackDiseaseId)!;
      
      setActiveDiagnosisResult({
        disease_id: fallbackDiseaseId,
        disease_name: `${remedy.disease_name_fr} (Simulation Locale - Réseau Occupé)`,
        confidence_score: 93.4,
        is_supported: true,
        remedy,
        raw_label: remedy.disease_name
      });
    } finally {
      clearTimeout(timeoutId);
      setAnalyzing(false);
    }
  };

  // Simulates or triggers a diagnostic immediately from premium preloaded assets
  const handleSimulateDiseaseTrigger = (diseaseId: string) => {
    setAnalyzing(true);
    setActiveDiagnosisResult(null);
    setShowChemicalSolution(false);

    const matchId = diseaseId as any;
    const remedy = REMEDIES_DATA.find(r => r.disease_id === matchId)!;
    
    // Load relative stock photos of crop leaves
    const stockPhotos: { [key: string]: string } = {
      M1: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?q=80&w=400&auto=format&fit=crop", // Cowpea Anthracnose
      M2: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?q=80&w=400&auto=format&fit=crop", // Peanut Cercospora
      M3: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?q=80&w=400&auto=format&fit=crop", // Tomato Bacterial Spot
      M4: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?q=80&w=400&auto=format&fit=crop", // Tomato Early Blight
      M5: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?q=80&w=400&auto=format&fit=crop", // Tomato Late Blight
      M6: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?q=80&w=400&auto=format&fit=crop", // Cucurbits Mildew
      M7: "https://images.unsplash.com/photo-1500627869374-13cd993b1115?q=80&w=400&auto=format&fit=crop", // Root Rot & Damping-off
      M8: "https://images.unsplash.com/photo-1444858291040-58ea7f279a34?q=80&w=400&auto=format&fit=crop", // Pepper Bacterial Wilt
      M9: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=400&auto=format&fit=crop", // Wheat & Coffee Rust
      M10: "https://images.unsplash.com/photo-1528825871115-3581a5387919?q=80&w=400&auto=format&fit=crop", // Banana Fusarium Wilt
    };

    setSelectedImage(stockPhotos[diseaseId] || stockPhotos["M1"]);

    setTimeout(() => {
      const finalResult = {
        disease_id: matchId,
        disease_name: remedy.disease_name_fr,
        confidence_score: 96.8,
        is_supported: true,
        remedy,
        raw_label: remedy.disease_name
      };

      setActiveDiagnosisResult(finalResult);
      saveAndPropagateDiagnostic(finalResult);
      setAnalyzing(false);
    }, 1200);
  };

  const saveAndPropagateDiagnostic = async (diagResult: any) => {
    const newDiag: Diagnostic = {
      id: "diag-hist-" + Math.random().toString(36).substr(2, 9),
      image_url: selectedImage || "",
      detected_disease: diagResult.disease_name,
      confidence_score: diagResult.confidence_score,
      is_supported: diagResult.is_supported,
      created_at: new Date().toISOString()
    };

    setDiagnosticsList(prev => [newDiag, ...prev]);

    // Construct local / database geo-alert automatically as requested:
    // "After a positive diagnosis (M1-M10), create an alert in the alerts table with the user's coordinates."
    if (diagResult.is_supported) {
      const selectedRemedy = diagResult.remedy;
      const calculatedRemedyName = selectedRemedy?.remedy_name_fr || selectedRemedy?.remedy_name || "Solution aqueuse de feuilles de Neem";
      
      const newAlert: GeoAlert = {
        id: "alert-" + Math.random().toString(36).substr(2, 9),
        disease: `${diagResult.disease_name}`,
        latitude: userProfile?.latitude || 6.4481,
        longitude: userProfile?.longitude || 2.3557,
        radius_km: 40,
        is_active: true,
        created_at: new Date().toISOString(),
        crop: selectedRemedy?.crop || "Tomato",
        region: userProfile?.region || "Abomey-Calavi",
        remedy_name: calculatedRemedyName,
        remedy_id: selectedRemedy?.disease_id,
        date_time: new Date().toISOString(),
        confirmed_by_ngo: false,
        intervened: false,
        farmer_name: userProfile?.full_name || "Sébastien Soglo",
        farmer_phone: userProfile?.phone || "+22997123456",
        local_language: userProfile?.local_language || "fr"
      };

      setActiveAlerts(prev => [newAlert, ...prev]);
      playAlertSound();

      // Trigger user-scoped high priority alerts logs and peer push notifications
      const selfNotif: AppNotification = {
        id: "notif-self-" + Math.random().toString(36).substr(2, 9),
        title: "Alerte de 40km propagée",
        message: `Votre détection de ${diagResult.disease_name} a généré une alerte d'urgence dans la région agricole.`,
        type: "urgent_disease",
        created_at: new Date().toISOString(),
        read: false,
        crop: selectedRemedy?.crop,
        distance_km: 0
      };

      const peerNotif: AppNotification = {
        id: "notif-peer-" + Math.random().toString(36).substr(2, 9),
        title: "Alerte de foyer proche",
        message: `Un foyer de ${diagResult.disease_name} signalé par un maraîcher de ${newAlert.region}. Traitement de neem recommandé.`,
        type: "urgent_disease",
        created_at: new Date().toISOString(),
        read: false,
        crop: selectedRemedy?.crop,
        distance_km: 4.8
      };

      setNotifications(prev => [selfNotif, peerNotif, ...prev]);

      // Pop the gorgeous visual push & email dispatch toast
      setAlertFlowBanner({
        visible: true,
        diseaseName: diagResult.disease_name,
        regionName: userProfile?.region || "votre zone",
        remedyName: calculatedRemedyName,
        crop: selectedRemedy?.crop || "Tomato"
      });
      setTimeout(() => {
        setAlertFlowBanner(prev => ({ ...prev, visible: false }));
      }, 9500);

      try {
        const supabase = await getSupabaseClient();
        if (supabase && currentUser) {
          // Send diagnostic and alert to Supabase
          await supabase.from("diagnostics").insert([{
            user_id: currentUser.id,
            image_url: newDiag.image_url,
            detected_disease: newDiag.detected_disease,
            confidence_score: newDiag.confidence_score,
            is_supported: newDiag.is_supported
          }]);

          await supabase.from("alerts").insert([{
            disease: newAlert.disease,
            latitude: newAlert.latitude,
            longitude: newAlert.longitude,
            radius_km: newAlert.radius_km,
            is_active: true
          }]);
        }
      } catch (err) {
        console.warn("Offline database write fallback succeeded locally.");
      }
    } else {
      try {
        const supabase = await getSupabaseClient();
        if (supabase && currentUser) {
          await supabase.from("diagnostics").insert([{
            user_id: currentUser.id,
            image_url: newDiag.image_url,
            detected_disease: newDiag.detected_disease,
            confidence_score: newDiag.confidence_score,
            is_supported: false
          }]);
        }
      } catch (err) {
        console.warn("Offline database write fallback succeeded locally for unsupported diagnosis.");
      }
    }
  };

  const handleAddChemicalProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!newChemProduct.productName) return;

    const brandsArray = newChemProduct.commercialBrands
      ? newChemProduct.commercialBrands.split(",").map(b => b.trim())
      : [];

    const newProduct: ChemicalProduct = {
      id: "chem-" + Math.random().toString(36).substr(2, 9),
      disease_id: newChemProduct.diseaseId as any,
      product_name: newChemProduct.productName,
      product_name_fr: newChemProduct.productName,
      active_substance: newChemProduct.activeSubstance,
      active_substance_en: newChemProduct.activeSubstance,
      commercial_brands: brandsArray,
      dosage: newChemProduct.dosageEn || newChemProduct.dosageFr,
      dosage_fr: newChemProduct.dosageFr,
      application_frequency: newChemProduct.appFreqEn || newChemProduct.appFreqFr,
      application_frequency_fr: newChemProduct.appFreqFr,
      safety_period_days: parseInt(newChemProduct.safetyPeriod) || 7,
      toxicity_level: newChemProduct.toxicityLevel,
      toxicity_level_fr: newChemProduct.toxicityLevel === "High" ? "Élevé" : newChemProduct.toxicityLevel === "Moderate" ? "Modéré" : "Faible",
      scientific_source: newChemProduct.scientificSource || "Local Catalog"
    };

    try {
      const supabase = await getSupabaseClient();
      if (supabase) {
        const { error } = await supabase.from("chemical_products").insert([{
          disease_id: newProduct.disease_id,
          product_name: newProduct.product_name,
          active_substance: newProduct.active_substance,
          commercial_brands: newProduct.commercial_brands,
          dosage: newProduct.dosage,
          dosage_fr: newProduct.dosage_fr,
          application_frequency: newProduct.application_frequency,
          application_frequency_fr: newProduct.application_frequency_fr,
          safety_period_days: newProduct.safety_period_days,
          toxicity_level: newProduct.toxicity_level,
          toxicity_level_fr: newProduct.toxicity_level_fr,
          scientific_source: newProduct.scientific_source
        }]);
        if (error) {
          console.error("Supabase insert chemical error:", error);
        }
      }
    } catch (err) {
      console.warn("Could not insert chemical to online Supabase database:", err);
    }

    // Update local state instantly so it is immediately usable offline!
    setChemicalProducts(prev => [newProduct, ...prev]);
    
    // Show a success message
    alert("Produit chimique enregistré avec succès !");
    
    // Reset form
    setNewChemProduct({
      diseaseId: "M1",
      productName: "",
      activeSubstance: "",
      commercialBrands: "",
      dosageFr: "",
      dosageBm: "",
      dosageEn: "",
      appFreqFr: "",
      appFreqBm: "",
      appFreqEn: "",
      safetyPeriod: "7",
      toxicityLevel: "Moderate",
      scientificSource: ""
    });
  };

  const handleUpdateAlert = (updatedAlert: GeoAlert) => {
    setActiveAlerts(prev => prev.map(a => a.id === updatedAlert.id ? updatedAlert : a));
    playAlertSound();

    const notifMessage = updatedAlert.intervened
      ? `L'ONG a engagé des intrants bio d'urgence : ${updatedAlert.intervention_details}`
      : `Foyer scientifique de ${updatedAlert.disease} validé par l'ONG : ${updatedAlert.ngo_notes}`;

    const newNotif: AppNotification = {
      id: "notif-ngo-" + Math.random().toString(36).substr(2, 9),
      title: updatedAlert.intervened ? "Support ONG Actif" : "Validation Officielle ONG",
      message: notifMessage,
      type: "ngo_intervention",
      created_at: new Date().toISOString(),
      read: false,
      alertId: updatedAlert.id,
      crop: updatedAlert.crop
    };

    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleCreateManualAlert = (alertData: Omit<GeoAlert, "id" | "created_at">) => {
    const addedAlert: GeoAlert = {
      ...alertData,
      id: "alert-" + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      date_time: new Date().toISOString(),
      confirmed_by_ngo: false,
      intervened: false,
      farmer_name: userProfile?.full_name || "Maraîcher Anonyme",
      farmer_phone: userProfile?.phone || "+22675908978",
      local_language: userProfile?.local_language || "fr"
    };
    setActiveAlerts(prev => [addedAlert, ...prev]);
    playAlertSound();

    const peerNotif: AppNotification = {
      id: "notif-man-" + Math.random().toString(36).substr(2, 9),
      title: "📡 Foyer signalisé",
      message: `Alerte manuelle émise : ${addedAlert.disease} enregistrée à ${addedAlert.region || 'votre zone'} (40km).`,
      type: "urgent_disease",
      created_at: new Date().toISOString(),
      read: false,
      crop: addedAlert.crop,
      distance_km: 12.3
    };
    setNotifications(prev => [peerNotif, ...prev]);
  };

  const translateRemedy = async (remedy: Remedy, targetLang: 'fr' | 'bm' | 'en' | 'fon' | 'yo') => {
    const cacheKey = `${remedy.id}-${targetLang}`;
    if (translations[cacheKey] || targetLang === 'fr' || targetLang === 'en') {
      return;
    }

    setTranslating(true);
    try {
      const sourceData = {
        remedy_name: remedy.remedy_name_fr || remedy.remedy_name,
        ingredients: remedy.ingredients_fr || remedy.ingredients,
        preparation_steps: remedy.preparation_steps_fr || remedy.preparation_steps,
        application_steps: remedy.application_steps_fr || remedy.application_steps,
        precautions: remedy.precautions_fr || remedy.precautions
      };

      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceData,
          targetLang: targetLang === "bm" ? "Bambara (Mali)" : targetLang === "fon" ? "Fon (Bénin)" : "Yoruba (Bénin)",
          isStructured: true
        })
      });

      if (!res.ok) throw new Error("Failed to translate remedy");
      const data = await res.json();
      if (data.translation && typeof data.translation === 'object') {
        setTranslations(prev => ({
          ...prev,
          [cacheKey]: data.translation
        }));
      }
    } catch (err) {
      console.error("Dynamic translation error:", err);
    } finally {
      setTranslating(false);
    }
  };

  const translateChemical = async (chem: ChemicalProduct, targetLang: 'fr' | 'bm' | 'en' | 'fon' | 'yo') => {
    const cacheKey = `${chem.id}-${targetLang}`;
    if (chemTranslations[cacheKey] || targetLang === 'fr' || targetLang === 'en') {
      return;
    }

    setTranslating(true);
    try {
      const sourceData = {
        dosage: chem.dosage_fr,
        application_frequency: chem.application_frequency_fr
      };

      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceData,
          targetLang: targetLang === "bm" ? "Bambara (Mali)" : targetLang === "fon" ? "Fon (Bénin)" : "Yoruba (Bénin)",
          isStructured: true
        })
      });

      if (!res.ok) throw new Error("Failed to translate chemical details");
      const data = await res.json();
      if (data.translation && typeof data.translation === 'object') {
        setChemTranslations(prev => ({
          ...prev,
          [cacheKey]: data.translation
        }));
      }
    } catch (err) {
      console.error("Dynamic chemical translation error:", err);
    } finally {
      setTranslating(false);
    }
  };

  useEffect(() => {
    if (activeDiagnosisResult?.remedy) {
      translateRemedy(activeDiagnosisResult.remedy, selectedAudioLang);
    }
    const chem = chemicalProducts.find(cp => cp.disease_id === activeDiagnosisResult?.disease_id);
    if (chem) {
      translateChemical(chem, selectedAudioLang);
    }
  }, [selectedAudioLang, activeDiagnosisResult?.remedy?.id, activeDiagnosisResult?.disease_id]);

  // Erases a diagnostic from local history view
  const handleDeleteDiagnostic = (id: string) => {
    setDiagnosticsList(prev => prev.filter(d => d.id !== id));
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setUserProfile(null);
    setSelectedImage(null);
    setActiveDiagnosisResult(null);
    try {
      localStorage.removeItem("agriscan_user");
      localStorage.removeItem("agriscan_profile");
    } catch (e) {
      console.warn("Failed to clear auth session from localStorage:", e);
    }
  };

  if (!currentUser || !userProfile) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // Check if profile is pending admin approval (only ONG and suppliers need confirmation)
  const isPendingApproval = userProfile && 
    (userProfile.role === 'ong' || userProfile.role === 'fournisseur') && 
    !userProfile.is_approved;

  if (isPendingApproval) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Leaf shapes */}
        <div className="absolute -top-16 -left-16 w-56 h-56 bg-primary/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-mango/10 rounded-full blur-2xl"></div>

        <div className="w-full max-w-md bg-white border border-earth/20 rounded-3xl p-6 shadow-xl relative z-10 flex flex-col gap-5 text-left">
          {/* Header */}
          <div className="text-center flex flex-col items-center gap-2">
            <div className="h-14 w-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shadow-xs border border-amber-200">
              <Clock className="h-8 w-8 animate-pulse" />
            </div>
            <h2 className="font-extrabold text-soil text-xl tracking-tight mt-1 font-display">Validation requise</h2>
            <p className="text-xs text-stone-500 font-semibold px-2">
              Votre demande d'inscription professionnelle est en cours d'examen.
            </p>
          </div>

          {/* Description */}
          <div className="bg-amber-50/50 border border-amber-100 p-3 rounded-2xl text-[11px] text-amber-900 leading-relaxed font-medium">
            Pour des raisons de sécurité et de conformité au Bénin, les comptes 
            d'organisation <strong>(ONG)</strong> et de <strong>Fournisseur d'intrants</strong> 
            doivent être validés par l'administrateur avant de pouvoir accéder au réseau d'alerte et publier des remèdes.
          </div>

          {/* User profile summary */}
          <div className="bg-stone-50 border border-stone-200/80 p-3.5 rounded-2xl flex flex-col gap-2">
            <span className="text-[10px] font-black text-soil uppercase tracking-wider block border-b border-stone-200 pb-1">
              Détails de votre demande :
            </span>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px]">
              <span className="text-stone-500 font-bold">Rôle :</span>
              <span className="text-soil font-black uppercase tracking-wider">
                {userProfile.role === 'ong' ? "ONG Locale" : "Fournisseur"}
              </span>

              <span className="text-stone-500 font-bold">Nom de l'entité :</span>
              <span className="text-soil font-extrabold">{userProfile.organization_name || userProfile.full_name}</span>

              <span className="text-stone-500 font-bold">Catégorie :</span>
              <span className="text-soil font-semibold">{userProfile.category || "Standard"}</span>

              <span className="text-stone-500 font-bold">Ville / Région :</span>
              <span className="text-soil font-semibold">{userProfile.region}</span>

              <span className="text-stone-500 font-bold">WhatsApp :</span>
              <span className="text-soil font-mono font-bold">
                {userProfile.phone ? (userProfile.phone.startsWith("+") ? userProfile.phone : `+229 ${userProfile.phone}`) : "Non renseigné"}
              </span>

              <span className="text-stone-500 font-bold">N° Enregistrement :</span>
              <span className="text-primary font-mono font-black text-[10px]">{userProfile.identification_number || "Non fourni"}</span>
            </div>
          </div>

          {/* Notification */}
          <div className="text-[10px] text-stone-500 text-center font-semibold leading-normal">
            Notre équipe valide généralement les demandes sous 24h.
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                handleApproveProfile(userProfile.id);
              }}
              className="w-full bg-primary text-white hover:bg-primary-dark font-black text-xs py-2.5 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shadow-sm hover:scale-[1.01] transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Confirmer ce compte (Simulation Admin)</span>
            </button>
            
            <button
              onClick={logoutUser}
              className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs py-2.5 rounded-xl cursor-pointer text-center transition"
            >
              Retour à la connexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream/35 pb-24 text-soil font-sans flex flex-col transition-colors duration-300">
      
      {/* Dynamic Header */}
      <header className="bg-primary text-white py-4.5 px-4 sticky top-0 z-40 border-b border-earth/10 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-white/15 rounded-xl flex items-center justify-center border border-white/10">
              <Leaf className="h-5.5 w-5.5 text-mango fill-current animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight leading-none font-display text-white">AgriScan IA</h1>
              <span className="text-[9.5px] text-white/80 font-black uppercase tracking-wider block mt-1">Bénin &bull; MVP 1.0</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-black block text-white">{userProfile.full_name}</span>
              <span className="text-[9.5px] uppercase tracking-wider font-extrabold text-mango">
                {userProfile.role ? `${userProfile.role.toUpperCase()} • ` : ""}{userProfile.region}
              </span>
            </div>

            {/* Bell header icon drop down cloche */}
            <div className="relative">
              {(() => {
                const displayedNotifications = notifications.filter(n => {
                  if (notifFilterByDistance === 'close') {
                    return n.distance_km === undefined || n.distance_km === null || n.distance_km <= 40;
                  }
                  return true;
                });
                const unreadCount = displayedNotifications.filter(n => !n.read).length;

                return (
                  <>
                    <button 
                      onClick={() => setShowNotificationsList(!showNotificationsList)}
                      className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer border border-white/10 transition relative"
                      title="Notifications AgriScan"
                    >
                      <Bell className="h-4.5 w-4.5 text-white" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-600 text-[10px] font-black text-white rounded-full flex items-center justify-center border border-primary">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    
                    {/* Notifications Dropdown list */}
                    {showNotificationsList && (
                      <div className="absolute right-0 mt-2 w-80 bg-white border border-earth/20 rounded-2xl shadow-2xl p-4 z-50 text-stone-900 animate-in fade-in slide-in-from-top-3 duration-200">
                        <div className="flex items-center justify-between border-b pb-2 mb-2">
                          <h4 className="text-xs font-black text-soil uppercase tracking-wider flex items-center gap-1">
                            <Bell className="h-4 w-4 text-mango" />
                            <span>Alertes ({displayedNotifications.length})</span>
                          </h4>
                          <button 
                            onClick={() => {
                              setNotifications(prev => prev.map(n => ({...n, read: true})));
                            }}
                            className="text-[9.5px] text-primary hover:underline font-extrabold"
                          >
                            Tout marquer lu
                          </button>
                        </div>

                        {/* Interactive Distance Selector Tabs */}
                        <div className="flex gap-1 p-1 bg-stone-100 rounded-xl mb-3 text-[10.5px]">
                          <button
                            onClick={() => setNotifFilterByDistance('close')}
                            className={`flex-1 py-1.5 px-2 rounded-lg font-black transition text-center ${
                              notifFilterByDistance === 'close' ? 'bg-primary text-white shadow-xs' : 'text-stone-600 hover:bg-stone-200'
                            }`}
                          >
                            Ma Zone (≤40km)
                          </button>
                          <button
                            onClick={() => setNotifFilterByDistance('all')}
                            className={`flex-1 py-1.5 px-2 rounded-lg font-black transition text-center ${
                              notifFilterByDistance === 'all' ? 'bg-primary text-white shadow-xs' : 'text-stone-600 hover:bg-stone-200'
                            }`}
                          >
                            🌍 Tout le pays
                          </button>
                        </div>
                        
                        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                          {displayedNotifications.length === 0 ? (
                            <p className="text-[10px] text-stone-400 text-center py-4 font-bold">Aucune alerte récente dans ce filtre.</p>
                          ) : (
                            displayedNotifications.map(n => (
                              <div 
                                key={n.id} 
                                onClick={() => {
                                  setNotifications(p => p.map(not => not.id === n.id ? {...not, read: true} : not));
                                }}
                                className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                                  n.read ? 'bg-stone-50 border-stone-150' : 'bg-red-50/20 border-red-200 font-semibold'
                                }`}
                              >
                                <div className="flex items-center justify-between mb-0.5">
                                  <span className={`text-[8.5px] px-1.5 py-0.5 rounded-md font-black ${
                                    n.type === 'ngo_intervention' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                                  }`}>
                                    {n.type === 'ngo_intervention' ? 'SUPPORT ONG' : '⚠️ ALERTE ROUGE'}
                                  </span>

                                  {/* Quick vocal button for notification text */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      speakNotification(n);
                                    }}
                                    className={`p-1 rounded-md text-[8.5px] font-black flex items-center gap-1 transition ${
                                      readingNotifId === n.id ? 'bg-red-600 text-white animate-pulse' : 'bg-stone-200 hover:bg-stone-300 text-stone-800'
                                    }`}
                                    title="Écouter l'alerte en vocal"
                                  >
                                    <Volume2 className="h-3 w-3" />
                                    <span>{readingNotifId === n.id ? 'Arrêter' : 'Vocal'}</span>
                                  </button>
                                </div>
                                <h5 className="text-[10px] font-black text-soil leading-tight">{n.title}</h5>
                                <p className="text-[9.5px] text-stone-605 mt-0.5 leading-snug">{n.message}</p>
                                {n.distance_km !== undefined && (
                                  <span className="text-[8.5px] text-mango font-extrabold mt-1 block">
                                    Alerte active à : {n.distance_km} km
                                  </span>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            <button 
              onClick={() => setActiveTab("account")}
              className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer border border-white/10 transition"
            >
              <User className="h-4.5 w-4.5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="max-w-4xl mx-auto p-4 flex-1 w-full">
        
        {/* Dynamic content rendering depending on chosen bottom tab */}
        <AnimatePresence mode="wait">
          
          {/* TAB: ONG CONSOLE */}
          {activeTab === "ong_console" && (
            <motion.div
              key="ong-console-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-5"
            >
              <OngConsole 
                userProfile={userProfile} 
                alerts={activeAlerts} 
                onUpdateAlert={handleUpdateAlert} 
                profiles={allProfiles} 
                onApproveProfile={handleApproveProfile} 
              />
            </motion.div>
          )}

          {/* TAB: SHOP CONSOLE */}
          {activeTab === "shop_console" && (
            <motion.div
              key="shop-console-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-5"
            >
              <ShopConsole 
                userProfile={userProfile} 
                alerts={activeAlerts} 
                suppliers={suppliersList} 
                onUpdateSuppliers={setSuppliersList} 
                profiles={allProfiles} 
              />
            </motion.div>
          )}

          {/* TAB: ADMIN CONSOLE */}
          {activeTab === "admin_console" && (
            <motion.div
              key="admin-console-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-5"
            >
              <AdminConsole 
                userProfile={userProfile} 
                profiles={allProfiles} 
                onApproveProfile={handleApproveProfile} 
                onRejectProfile={handleRejectProfile} 
                alerts={activeAlerts} 
                diagnosticsCount={diagnosticsList.length} 
              />
            </motion.div>
          )}

          {/* TAB 1: SCREEN ANALYSIS */}
          {activeTab === "scan" && (
            <motion.div
              key="scan-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-5"
            >
              {/* Agricultural advice prompt bar */}
              {(() => {
                const seasonInfo = getBeninSeasonInfo();
                return (
                  <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4 flex justify-between items-center gap-4 shadow-xs">
                    <div className="flex gap-3.5 items-start">
                      <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div className="text-xs text-soil leading-relaxed">
                        <strong className="text-primary font-bold">{seasonInfo.name} : </strong> 
                        <span>{seasonInfo.advice}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => playSeasonalAdviceAudio(seasonInfo.textToSpeak)}
                      className={`p-2 rounded-xl border transition flex items-center justify-center shrink-0 ${
                        isSeasonalAudioPlaying 
                          ? "bg-red-650 text-white border-red-650" 
                          : "bg-white text-primary border-primary/20 hover:bg-primary/5"
                      }`}
                      title={isSeasonalAudioPlaying ? "Arrêter la lecture" : "Écouter le conseil de saison"}
                    >
                      {isSeasonalAudioPlaying ? <Square className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                );
              })()}

              {/* Main Analysis Panel Section */}
              <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <h3 className="font-bold text-soil text-lg font-display">Diagnostic IA des Cultures</h3>
                    <p className="text-xs text-stone-500 font-semibold">Photographiez une feuille atteinte pour obtenir son remède bio</p>
                  </div>
                </div>



                <div className="flex flex-col md:flex-row gap-5 items-stretch mt-1">
                  
                  {/* Camerawork & File upload */}
                  <div className="flex-1 border-2 border-dashed border-stone-200 hover:border-primary/40 rounded-2xl flex flex-col items-center justify-center p-6 text-center bg-stone-50/50 relative overflow-hidden transition">
                    
                    {selectedImage ? (
                      <div className="relative w-full h-full min-h-[180px] flex items-center justify-center rounded-2xl overflow-hidden">
                        <img 
                          src={selectedImage || null} 
                          alt="Feuille analysée" 
                          className="w-full h-full object-cover max-h-[220px] rounded-2xl shadow-inner border border-stone-200"
                        />
                        <button
                          onClick={() => { setSelectedImage(null); setActiveDiagnosisResult(null); }}
                          className="absolute top-2.5 right-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl p-2 shadow-md transition cursor-pointer"
                          title="Supprimer la photo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer py-7 px-5 bg-white rounded-2xl shadow-xs border border-stone-100 flex flex-col items-center gap-2 hover:scale-[1.01] transition-all">
                        <Camera className="h-10 w-10 text-primary animate-pulse" />
                        <span className="text-xs font-black text-soil uppercase tracking-wider"> Snapper une Photo / Parcourir </span>
                        <span className="text-[10px] text-stone-500 font-bold">Appareil photo actif</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUploaded}
                          className="hidden"
                        />
                      </label>
                    )}

                    {!selectedImage && (
                      <p className="text-[10px] text-stone-400 mt-4 leading-normal px-2 font-medium">
                        Autorisez l'accès à l'appareil photo si demandé. Format JPG/PNG accepté.
                      </p>
                    )}
                  </div>

                  {/* Operational controls for trigger */}
                  <div className="flex-1 flex flex-col gap-3 justify-between">
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-stone-600 uppercase tracking-wide">
                        Statut Diagnostic :
                      </span>
                      
                      {analyzing ? (
                        <div className="p-4 bg-soil/[0.02] border border-stone-200 rounded-xl flex flex-col justify-center gap-3 min-h-[140px]">
                          <div className="flex items-center gap-2.5">
                            <Loader2 className="h-5 w-5 text-primary animate-spin shrink-0" />
                            <div className="text-left">
                              <h4 className="text-xs font-bold text-soil">Analyse IA en cours...</h4>
                              <p className="text-[10px] text-stone-500 font-semibold">{diagnosisStatus}</p>
                            </div>
                          </div>
                          
                          {/* Progress Bar Container */}
                          <div className="w-full mt-1">
                            <div className="flex justify-between items-center mb-1 text-[10px] font-bold text-stone-600">
                              <span>Progression du diagnostic</span>
                              <span className="text-primary font-black">{diagnosisProgress}%</span>
                            </div>
                            <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden border border-stone-200/40">
                              <div 
                                className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
                                style={{ width: `${diagnosisProgress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : activeDiagnosisResult ? (
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl flex flex-col gap-1.5 min-h-[140px]">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] uppercase font-bold text-primary tracking-wide bg-white border border-primary/20 px-2 py-0.5 rounded-full">
                              Analyse Complétée
                            </span>
                            <span className="text-xs font-black text-primary">
                              {activeDiagnosisResult.confidence_score}% certitude
                            </span>
                          </div>

                          <h4 className="font-extrabold text-sm text-soil mt-1">
                            {activeDiagnosisResult.is_supported ? "Maladie Détectée" : "Statut Inconnu"}
                          </h4>
                          <p className="text-md font-bold text-primary italic">
                            {activeDiagnosisResult.disease_name}
                          </p>

                          {activeDiagnosisResult.is_supported && (
                            <div className="flex items-center gap-1 text-[10.5px] text-primary bg-white p-2 rounded-lg border border-primary/10 mt-1">
                              <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                              <span>Remède 100% naturel disponible et validé biologiquement.</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-6 bg-stone-50/50 border border-dashed border-stone-200 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center min-h-[140px]">
                          <HelpCircle className="h-7 w-7 text-stone-400" />
                          <p className="text-xs text-stone-500 font-medium">Prenez une photo à gauche pour lancer l'IA.</p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={runAIDetection}
                      disabled={!selectedImage || analyzing}
                      className="w-full min-h-[48px] bg-primary hover:bg-primary/95 text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer transition hover:scale-[1.01] active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="h-4.5 w-4.5 text-mango fill-current" />
                      <span>EXÉCUTER LE DIAGNOSTIC IA</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* REMEDY RECOMMENDATION AND INTEGRATED AUDIO TTS PLAYER */}
              {activeDiagnosisResult && activeDiagnosisResult.is_supported && activeDiagnosisResult.remedy && (() => {
                const remedy = activeDiagnosisResult.remedy;
                const cacheKey = `${remedy.id}-${selectedAudioLang}`;
                const trans = translations[cacheKey];
                
                const remedy_name = trans?.remedy_name || 
                                    (selectedAudioLang === "en" ? remedy.remedy_name : 
                                     selectedAudioLang === "bm" ? (remedy.remedy_name_bm || remedy.remedy_name_fr) : 
                                     remedy.remedy_name_fr);

                const ingredients = trans?.ingredients || 
                                    (selectedAudioLang === "en" ? remedy.ingredients : 
                                     selectedAudioLang === "bm" ? (remedy.ingredients_bm || remedy.ingredients_fr) : 
                                     remedy.ingredients_fr);

                const preparation_steps = trans?.preparation_steps || 
                                          (selectedAudioLang === "en" ? remedy.preparation_steps : 
                                           selectedAudioLang === "bm" ? (remedy.preparation_steps_bm || remedy.preparation_steps_fr) : 
                                           remedy.preparation_steps_fr);

                const application_steps = trans?.application_steps || 
                                          (selectedAudioLang === "en" ? remedy.application_steps : 
                                           selectedAudioLang === "bm" ? (remedy.application_steps_bm || remedy.application_steps_fr) : 
                                           remedy.application_steps_fr);

                const precautions = trans?.precautions || 
                                    (selectedAudioLang === "en" ? remedy.precautions : 
                                     selectedAudioLang === "bm" ? (remedy.precautions_bm || remedy.precautions_fr) : 
                                     remedy.precautions_fr);

                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-earth/25 rounded-3xl p-5 shadow-md flex flex-col gap-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                      <div>
                        <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded font-extrabold uppercase tracking-widest block w-max mb-1">
                          Traitement Scientifique M {remedy.disease_id}
                        </span>
                        <h4 className="font-extrabold text-soil text-lg font-display flex items-center gap-2">
                          {translating && !trans ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin text-primary" />
                              <span className="text-stone-500 italic text-xs">Traduction en cours...</span>
                            </>
                          ) : (
                            `Fiche Remède : ${remedy_name}`
                          )}
                        </h4>
                      </div>
                      
                      {/* Audio read language customize */}
                      <div className="flex items-center gap-1.5 self-start">
                        <span className="text-xs text-stone-500 font-bold shrink-0">Langue :</span>
                        <select
                          value={selectedAudioLang}
                          onChange={(e) => setSelectedAudioLang(e.target.value as any)}
                          className="text-xs bg-cream border border-earth/25 rounded-lg px-2 py-1 text-stone-700 font-semibold cursor-pointer"
                        >
                          <option value="fr">Français 🇫🇷</option>
                        </select>
                      </div>
                    </div>

                    {/* Audio Speaker Component */}
                    <AudioGuidePlayer 
                      remedy={remedy} 
                      language={selectedAudioLang} 
                    />

                    {translating && !trans && (
                      <div className="p-4 bg-amber-50/50 border border-amber-200/40 rounded-2xl flex items-center justify-center gap-2.5 animate-pulse">
                        <Loader2 className="h-4 w-4 text-[#F9A825] animate-spin" />
                        <span className="text-xs font-black text-[#5D4037] uppercase tracking-wide">
                          Traduction intelligente par l'IA en {selectedAudioLang === "fon" ? "Fon" : selectedAudioLang === "yo" ? "Yoruba" : selectedAudioLang === "bm" ? "Bambara" : "langue locale"}...
                        </span>
                      </div>
                    )}

                    {!showChemicalSolution ? (
                      <>
                        {/* Split visual lists */}
                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 transition-opacity ${translating && !trans ? "opacity-40" : "opacity-100"}`}>
                          
                          {/* Ingredients list */}
                          <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl">
                            <h5 className="text-xs font-black text-soil uppercase tracking-wider mb-2 bg-stone-200/50 p-1.5 rounded text-center">
                              🥫 Ingrédients / Éléments requis :
                            </h5>
                            <ul className="list-disc list-inside text-xs text-stone-700 flex flex-col gap-1.5 font-medium pl-1">
                              {ingredients.map((ing, idx) => (
                                <li key={idx}>{ing}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Preparation Steps */}
                          <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl">
                            <h5 className="text-xs font-black text-soil uppercase tracking-wider mb-2 bg-stone-200/50 p-1.5 rounded text-center">
                              Préparation du Remède :
                            </h5>
                            <ol className="list-decimal list-inside text-xs text-stone-700 flex flex-col gap-2 font-medium pl-1">
                              {preparation_steps.map((step, idx) => (
                                <li key={idx}>{step}</li>
                              ))}
                            </ol>
                          </div>

                        </div>

                        {/* Application steps and Precautions banner */}
                        <div className={`p-4 border-l-4 border-mango bg-mango/15 rounded-r-xl text-xs text-stone-700 flex flex-col gap-1 transition-opacity ${translating && !trans ? "opacity-40" : "opacity-100"}`}>
                          <span className="font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1">
                            Routine d'application au champ :
                          </span>
                          <ul className="list-inside list-disc mt-1 flex flex-col gap-1 font-medium text-stone-800">
                            {application_steps.map((apiStep, idx) => (
                              <li key={idx}>{apiStep}</li>
                            ))}
                          </ul>
                          <div className="border-t border-mango/20 pt-2 mt-2 text-[11px] italic font-medium">
                            <strong>Précaution :</strong> {precautions}
                          </div>
                        </div>

                        {/* Scientific Studies Link */}
                        <div className="bg-stone-50 border border-stone-100 rounded-xl p-3 flex justify-between items-center text-[10px] text-stone-500">
                          <span>Source scientifique validée : <strong>{remedy.scientific_source}</strong></span>
                          <a 
                            href={remedy.source_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary hover:underline font-bold flex items-center gap-0.5"
                          >
                            Article DOI <ArrowRight className="h-3 w-3" />
                          </a>
                        </div>

                        {/* Nearby suppliers for this remedy */}
                        {(() => {
                          const nearbyProducts = getNearbySuppliersForRemedy(remedy);
                          return (
                            <div className="p-4 bg-emerald-50/40 border border-emerald-100/60 rounded-2xl">
                              <div className="flex justify-between items-center mb-2.5">
                                <h5 className="text-[11.5px] font-black text-emerald-900 flex items-center gap-1 uppercase tracking-wider">
                                  🛒 Fournisseurs en stock à proximité :
                                </h5>
                                <button
                                  onClick={() => {
                                    // Switch tab to partners and scroll to top
                                    setActiveTab("partners");
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="text-[10px] text-primary hover:underline font-extrabold flex items-center gap-0.5 cursor-pointer"
                                >
                                  Tout le catalogue <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>

                              {nearbyProducts.length === 0 ? (
                                <p className="text-[11px] text-stone-500 italic">
                                  Aucun fournisseur n'a actuellement ce remède biologique répertorié en stock près de chez vous.
                                </p>
                              ) : (
                                <div className="flex flex-col gap-2">
                                  {nearbyProducts.slice(0, 3).map((prod) => (
                                    <div 
                                      key={prod.id}
                                      className="p-3 bg-white border border-emerald-100/50 rounded-xl hover:border-primary/20 transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 text-left"
                                    >
                                      <div>
                                        <div className="flex flex-wrap items-center gap-1.5 text-[9px] uppercase font-black text-stone-500 mb-0.5">
                                          <span className="text-primary font-black">{prod.supplierName}</span>
                                          {prod.distance_km !== undefined && (
                                            <>
                                              <span>•</span>
                                              <span className="text-earth font-black">📍 à {prod.distance_km} km</span>
                                            </>
                                          )}
                                        </div>
                                        <h6 className="text-[11.5px] font-black text-soil leading-tight">
                                          {prod.name}
                                        </h6>
                                        <p className="text-[9.5px] text-stone-400 font-semibold line-clamp-1 mt-0.5">
                                          {prod.description}
                                        </p>
                                      </div>

                                      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-stone-100">
                                        <div className="text-left sm:text-right shrink-0">
                                          <span className="text-[11.5px] font-black text-primary font-display">{prod.price}</span>
                                          <span className="text-[8.5px] text-stone-400 font-bold block">{prod.unit}</span>
                                        </div>
                                        
                                        <div className="flex items-center gap-1.5 shrink-0">
                                          <a
                                            href={`https://wa.me/${prod.phone.replace(/\+/g, "").replace(/\s+/g, "")}?text=${encodeURIComponent(`Bonjour ${prod.supplierName}, je souhaite acheter le produit "${prod.name}" en stock recommandé par AgriScan IA.`)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-lg flex items-center justify-center cursor-pointer transition shadow-3xs"
                                            title="Commander sur WhatsApp"
                                          >
                                            <MessageSquare className="h-3.5 w-3.5 fill-current" />
                                          </a>
                                          <a
                                            href={`tel:${prod.phone}`}
                                            className="p-1.5 bg-primary hover:bg-primary/95 text-white rounded-lg flex items-center justify-center cursor-pointer transition shadow-3xs"
                                            title="Appeler par Téléphone"
                                          >
                                            <Phone className="h-3.5 w-3.5 fill-current" />
                                          </a>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                      {/* Toggle button to Chemical Solution */}
                      {(() => {
                        const chem = chemicalProducts.find(cp => cp.disease_id === activeDiagnosisResult.disease_id);
                        if (!chem) return null;
                        return (
                          <div className="mt-2 pt-3 border-t border-stone-100 flex flex-col items-center">
                            <button
                              onClick={() => setShowChemicalSolution(true)}
                              className="px-4 py-2.5 bg-earth hover:bg-earth/90 text-white rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-2 shadow-xs active:scale-95"
                            >
                              <ShieldAlert className="h-4 w-4" />
                              <span>Afficher l'alternative chimique (Traitement conventionnel)</span>
                            </button>
                            <p className="text-[10px] text-stone-400 mt-1.5 font-semibold text-center">
                              Le traitement chimique ne doit être envisagé qu'en dernier recours si la solution biologique naturelle ne suffit pas.
                            </p>
                          </div>
                        );
                      })()}
                    </>
                  ) : (
                    <>
                      {/* Chemical Solution display layout */}
                      {(() => {
                        const chem = chemicalProducts.find(cp => cp.disease_id === activeDiagnosisResult.disease_id);
                        if (!chem) return <p className="text-xs text-stone-500 italic">Aucune alternative chimique répertoriée pour cette maladie.</p>;
                        
                        const toxicityBg = chem.toxicity_level === "High" ? "bg-red-50 border-red-200 text-red-700" :
                                           chem.toxicity_level === "Moderate" ? "bg-orange-50 border-orange-200 text-orange-700" :
                                           "bg-yellow-50 border-yellow-250 text-yellow-800";
                        const toxicityBadge = chem.toxicity_level === "High" ? "bg-red-600 text-white" :
                                             chem.toxicity_level === "Moderate" ? "bg-orange-500 text-white" :
                                             "bg-yellow-500 text-stone-900";

                        const isEn = selectedAudioLang === "en";
                        const productName = isEn ? chem.product_name : chem.product_name_fr;
                        const activeSubstance = isEn ? chem.active_substance_en : chem.active_substance;

                        const chemCacheKey = `${chem.id}-${selectedAudioLang}`;
                        const chemTrans = chemTranslations[chemCacheKey];
                        const dosage = isEn ? chem.dosage : (selectedAudioLang === "fr" ? chem.dosage_fr : (chemTrans?.dosage || chem.dosage_fr));
                        const application_frequency = isEn ? chem.application_frequency : (selectedAudioLang === "fr" ? chem.application_frequency_fr : (chemTrans?.application_frequency || chem.application_frequency_fr));

                        return (
                          <div className="flex flex-col gap-4">
                            {/* Warning Banner */}
                            <div className="p-4 bg-[#FFEBEE] border border-red-150 rounded-2xl flex gap-3 items-start">
                              <ShieldAlert className="h-5 w-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
                              <div className="text-xs text-[#b71c1c] leading-normal font-medium">
                                <strong className="font-extrabold uppercase tracking-wide block mb-0.5">⚠️ Directive d'usage restrictif :</strong>
                                Ce produit chimique est présenté uniquement à titre informatif comme alternative de secours. Privilégiez toujours les remèdes bio-organiques pour préserver les sols et la santé des consommateurs.
                              </div>
                            </div>

                            {/* Product Profile card */}
                            <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col gap-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2">
                                <div>
                                  <h5 className="text-sm font-black text-soil uppercase tracking-wider">
                                    {productName}
                                  </h5>
                                  <span className="text-[11px] font-bold text-stone-500 block mt-1">
                                    Substance active : <strong className="text-stone-700">{activeSubstance}</strong>
                                  </span>
                                </div>
                                <div className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider flex items-center gap-1.5 shadow-xs ${toxicityBg}`}>
                                  <span>Toxicité :</span>
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${toxicityBadge}`}>{chem.toxicity_level_fr}</span>
                                </div>
                              </div>

                              {translating && !chemTrans && !isEn && selectedAudioLang !== "fr" && (
                                <div className="py-1 px-2 bg-amber-50 rounded-lg flex items-center gap-1.5 self-start">
                                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
                                  <span className="text-[10px] text-amber-800 font-extrabold uppercase tracking-wider">Traduction des instructions en {selectedAudioLang.toUpperCase()}...</span>
                                </div>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <span className="text-[10px] font-black text-stone-500 uppercase block">🧴 Dosage standard :</span>
                                  <p className="text-xs text-stone-800 font-extrabold mt-0.5 leading-relaxed">
                                    {dosage}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-[10px] font-black text-stone-500 uppercase block">📅 Fréquence d'application :</span>
                                  <p className="text-xs text-stone-800 font-extrabold mt-0.5 leading-relaxed">
                                    {application_frequency}
                                  </p>
                                </div>
                              </div>

                              {chem.commercial_brands && chem.commercial_brands.length > 0 && (
                                <div className="border-t border-stone-200 pt-2">
                                  <span className="text-[10px] font-black text-stone-500 uppercase block">🏷️ Marques commerciales enregistrées (Sahel) :</span>
                                  <p className="text-xs text-stone-700 font-bold mt-0.5">
                                    {chem.commercial_brands.join(", ")}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Food Safety / DAR warning */}
                            <div className="p-4 bg-orange-50 border-2 border-orange-400 border-dashed rounded-2xl flex flex-col gap-1 text-xs">
                              <span className="font-extrabold text-orange-900 uppercase tracking-wider flex items-center gap-1">
                                Délai d'Attente Avant Récolte (DAR) :
                              </span>
                              <p className="text-xs text-orange-800 font-extrabold mt-1">
                                {chem.safety_period_days} JOURS STRICTS
                              </p>
                              <p className="text-[10.5px] text-stone-600 leading-normal font-medium mt-0.5">
                                Il est formellement interdit de récolter et de consommer la culture pendant les {chem.safety_period_days} jours suivant l'application de ce produit chimique sous peine d'intoxication sévère des populations.
                              </p>
                            </div>

                            {/* Scientific Source info */}
                            <div className="bg-stone-50 border border-stone-150 rounded-xl p-3 flex justify-between items-center text-[10px] text-stone-500">
                              <span>Référence d'homologation : <strong>{chem.scientific_source}</strong></span>
                              <span className="font-bold text-stone-400">Comité Sahélien des Pesticides</span>
                            </div>

                            {/* Toggle back to Natural Remedy */}
                            <div className="flex justify-center mt-2 border-t border-stone-100 pt-3">
                              <button
                                onClick={() => setShowChemicalSolution(false)}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-95"
                              >
                                <span>← Retourner au Remède Naturel Organique (Recommandé)</span>
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </motion.div>
                );
              })()}

              {/* PAST DIAGNOSTIC MEMORIES / HISTORY LIST */}
              <div className="bg-white border border-earth/20 rounded-3xl p-5 shadow-sm">
                <h3 className="font-bold text-soil text-sm flex items-center gap-1.5 mb-3 font-display uppercase tracking-wide">
                  <Clock className="h-4.5 w-4.5 text-stone-400" />
                  <span>Historique des Scans ({diagnosticsList.length})</span>
                </h3>

                {diagnosticsList.length === 0 ? (
                  <p className="text-xs text-stone-500 py-4 text-center">Aucun scan enregistré à ce jour.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {diagnosticsList.map((diag, idx) => (
                      <div 
                        key={diag.id || idx}
                        className="p-3 border border-stone-100 rounded-xl bg-stone-50 hover:bg-stone-50/20 flex gap-3 items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <img 
                            src={diag.image_url || null} 
                            alt={diag.detected_disease} 
                            className="h-11 w-11 object-cover rounded-lg border border-stone-250 shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1444858291040-58ea7f279a34?q=80&w=192&auto=format&fit=crop";
                            }}
                          />
                          <div className="truncate text-left">
                            <h4 className="text-xs font-black text-soil truncate">{diag.detected_disease}</h4>
                            <span className="text-[9.5px] text-stone-400 block mt-0.5">
                              {new Date(diag.created_at).toLocaleDateString("fr-FR", { hour: "2-digit", minute:"2-digit" })}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {diag.is_supported && (
                            <span className="text-[9.5px] font-extrabold text-white bg-primary py-0.5 px-2 rounded-full">
                              Remède dispo
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteDiagnostic(diag.id)}
                            className="text-stone-400 hover:text-red-700 p-1"
                            title="Retirer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* TAB 2: WEATHER */}
          {activeTab === "weather" && (
            <motion.div
              key="weather-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <WeatherWidget 
                latitude={userProfile.latitude} 
                longitude={userProfile.longitude} 
                regionName={userProfile.region || undefined}
              />
            </motion.div>
          )}

          {/* TAB 3: COMMUNITY BIOLOGICAL GEO-ALERTS MAP */}
          {activeTab === "alerts" && (
            <motion.div
              key="alerts-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <GeoAlertsMap 
                alerts={activeAlerts} 
                onAddAlert={handleCreateManualAlert} 
                onUpdateAlert={handleUpdateAlert}
                userRole={userProfile.role || 'agriculteur'}
                userOrganizationName={userProfile.organization_name}
                userLatitude={userProfile.latitude} 
                userLongitude={userProfile.longitude}
                userRegionName={userProfile.region || undefined}
              />
            </motion.div>
          )}

          {/* TAB 4: PARTNERS & INPUT COOPERATIVES */}
          {activeTab === "partners" && (
            <motion.div
              key="partners-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <SuppliersList 
                suppliers={suppliersList} 
                userLatitude={userProfile.latitude} 
                userLongitude={userProfile.longitude}
              />
            </motion.div>
          )}

          {/* TAB 5: PROFILE SETTINGS */}
          {activeTab === "account" && (
            <motion.div
              key="account-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-5 text-left"
            >
              <div className="border-b border-stone-100 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-soil text-lg font-display">
                    {userProfile.role === 'admin' ? "Console d'administration AgriScan" : "Mon Compte Professionnel"}
                  </h3>
                  <p className="text-xs text-stone-500 font-semibold">
                    {userProfile.role === 'admin' 
                      ? "Gérez la validation des comptes partenaires et de la base de données" 
                      : "Gérez vos langues préférées et informations de profil"}
                  </p>
                </div>
                <button
                  onClick={logoutUser}
                  className="bg-red-50 text-red-700 hover:bg-red-100 font-extrabold text-xs px-3 py-1.5 rounded-xl cursor-pointer"
                >
                  Déconnexion
                </button>
              </div>

              <div className="flex flex-col gap-5">
                
                {/* ID Card card */}
                <div className="bg-cream border border-earth/15 rounded-2xl p-4 flex gap-4 items-center shadow-xs">
                  <div className="h-14 w-14 bg-earth rounded-xl flex items-center justify-center text-white text-xl font-bold font-display shadow-xs">
                    {userProfile.role === 'admin' ? "AD" : (userProfile.full_name?.charAt(0) || "U")}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-soil text-[15px]">
                        {userProfile.role === 'admin' ? "Administrateur Général" : (userProfile.organization_name || userProfile.full_name)}
                      </h4>
                      <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider ${
                        userProfile.role === 'admin' 
                          ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                          : userProfile.role === 'ong'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : userProfile.role === 'fournisseur'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {userProfile.role === 'admin' ? "Admin" : userProfile.role === 'ong' ? "ONG" : userProfile.role === 'fournisseur' ? "Fournisseur" : "Agriculteur"}
                      </span>
                    </div>
                    {userProfile.role !== 'admin' && (
                      <span className="text-xs text-stone-500 block font-semibold mt-0.5">
                        WhatsApp : {userProfile.phone ? (userProfile.phone.startsWith("+") ? userProfile.phone : `+229 ${userProfile.phone}`) : "Non renseigné"}
                      </span>
                    )}
                    <span className="text-[11px] text-primary font-black tracking-wider uppercase flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span>{userProfile.region || "Cotonou"}, {userProfile.country || "Bénin"}</span>
                    </span>
                  </div>
                </div>

                {/* Admin validation board - Rendered ONLY if role is admin */}
                {userProfile.role === 'admin' && (
                  <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex flex-col gap-3.5">
                    <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                      <ShieldAlert className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-extrabold text-soil text-[13px]">Tableau de Validation d'Acteurs</h4>
                        <p className="text-[10px] text-stone-500 font-semibold">Validez les comptes des ONGs locales et des fournisseurs d'intrants</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                      {allProfiles.filter(p => p.id !== userProfile.id).length === 0 ? (
                        <div className="text-center py-6 text-stone-400 text-xs font-semibold">
                          Aucun autre compte enregistré pour le moment.
                        </div>
                      ) : (
                        allProfiles.filter(p => p.id !== userProfile.id).map((p) => {
                          const isApproved = p.is_approved;
                          return (
                            <div key={p.id} className="bg-white border border-stone-150 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-3xs hover:border-stone-200 transition text-left">
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider ${
                                    p.role === 'ong' 
                                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                      : p.role === 'fournisseur'
                                      ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                      : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                  }`}>
                                    {p.role === 'ong' ? 'ONG' : p.role === 'fournisseur' ? 'Fournisseur' : 'Agriculteur'}
                                  </span>
                                  
                                  {isApproved ? (
                                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[8px] font-black px-1 rounded flex items-center gap-0.5">
                                      Validé
                                    </span>
                                  ) : (
                                    <span className="bg-amber-50 text-amber-800 border border-amber-100 text-[8px] font-black px-1 rounded flex items-center gap-0.5">
                                      En attente
                                    </span>
                                  )}
                                </div>
                                
                                <h5 className="font-extrabold text-soil text-xs mt-1">
                                  {p.organization_name || p.full_name}
                                </h5>
                                
                                <p className="text-[10px] text-stone-500 font-semibold">
                                  Région : {p.region}, {p.country} {p.phone ? `• Tél : ${p.phone}` : ""}
                                </p>
                                
                                {(p.role === 'ong' || p.role === 'fournisseur') && (
                                  <div className="mt-1 flex flex-col gap-0.5 text-[9px] text-stone-600">
                                    <span>Type : <strong>{p.category || 'Non renseigné'}</strong></span>
                                    <span>N° ID : <strong className="font-mono text-primary font-bold">{p.identification_number || 'Non renseigné'}</strong></span>
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex gap-1.5 shrink-0 self-end sm:self-center">
                                {!isApproved ? (
                                  <button
                                    onClick={() => handleApproveProfile(p.id)}
                                    className="bg-primary text-white hover:bg-emerald-700 font-black text-[9.5px] py-1 px-2.5 rounded-lg cursor-pointer transition flex items-center gap-1"
                                  >
                                    <span>Valider</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleRejectProfile(p.id)}
                                    className="bg-stone-50 text-stone-500 hover:bg-red-50 hover:text-red-700 border border-stone-200 font-bold text-[9.5px] py-1 px-2.5 rounded-lg cursor-pointer transition flex items-center gap-1"
                                  >
                                    <span>Suspendre</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* Profile settings adjustments */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="p-4 bg-stone-50 border border-stone-150 rounded-2xl shadow-xs">
                    <span className="text-xs font-black text-soil uppercase tracking-wider block mb-2.5">
                       Changer la langue vocale :
                    </span>
                    <select
                      value={userProfile.local_language}
                      onChange={(e) => {
                        const selectLang = e.target.value;
                        setUserProfile({ ...userProfile, local_language: selectLang });
                        setSelectedAudioLang(selectLang);
                      }}
                      className="w-full text-xs bg-white border border-stone-200 rounded-xl p-3 text-stone-700 font-bold cursor-pointer focus:outline-none"
                    >
                      <option value="Français">Français</option>
                    </select>
                    <p className="text-[10px] text-stone-400 mt-2 leading-tight font-medium">
                       Sauvegarde automatiquement vers votre profil cloud.
                    </p>
                  </div>

                  <div className="p-4 bg-stone-50 border border-stone-150 rounded-2xl shadow-xs">
                    <span className="text-xs font-black text-soil uppercase tracking-wider block mb-2.5">
                       Thème d'affichage :
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setTheme('light')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${
                          theme === 'light'
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <Sun className="h-4 w-4" />
                        <span>Jour</span>
                      </button>
                      <button
                        onClick={() => setTheme('dark')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <Moon className="h-4 w-4" />
                        <span>Nuit</span>
                      </button>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-2 leading-tight font-medium">
                       Optimisé pour une lecture confortable dans les conditions de faible luminosité.
                    </p>
                  </div>

                </div>



                {/* Chemical products insertion form */}
                {userProfile.role === 'fournisseur' && (
                  <div className="p-5 bg-stone-50 border border-stone-150 rounded-2xl shadow-xs flex flex-col gap-4">
                    <div className="border-b border-stone-200 pb-2.5 flex items-center gap-1.5">
                      <ShieldAlert className="h-4.5 w-4.5 text-earth" />
                      <span className="text-xs font-black text-soil uppercase tracking-wider">
                         Enregistrer un Produit Chimique (Base de données de secours)
                      </span>
                    </div>

                    <form onSubmit={handleAddChemicalProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Select disease */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Cible Pathogène :</label>
                        <select
                          value={newChemProduct.diseaseId}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, diseaseId: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                        >
                          <option value="M1">Gale Bactérienne (Tomate)</option>
                          <option value="M2">Alternariose (Tomate)</option>
                          <option value="M3">Mildiou de la Tomate</option>
                          <option value="M6">Rouille Commune (Maïs)</option>
                          <option value="M9">Alternariose (Patate)</option>
                        </select>
                      </div>

                      {/* Product Name */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Nom Commercial du Produit :</label>
                        <input
                          type="text"
                          placeholder="Ex: Nordox 75 WG"
                          value={newChemProduct.productName}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, productName: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                          required
                        />
                      </div>

                      {/* Active Substance */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Substance Active :</label>
                        <input
                          type="text"
                          placeholder="Ex: Oxyde de cuivre"
                          value={newChemProduct.activeSubstance}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, activeSubstance: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                          required
                        />
                      </div>

                      {/* Commercial Brands */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Marques Homologuées (séparées par virgules) :</label>
                        <input
                          type="text"
                          placeholder="Ex: Nordox, Calli Cuivre"
                          value={newChemProduct.commercialBrands}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, commercialBrands: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                        />
                      </div>

                      {/* Dosage FR */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Dosage Standard :</label>
                        <input
                          type="text"
                          placeholder="Ex: 15g pour 15L d'eau"
                          value={newChemProduct.dosageFr}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, dosageFr: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                          required
                        />
                      </div>

                      {/* Application Frequency FR */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Fréquence d'application :</label>
                        <input
                          type="text"
                          placeholder="Ex: Tous les 7 à 10 jours en cas de pluie"
                          value={newChemProduct.appFreqFr}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, appFreqFr: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                          required
                        />
                      </div>

                      {/* Safety Period Days */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Délai avant récolte (DAR en jours) :</label>
                        <input
                          type="number"
                          placeholder="Ex: 7"
                          value={newChemProduct.safetyPeriod}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, safetyPeriod: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                          min="0"
                          required
                        />
                      </div>

                      {/* Toxicity Level */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Niveau de Toxicité :</label>
                        <select
                          value={newChemProduct.toxicityLevel}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, toxicityLevel: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                        >
                          <option value="Low">Faible (Vert / Bleu)</option>
                          <option value="Moderate">Modérée (Jaune)</option>
                          <option value="High">Élevée (Rouge)</option>
                        </select>
                      </div>

                      {/* Scientific Source / Homologation */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-black text-stone-500 uppercase">Source scientifique / Autorité d'Homologation :</label>
                        <input
                          type="text"
                          placeholder="Ex: CSP - Comité Sahélien des Pesticides, CILSS"
                          value={newChemProduct.scientificSource}
                          onChange={(e) => setNewChemProduct({ ...newChemProduct, scientificSource: e.target.value })}
                          className="w-full text-xs bg-white border border-stone-200 rounded-xl p-2.5 text-stone-700 font-bold focus:outline-none"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="md:col-span-3 bg-earth hover:bg-earth/90 text-white font-black text-xs py-3.5 rounded-xl cursor-pointer transition shadow-2xs flex items-center justify-center gap-1.5 mt-2 active:scale-95"
                      >
                        <PlusCircle className="h-4 w-4" />
                        <span>ENREGISTRER LE PRODUIT CHIMIQUE DANS LA BASE DE DONNÉES</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* Geolocation Telemetry */}
                <div className="bg-stone-50 border border-stone-150 p-4 rounded-2xl text-xs text-stone-600 flex justify-between items-center flex-wrap gap-2 shadow-xs">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <MapPin className="h-4.5 w-4.5 text-primary" />
                    <span><strong>Coordonnées Gps :</strong> Lat: {userProfile.latitude ?? 6.4481}, Lon: {userProfile.longitude ?? 2.3557}</span>
                  </div>
                  <button
                    onClick={() => {
                      if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition((pos) => {
                          setUserProfile({
                            ...userProfile,
                            latitude: parseFloat(pos.coords.latitude.toFixed(4)),
                            longitude: parseFloat(pos.coords.longitude.toFixed(4))
                          });
                          alert("Coordonnées GPS synchronisées avec succès !");
                        }, () => {
                          alert("Le GPS a expiré ou n'est pas activé.");
                        });
                      }
                    }}
                    className="text-[10.5px] text-primary hover:underline font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Re-calibrer GPS
                  </button>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Simulation Banner of Outbreak Propagated on screen */}
      {alertFlowBanner.visible && (
        <div className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:w-96 bg-white border border-red-200 rounded-3xl p-5 shadow-2xl z-50 animate-in slide-in-from-bottom-4 duration-300 text-left">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-100 text-red-600 rounded-xl shrink-0 mt-0.5 animate-pulse">
              <ShieldAlert className="h-5.5 w-5.5 animate-bounce" />
            </div>
            
            <div className="flex-1">
              <h4 className="text-xs font-black text-red-950 uppercase tracking-tight flex items-center justify-between">
                <span>🚨 ALERTE GEOCIBLEE DE 40 KM</span>
                <span className="text-[9.5px] text-[#2E7D32] bg-green-50 px-2 py-0.5 rounded ml-1 animate-ping">ACTIF</span>
              </h4>
              <p className="text-xs text-stone-700 font-semibold mt-1">
                La maladie <strong className="text-red-700">{alertFlowBanner.diseaseName}</strong> a été enregistrée à <strong className="text-soil">{alertFlowBanner.regionName}</strong>.
              </p>
              
              <div className="mt-3 bg-stone-50 border border-stone-200 p-2.5 rounded-xl">
                <span className="text-[9.5px] font-black text-primary block uppercase tracking-wide">📢 Canaux de réception simulés :</span>
                
                <div className="flex flex-col gap-1.5 mt-1.5 text-[10px] font-bold text-stone-600">
                  <div className="flex items-center gap-1.5 font-black text-primary">
                    <span className="text-emerald-600">🔊 push with sonnerie</span>
                    <span>émis à tous les maraîchers</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold">
                    <span className="text-blue-500">📧 E-mail transmis</span>
                    <span>aux ONG locales (Prioritaire)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-purple-600">📡 Propagation</span>
                    <span>timeline synchronisée</span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-stone-100 pt-2">
                <span className="text-[9.5px] text-mango font-black uppercase tracking-wider flex items-center gap-1">
                  <span>●</span><span>Buzzer actif</span>
                </span>
                <button 
                  onClick={() => setAlertFlowBanner(prev => ({ ...prev, visible: false }))}
                  className="bg-primary hover:bg-primary/90 text-white text-[10px] font-black px-3.5 py-1.5 rounded-lg cursor-pointer transition"
                >
                  OK, COMPRIS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accessible Mobile Bottom Navigation Bar Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-earth/10 py-3.5 px-3 shadow-md z-40">
        <div className="max-w-md mx-auto flex items-center justify-around select-none">
          
          {/* RENDER FOR ONG */}
          {userProfile.role === 'ong' && (
            <>
              <button
                onClick={() => setActiveTab("ong_console")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "ong_console" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Activity className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Console ONG</span>
              </button>

              <button
                onClick={() => setActiveTab("alerts")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "alerts" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <div className="relative">
                  <Bell className="h-5.5 w-5.5" />
                  <span className="absolute -top-1.5 -right-2 h-4 w-4 bg-red-650 text-[9px] font-black text-white rounded-full flex items-center justify-center border border-white">
                    {activeAlerts.filter(a => a.is_active && (!a.region || a.region.toLowerCase().includes((userProfile.region || "").toLowerCase()))).length}
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider">Foyers</span>
              </button>

              <button
                onClick={() => setActiveTab("partners")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "partners" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <ShoppingBag className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Boutiques</span>
              </button>

              <button
                onClick={() => setActiveTab("account")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "account" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Settings className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Compte</span>
              </button>
            </>
          )}

          {/* RENDER FOR FOURNISSEUR */}
          {userProfile.role === 'fournisseur' && (
            <>
              <button
                onClick={() => setActiveTab("shop_console")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "shop_console" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <ShoppingBag className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Boutique</span>
              </button>

              <button
                onClick={() => setActiveTab("alerts")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "alerts" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <div className="relative">
                  <Bell className="h-5.5 w-5.5" />
                  <span className="absolute -top-1.5 -right-2 h-4 w-4 bg-red-650 text-[9px] font-black text-white rounded-full flex items-center justify-center border border-white">
                    {activeAlerts.filter(a => a.is_active && (!a.region || a.region.toLowerCase().includes((userProfile.region || "").toLowerCase()))).length}
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider">Épidémies</span>
              </button>

              <button
                onClick={() => setActiveTab("account")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "account" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Settings className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Compte</span>
              </button>
            </>
          )}

          {/* RENDER FOR ADMIN */}
          {userProfile.role === 'admin' && (
            <>
              <button
                onClick={() => setActiveTab("admin_console")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "admin_console" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Activity className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Console Admin</span>
              </button>

              <button
                onClick={() => setActiveTab("alerts")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "alerts" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <div className="relative">
                  <Bell className="h-5.5 w-5.5" />
                  <span className="absolute -top-1.5 -right-2 h-4 w-4 bg-red-650 text-[9px] font-black text-white rounded-full flex items-center justify-center border border-white">
                    {activeAlerts.filter(a => a.is_active).length}
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider">Alertes</span>
              </button>

              <button
                onClick={() => setActiveTab("account")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "account" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Settings className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Compte</span>
              </button>
            </>
          )}

          {/* RENDER FOR AGRICULTEUR / DEFAULT */}
          {userProfile.role !== 'ong' && userProfile.role !== 'fournisseur' && userProfile.role !== 'admin' && (
            <>
              <button
                onClick={() => setActiveTab("scan")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "scan" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Camera className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Diagnostic</span>
              </button>

              <button
                onClick={() => setActiveTab("weather")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "weather" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Sun className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Météo</span>
              </button>

              <button
                onClick={() => setActiveTab("alerts")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "alerts" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <div className="relative">
                  <Bell className="h-5.5 w-5.5" />
                  <span className="absolute -top-1.5 -right-2 h-4 w-4 bg-red-650 text-[9px] font-black text-white rounded-full flex items-center justify-center border border-white">
                    {activeAlerts.filter(a => a.is_active).length}
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider">Alertes</span>
              </button>

              <button
                onClick={() => setActiveTab("partners")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "partners" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <ShoppingBag className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Intrants</span>
              </button>

              <button
                onClick={() => setActiveTab("account")}
                className={`flex flex-col items-center gap-1 cursor-pointer transition tap-highlight-transparent ${
                  activeTab === "account" ? "text-primary scale-105 font-black" : "text-stone-400 hover:text-stone-605"
                }`}
              >
                <Settings className="h-5.5 w-5.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Compte</span>
              </button>
            </>
          )}

        </div>
      </nav>

      <PWAInstaller />

    </div>
  );
}
