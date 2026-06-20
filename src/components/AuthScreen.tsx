import { useState, FormEvent } from "react";
import { Shield, Key, Mail, User, Phone, Map, Globe, Loader2, Leaf, Sparkles, Building, Briefcase } from "lucide-react";
import { getSupabaseClient } from "../supabaseClient";
import { Profile } from "../types";

interface AuthScreenProps {
  onAuthSuccess: (user: any, profile: Profile) => void;
}

const REGIONS_BY_COUNTRY: Record<string, string[]> = {
  "Bénin": [
    "Atlantique (Abomey-Calavi)",
    "Littoral (Cotonou)",
    "Ouémé (Porto-Novo)",
    "Borgou (Parakou)",
    "Zou (Abomey)",
    "Donga (Djougou)",
    "Atacora (Natitingou)"
  ],
  "Burkina Faso": [
    "Centre (Ouagadougou)",
    "Centre-Ouest (Koudougou)",
    "Hauts-Bassins (Bobo-Dioulasso)",
    "Nord (Ouahigouya)"
  ],
  "Mali": [
    "Bamako",
    "Sikasso",
    "Ségou",
    "Mopti"
  ],
  "Togo": [
    "Maritime (Lomé)",
    "Plateaux (Atakpamé)",
    "Centrale (Sokodé)"
  ]
};

const REGION_COORDS: Record<string, { lat: number; lon: number }> = {
  // Benin
  "Atlantique (Abomey-Calavi)": { lat: 6.4481, lon: 2.3557 },
  "Littoral (Cotonou)": { lat: 6.3654, lon: 2.4183 },
  "Ouémé (Porto-Novo)": { lat: 6.4969, lon: 2.6289 },
  "Borgou (Parakou)": { lat: 9.3372, lon: 2.6303 },
  "Zou (Abomey)": { lat: 7.1856, lon: 2.0519 },
  "Donga (Djougou)": { lat: 9.7085, lon: 1.6661 },
  "Atacora (Natitingou)": { lat: 10.3023, lon: 1.3756 },
  // Burkina
  "Centre (Ouagadougou)": { lat: 12.3714, lon: -1.5197 },
  "Centre-Ouest (Koudougou)": { lat: 12.2531, lon: -2.3619 },
  "Hauts-Bassins (Bobo-Dioulasso)": { lat: 11.1813, lon: -4.2959 },
  "Nord (Ouahigouya)": { lat: 13.5794, lon: -2.4214 },
  // Mali
  "Bamako": { lat: 12.6272, lon: -7.9953 },
  // Togo
  "Maritime (Lomé)": { lat: 6.1375, lon: 1.2125 }
};

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Bénin");
  const [region, setRegion] = useState("Atlantique (Abomey-Calavi)");
  const [language, setLanguage] = useState<'fr' | 'bm' | 'en' | 'fon' | 'yo'>("fr");
  const [selectedCrops, setSelectedCrops] = useState<string[]>(["Tomato", "Potato"]);
  
  // New Role Fields
  const [role, setRole] = useState<'agriculteur' | 'ong' | 'admin'>("agriculteur");
  const [organizationName, setOrganizationName] = useState("");

  const handleCropsToggle = (crop: string) => {
    if (selectedCrops.includes(crop)) {
      setSelectedCrops(selectedCrops.filter((c) => c !== crop));
    } else {
      setSelectedCrops([...selectedCrops, crop]);
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const supabase = await getSupabaseClient();
      
      if (!supabase) {
        throw new Error("Supabase n'est pas encore configuré. Veuillez utiliser l'Accès Invité.");
      }

      if (isRegistering) {
        // 1. Sign Up in Supabase Auth
        const { data: authData, error: authErr } = await supabase.auth.signUp({
          email,
          password,
        });

        if (authErr) throw authErr;
        if (!authData.user) throw new Error("Inscription échouée inexplicablement.");

        // Coordinates lookup for the selected region
        const coords = REGION_COORDS[region] || { lat: 6.4481, lon: 2.3557 };

        // 2. Create User Profile
        const profilePayload: Profile = {
          id: authData.user.id,
          full_name: fullName || (role === 'ong' ? organizationName : "Utilisateur Anonyme"),
          phone: phone || null,
          country,
          region,
          local_language: language,
          crops: selectedCrops,
          latitude: coords.lat,
          longitude: coords.lon,
          role,
          organization_name: role === 'ong' ? (organizationName || "ONG Agricole Locale") : null
        };

        const { error: profErr } = await supabase
          .from("profiles")
          .insert([profilePayload]);

        if (profErr) {
          console.warn("Could not insert profile into cloud database. Seeding locally:", profErr);
        }

        setSuccessMsg("Inscription réussie ! Connexion automatique en cours...");
        setTimeout(() => {
          onAuthSuccess(authData.user, profilePayload);
        }, 1500);

      } else {
        // Sign In
        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (authErr) throw authErr;
        if (!authData.user) throw new Error("Connexion échouée.");

        // Fetch User Profile
        const { data: profData, error: profErr } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authData.user.id)
          .single();

        let finalProfile: Profile = profData || {
          id: authData.user.id,
          full_name: email.split("@")[0],
          phone: null,
          country: "Bénin",
          region: "Atlantique (Abomey-Calavi)",
          local_language: "fr",
          crops: ["Tomato", "Corn"],
          latitude: 6.4481,
          longitude: 2.3557,
          role: email.includes("ong") ? 'ong' : email.includes("admin") ? 'admin' : 'agriculteur',
          organization_name: email.includes("ong") ? "ONG Partenaire" : null
        };

        onAuthSuccess(authData.user, finalProfile);
      }
    } catch (err: any) {
      console.error("Auth error caught:", err);
      setErrorMsg(err.message || "Une erreur est survenue lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  // Instant Guest Evaluation bypass based on requested role choice
  const handleGuestAccess = (guestRole: 'agriculteur' | 'ong' | 'admin') => {
    console.log(`Starting instant guest evaluation run as ${guestRole}...`);
    const guestUser = { id: `guest-user-${guestRole}`, email: `evaluation-${guestRole}@agriscan.bj` };
    
    let fullNameDemo = "Sébastien Soglo";
    let orgNameDemo: string | null = null;
    let cropsDemo = selectedCrops.length > 0 ? selectedCrops : ["Tomato", "Potato"];
    let latDemo = 6.4481;
    let lonDemo = 2.3557;
    let regionDemo = "Atlantique (Abomey-Calavi)";

    if (guestRole === 'ong') {
      fullNameDemo = "Dr. Victoire Dossou";
      orgNameDemo = "ONG Bénin Bio-Solutions";
      regionDemo = "Littoral (Cotonou)";
      latDemo = 6.3654;
      lonDemo = 2.4183;
    } else if (guestRole === 'admin') {
      fullNameDemo = "Codjo Ulrich Expéra AKAKPO";
      regionDemo = "Ouémé (Porto-Novo)";
      latDemo = 6.4969;
      lonDemo = 2.6289;
    }

    const guestProfile: Profile = {
      id: `guest-user-${guestRole}`,
      full_name: fullNameDemo,
      phone: "+229 97 12 34 56",
      country: "Bénin",
      region: regionDemo,
      local_language: language,
      crops: cropsDemo,
      latitude: latDemo,
      longitude: lonDemo,
      role: guestRole,
      organization_name: orgNameDemo
    };
    
    onAuthSuccess(guestUser, guestProfile);
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative leaf shapes */}
      <div className="absolute -top-16 -left-16 w-56 h-56 bg-primary/10 rounded-full blur-2xl"></div>
      <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-mango/10 rounded-full blur-2xl"></div>

      <div className="w-full max-w-md bg-white border border-earth/20 rounded-3xl p-6 shadow-xl relative z-10 flex flex-col gap-5">
        
        {/* Logo and Brand */}
        <div className="text-center flex flex-col items-center gap-1.5">
          <div className="h-14 w-14 bg-primary text-white rounded-2xl flex items-center justify-center shadow-md border hover:scale-105 transition">
            <Leaf className="h-8 w-8 fill-current" />
          </div>
          <h2 className="font-extrabold text-soil text-2xl tracking-tight mt-1 font-display">AgriScan IA</h2>
          <p className="text-xs text-stone-500 font-semibold px-4">
            Alerte géolocalisée & remèdes biologiques pour la préservation maraîchère.
          </p>
        </div>

        {/* Info alerts */}
        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-900 text-xs font-bold rounded-xl border border-red-200 text-center animate-shake">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="p-3 bg-green-50 text-green-800 text-xs font-bold rounded-xl border border-green-200 text-center">
            {successMsg}
          </div>
        )}

        {/* Input Form Fields */}
        <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
          
          {isRegistering && (
            <>
              {/* Role Selector input */}
              <div className="bg-stone-50 p-2.5 rounded-2xl border border-stone-200">
                <label className="text-[11px] font-black text-soil block mb-1.5 uppercase tracking-wider">
                  Mon Rôle principal
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRole("agriculteur")}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer transition ${
                      role === "agriculteur"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-stone-600 border border-stone-155 hover:bg-stone-105"
                    }`}
                  >
                    <span>🌾</span>
                    <span>Agriculteur</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("ong")}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer transition ${
                      role === "ong"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-stone-600 border border-stone-155 hover:bg-stone-105"
                    }`}
                  >
                    <span>🏢</span>
                    <span>ONG locale</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("admin")}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer transition ${
                      role === "admin"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-stone-600 border border-stone-155 hover:bg-stone-105"
                    }`}
                  >
                    <span>👑</span>
                    <span>Admin</span>
                  </button>
                </div>
              </div>

              {role === 'ong' ? (
                <div>
                  <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Nom de l'ONG / Organisation</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <input
                      type="text"
                      required
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 focus:ring-1 focus:ring-primary focus:outline-none"
                      placeholder="Ex: Bénin Bio-Solutions"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Nom & Prénom</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800"
                      placeholder="Ex: Sébastien Soglo"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Téléphone (WhatsApp)</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800"
                    placeholder="+229 97 00 00 00"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Pays de Résidence</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <select
                    value={country}
                    onChange={(e) => {
                      const selectedCountry = e.target.value;
                      setCountry(selectedCountry);
                      const defaults = REGIONS_BY_COUNTRY[selectedCountry] || [];
                      if (defaults.length > 0) {
                        setRegion(defaults[0]);
                      }
                    }}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 cursor-pointer focus:ring-1 focus:ring-primary"
                  >
                    <option value="Bénin">Bénin 🇧🇯</option>
                    <option value="Burkina Faso">Burkina Faso 🇧🇫</option>
                    <option value="Mali">Mali 🇲🇱</option>
                    <option value="Togo">Togo 🇹🇬</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Région / Province</label>
                  <div className="relative">
                    <Map className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full text-xs pl-8 pr-2 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 cursor-pointer"
                    >
                      {(REGIONS_BY_COUNTRY[country] || []).map((reg) => (
                        <option key={reg} value={reg}>{reg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Langue Vocale Guide</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as any)}
                      className="w-full text-xs pl-8 pr-2 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 font-semibold cursor-pointer"
                    >
                      <option value="fr">Français 🇫🇷</option>
                      <option value="fon">Fon 🇧🇯</option>
                      <option value="yo">Yoruba 🇧🇯</option>
                      <option value="bm">Bambara 🇲🇱/🇧🇫</option>
                      <option value="en">English 🇬🇧</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Crops selector (only relevant for farmers) */}
              {role === 'agriculteur' && (
                <div>
                  <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Mes Cultures du Champ</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {["Tomato", "Corn", "Potato"].map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleCropsToggle(item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                          selectedCrops.includes(item)
                            ? "bg-primary text-white border border-primary"
                            : "bg-stone-50 text-stone-600 border border-stone-200 hover:bg-stone-100"
                        }`}
                      >
                        {item === "Tomato" ? "🍅 Tomate" : item === "Corn" ? "🌽 Maïs" : "🥔 Patate"}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Adresse E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800"
                placeholder="agriculteur@sahel.com"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Mot de Passe Sûr</label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/95 text-white font-black text-sm py-3 rounded-xl flex items-center justify-center gap-1.5 mt-2 cursor-pointer transition shadow-md"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Synchronisation en cours...</span>
              </>
            ) : (
              <span>{isRegistering ? "CRÉER MON COMPTE SECURE" : "SE CONNECTER"}</span>
            )}
          </button>
        </form>

        {/* Auth selector toggle */}
        <div className="text-center">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-[11.5px] text-primary hover:underline font-bold"
          >
            {isRegistering
              ? "Déjà membre ? Se connecter à AgriScan"
              : "Nouveau aux champs ? Rejoindre AgriScan IA et s'inscrire"}
          </button>
        </div>

        {/* Separator */}
        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-stone-200"></div>
          <span className="flex-shrink mx-3 text-[10px] text-stone-450 font-extrabold uppercase">OU</span>
          <div className="flex-grow border-t border-stone-200"></div>
        </div>

        {/* Segmented Guest access blocks for quick evaluation */}
        <div className="flex flex-col gap-2 bg-stone-50/80 p-3.5 border border-stone-150 rounded-2xl">
          <p className="text-[10px] text-center text-soil font-black uppercase tracking-wide flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-mango fill-current animate-pulse" />
            <span>Accès Évaluation Rapide (Par Rôle)</span>
          </p>

          <div className="grid grid-cols-1 gap-1.5 mt-1.5">
            <button
              onClick={() => handleGuestAccess("agriculteur")}
              className="w-full bg-white hover:bg-[#FFF9C4]/30 border border-stone-205 text-[#2E7D32] hover:border-primary/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <span>🌾</span>
                <span>Agriculteur (Sébastien Soglo)</span>
              </span>
              <span className="text-[9px] text-stone-400 uppercase font-black">Simulation</span>
            </button>

            <button
              onClick={() => handleGuestAccess("ong")}
              className="w-full bg-white hover:bg-[#E3F2FD]/30 border border-stone-205 text-[#1565C0] hover:border-[#1E88E5]/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <span>🏢</span>
                <span>ONG Béninoise (Dr. Dossou)</span>
              </span>
              <span className="text-[9px] text-[#1565C0] bg-blue-50 px-1.5 py-0.5 rounded-md font-black">Prioritaire</span>
            </button>

            <button
              onClick={() => handleGuestAccess("admin")}
              className="w-full bg-white hover:bg-[#F3E5F5]/30 border border-stone-205 text-[#7B1FA2] hover:border-[#8E24AA]/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <span>👑</span>
                <span>Administrateur (Codjo Ulrich)</span>
              </span>
              <span className="text-[9px] text-stone-400 uppercase font-black">Supervision</span>
            </button>
          </div>
        </div>

        <p className="text-[10px] text-center text-stone-400 font-semibold px-2">
          Note: Les synthèses vocales locales Fon et Yoruba utilisent le moteur de synthèse vocale adaptatif du Bénin.
        </p>
      </div>
    </div>
  );
}
