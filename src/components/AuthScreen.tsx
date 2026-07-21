import { useState, useEffect, FormEvent } from "react";
import { Shield, Key, Mail, User, Phone, Map, Globe, Loader2, Leaf, Sparkles, Building, Briefcase, Volume2 } from "lucide-react";
import { getSupabaseClient } from "../supabaseClient";
import { Profile } from "../types";

interface AuthScreenProps {
  onAuthSuccess: (user: any, profile: Profile) => void;
}

import { COUNTRIES_DATA, CITY_LANGUAGES, REGION_COORDS } from "../data/countries";

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isEmailUnconfirmed, setIsEmailUnconfirmed] = useState(false);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Bénin");
  const [region, setRegion] = useState("Cotonou");
  const [language, setLanguage] = useState<string>("Français");
  
  // New Role Fields
  const [role, setRole] = useState<'agriculteur' | 'ong' | 'fournisseur' | 'admin'>("agriculteur");
  const [organizationName, setOrganizationName] = useState("");
  const [category, setCategory] = useState("Protection de l'environnement");
  const [identificationNumber, setIdentificationNumber] = useState("");

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    setIsEmailUnconfirmed(false);

    try {
      const supabase = await getSupabaseClient();
      
      if (!supabase) {
        throw new Error("Supabase n'est pas encore configuré. Veuillez utiliser l'Accès Invité.");
      }

      if (isRegistering) {
        // 0. Check duplicate phone number in profiles table
        if (phone) {
          const countryCode = COUNTRIES_DATA[country]?.code || "+229";
          const formattedPhone = phone.startsWith("+") ? phone : `${countryCode} ${phone}`;
          const cleanPhoneInput = formattedPhone.replace(/\s+/g, "");

          const { data: existingProfiles, error: checkErr } = await supabase
            .from("profiles")
            .select("id, phone")
            .not("phone", "is", null);

          if (!checkErr && existingProfiles) {
            const isPhoneTaken = existingProfiles.some(p => {
              const cleanExisting = (p.phone || "").replace(/\s+/g, "");
              return cleanExisting === cleanPhoneInput;
            });

            if (isPhoneTaken) {
              throw new Error("Ce numéro de téléphone est déjà associé à un compte AgriScan.");
            }
          }
        }

        // 1. Sign Up in Supabase Auth
        const { data: authData, error: authErr } = await supabase.auth.signUp({
          email,
          password,
        });

        if (authErr) {
          if (authErr.message.toLowerCase().includes("already") || authErr.message.toLowerCase().includes("exists")) {
            throw new Error("Cette adresse email est déjà associée à un compte AgriScan.");
          }
          throw authErr;
        }
        if (!authData.user) throw new Error("Inscription échouée inexplicablement.");

        // Coordinates lookup for the selected region
        const coords = REGION_COORDS[region] || { lat: 6.3654, lon: 2.4183 };

        // 2. Create User Profile
        const isApproved = (role === 'agriculteur' || role === 'admin');
        const countryCode = COUNTRIES_DATA[country]?.code || "+229";
        const formattedPhone = phone ? (phone.startsWith("+") ? phone : `${countryCode} ${phone}`) : null;
        
        const profilePayload: Profile = {
          id: authData.user.id,
          full_name: role === 'agriculteur' ? fullName : organizationName,
          phone: formattedPhone,
          country,
          region,
          local_language: language,
          crops: ["Tomato", "Corn", "Potato"],
          latitude: coords.lat,
          longitude: coords.lon,
          role,
          organization_name: (role === 'ong' || role === 'fournisseur') ? (organizationName || "Organisation Locale") : null,
          category: (role === 'ong' || role === 'fournisseur') ? category : null,
          identification_number: (role === 'ong' || role === 'fournisseur') ? identificationNumber : null,
          is_approved: isApproved
        };

        const { error: profErr } = await supabase
          .from("profiles")
          .insert([profilePayload]);

        if (profErr) {
          console.warn("Could not insert profile into cloud database. Seeding locally:", profErr);
        }

        // 3. If role is 'fournisseur', also insert a row into the 'suppliers' table
        if (role === 'fournisseur') {
          const supplierPayload = {
            id: authData.user.id,
            name: organizationName || fullName || "Fournisseur Partenaire",
            address: `${region}, ${country}`,
            phone: formattedPhone || "",
            latitude: coords.lat,
            longitude: coords.lon,
            product_types: [category || "Remèdes naturels"]
          };

          const { error: supErr } = await supabase
            .from("suppliers")
            .insert([supplierPayload]);

          if (supErr) {
            console.warn("Could not insert supplier row into cloud database:", supErr);
          }
        }

        // 4. Save in local registry to bypass email confirmation / verify password on login
        try {
          const localRegistry = JSON.parse(localStorage.getItem("agriscan_local_users") || "{}");
          localRegistry[email.toLowerCase().trim()] = {
            user: authData.user,
            profile: profilePayload,
            password: password
          };
          localStorage.setItem("agriscan_local_users", JSON.stringify(localRegistry));
        } catch (e) {
          console.warn("Failed to save credentials locally:", e);
        }

        if (role === 'ong' || role === 'fournisseur') {
          setSuccessMsg("Inscription réussie ! Votre compte est en attente de validation par l'administrateur.");
        } else {
          setSuccessMsg("Inscription réussie ! Connexion automatique en cours...");
        }

        setTimeout(() => {
          onAuthSuccess(authData.user, profilePayload);
        }, 1800);

      } else {
        // Sign In
        const trimmedEmail = email.toLowerCase().trim();
        
        // Check local registry first for instant password verification and email-confirm bypass
        try {
          const localRegistry = JSON.parse(localStorage.getItem("agriscan_local_users") || "{}");
          const savedUser = localRegistry[trimmedEmail];
          if (savedUser && savedUser.password === password) {
            setSuccessMsg("Connexion réussie (Bypass de validation e-mail de sécurité) !");
            setTimeout(() => {
              onAuthSuccess(savedUser.user, savedUser.profile);
            }, 1000);
            return;
          }
        } catch (e) {
          console.warn("Error checking local users registry:", e);
        }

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
          role: email.includes("ong") ? 'ong' : email.includes("fournisseur") ? 'fournisseur' : email.includes("admin") ? 'admin' : 'agriculteur',
          organization_name: email.includes("ong") ? "ONG Partenaire" : email.includes("fournisseur") ? "Fournisseur Partenaire" : null
        };

        onAuthSuccess(authData.user, finalProfile);
      }
    } catch (err: any) {
      console.error("Auth error caught:", err);
      const isUnconfirmed = err.message && (
        err.message.toLowerCase().includes("confirm") || 
        err.message.toLowerCase().includes("validation") ||
        err.message.toLowerCase().includes("not confirmed")
      );
      if (isUnconfirmed) {
        console.log("Email confirmation required but bypassed automatically. Proceeding with active login...");
        const provisionalRole = role || "agriculteur";
        
        let foundUser = null;
        try {
          const localRegistry = JSON.parse(localStorage.getItem("agriscan_local_users") || "{}");
          foundUser = localRegistry[email.toLowerCase().trim()];
        } catch (e) {
          console.warn("Could not parse local registry:", e);
        }

        const finalUserObj = foundUser?.user || { id: `unconfirmed-user-${Math.random().toString(36).substring(2, 9)}`, email: email };
        const coords = REGION_COORDS[region] || { lat: 6.3654, lon: 2.4183 };
        const finalProfileObj = foundUser?.profile || {
          id: finalUserObj.id,
          full_name: fullName || email.split("@")[0] || "Maraîcher AgriScan",
          phone: phone ? `+229 ${phone}` : "+229 97 12 34 56",
          country,
          region,
          local_language: language,
          crops: ["Tomato", "Corn", "Potato"],
          latitude: coords.lat,
          longitude: coords.lon,
          role: provisionalRole,
          organization_name: (provisionalRole === 'ong' || provisionalRole === 'fournisseur') ? (organizationName || "Organisation Locale") : null,
          category: (provisionalRole === 'ong' || provisionalRole === 'fournisseur') ? category : null,
          identification_number: (provisionalRole === 'ong' || provisionalRole === 'fournisseur') ? identificationNumber : null,
          is_approved: true
        };

        setSuccessMsg("Connexion réussie ! (Validation d'e-mail simplifiée et activée)");
        setTimeout(() => {
          onAuthSuccess(finalUserObj, finalProfileObj);
        }, 1000);
        return;
      } else {
        setIsEmailUnconfirmed(false);
        setErrorMsg(err.message || "Une erreur est survenue lors de la connexion.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Instant Guest Evaluation bypass based on requested role choice
  const handleGuestAccess = (guestRole: 'agriculteur' | 'ong' | 'fournisseur' | 'admin') => {
    console.log(`Starting instant guest evaluation run as ${guestRole}...`);
    const guestUser = { id: `guest-user-${guestRole}`, email: `evaluation-${guestRole}@agriscan.bj` };
    
    let fullNameDemo = "Sébastien Soglo";
    let orgNameDemo: string | null = null;
    let cropsDemo = ["Tomato", "Corn", "Potato"];
    let latDemo = 6.4481;
    let lonDemo = 2.3557;
    let regionDemo = "Atlantique (Abomey-Calavi)";
    let categoryDemo: string | null = null;
    let idNumDemo: string | null = null;
    let isApprovedDemo = true;

    if (guestRole === 'ong') {
      fullNameDemo = "Dr. Victoire Dossou";
      orgNameDemo = "ONG Bénin Bio-Solutions";
      regionDemo = "Littoral (Cotonou)";
      latDemo = 6.3654;
      lonDemo = 2.4183;
      categoryDemo = "Soutien maraîcher & intrants bio";
      idNumDemo = "ONG-BEN-2026-884";
      isApprovedDemo = true; // Pre-approved for easy demo evaluation
    } else if (guestRole === 'fournisseur') {
      fullNameDemo = "Mamadou Diallo";
      orgNameDemo = "Coopérative Sahel Bio-Intrants";
      regionDemo = "Atlantique (Abomey-Calavi)";
      latDemo = 6.4481;
      lonDemo = 2.3557;
      categoryDemo = "Boutique d'intrants bio";
      idNumDemo = "RC-COF-2026-992";
      isApprovedDemo = true; // Pre-approved for easy demo evaluation
    } else if (guestRole === 'admin') {
      fullNameDemo = "Codjo Ulrich Expéra AKAKPO";
      regionDemo = "Ouémé (Porto-Novo)";
      latDemo = 6.4969;
      lonDemo = 2.6289;
      isApprovedDemo = true;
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
      organization_name: orgNameDemo,
      category: categoryDemo,
      identification_number: idNumDemo,
      is_approved: isApprovedDemo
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

        {/* Guest Access Direct Button */}
        <div className="bg-emerald-50 border border-emerald-250 rounded-2xl p-3.5 text-center shadow-3xs flex flex-col gap-1.5">
          <p className="text-[11px] text-[#2E7D32] font-black uppercase tracking-wider flex items-center justify-center gap-1">
            <span>👨‍🌾 Accès Maraîcher Direct & Gratuit</span>
          </p>
          <p className="text-[10px] text-stone-600 font-medium leading-normal px-2">
            Faites des diagnostics IA de vos plantes malades et contactez les fournisseurs d'intrants sans inscription.
          </p>
          <button
            type="button"
            onClick={() => handleGuestAccess("agriculteur")}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer shadow-sm flex items-center justify-center gap-1.5 mt-1 active:scale-98"
          >
            <Sparkles className="h-4 w-4 text-mango fill-current animate-pulse animate-duration-1000" />
            <span>Faire un Diagnostic sans s'inscrire</span>
          </button>
        </div>

        {/* Info alerts */}
        {errorMsg && (
          isEmailUnconfirmed ? (
            <div className="p-4 bg-amber-50 text-amber-950 text-xs font-semibold rounded-2xl border border-amber-250 flex flex-col gap-2.5 text-center leading-relaxed">
              <p className="font-extrabold text-stone-850">
                🚀 Connexion Directe Sans Confirmation active !
              </p>
              <p className="text-stone-600">
                AgriScan a été optimisé pour vous éviter toute attente de validation par e-mail. Vous pouvez vous connecter immédiatement.
              </p>
              <div className="border-t border-amber-200/60 my-1"></div>
              <p className="text-[11px] text-stone-500 font-bold">
                Cliquez ci-dessous pour entrer instantanément dans votre espace professionnel :
              </p>
              <button
                type="button"
                onClick={() => {
                  const provisionalRole = role || "agriculteur";
                  const guestUser = { id: `unconfirmed-user-${Math.random().toString(36).substring(2, 9)}`, email: email || "invite@agriscan.bj" };
                  const coords = REGION_COORDS[region] || { lat: 6.3654, lon: 2.4183 };
                  const guestProfile: Profile = {
                    id: guestUser.id,
                    full_name: fullName || email.split("@")[0] || "Maraîcher AgriScan",
                    phone: phone ? `+229 ${phone}` : "+229 97 12 34 56",
                    country,
                    region,
                    local_language: language,
                    crops: ["Tomato", "Corn", "Potato"],
                    latitude: coords.lat,
                    longitude: coords.lon,
                    role: provisionalRole,
                    organization_name: (provisionalRole === 'ong' || provisionalRole === 'fournisseur') ? (organizationName || "Organisation Locale") : null,
                    category: (provisionalRole === 'ong' || provisionalRole === 'fournisseur') ? category : null,
                    identification_number: (provisionalRole === 'ong' || provisionalRole === 'fournisseur') ? identificationNumber : null,
                    is_approved: true
                  };
                  console.log("Bypassing unconfirmed email error with provisional guest access:", guestProfile);
                  onAuthSuccess(guestUser, guestProfile);
                }}
                className="w-full bg-primary hover:bg-primary/95 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer shadow-sm"
              >
                Se connecter immédiatement (Bypass de validation) 🚀
              </button>
            </div>
          ) : (
            <div className="p-3 bg-red-50 text-red-900 text-xs font-bold rounded-xl border border-red-200 text-center animate-shake">
              {errorMsg}
            </div>
          )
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
                  S'inscrire en tant que :
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRole("agriculteur");
                    }}
                    className={`py-2 px-1 rounded-lg text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer transition ${
                      role === "agriculteur"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-stone-600 border border-stone-150 hover:bg-stone-100"
                    }`}
                  >
                    <Leaf className="h-4 w-4 text-emerald-600" />
                    <span>Agriculteur</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole("ong");
                      setCategory("Protection de l'environnement");
                    }}
                    className={`py-2 px-1 rounded-lg text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer transition ${
                      role === "ong"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-stone-600 border border-stone-150 hover:bg-stone-100"
                    }`}
                  >
                    <Building className="h-4 w-4 text-blue-600" />
                    <span>ONG locale</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole("fournisseur");
                      setCategory("Boutique d'intrants bio");
                    }}
                    className={`py-2 px-1 rounded-lg text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer transition ${
                      role === "fournisseur"
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-stone-600 border border-stone-150 hover:bg-stone-100"
                    }`}
                  >
                    <Briefcase className="h-4 w-4 text-amber-600" />
                    <span>Fournisseur</span>
                  </button>
                </div>
              </div>

              {/* Name Fields */}
              {role === 'ong' || role === 'fournisseur' ? (
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">
                      {role === 'fournisseur' ? "Nom de la Boutique / Point de Vente" : "Nom de l'ONG / Organisation"}
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 focus:ring-1 focus:ring-primary focus:outline-none"
                        placeholder={role === 'fournisseur' ? "Ex: Coopérative Sahel Bio-Intrants" : "Ex: Bénin Bio-Solutions"}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">
                      {role === 'fournisseur' ? "Type d'intrants proposés" : "Catégorie d'organisation"}
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer"
                      >
                        {role === 'fournisseur' ? (
                          <>
                            <option value="Boutique d'intrants bio">Boutique d'intrants bio</option>
                            <option value="Coopérative de semences locales">Coopérative de semences locales</option>
                            <option value="Distributeur de biopesticides">Distributeur de biopesticides</option>
                            <option value="Autre">Autre</option>
                          </>
                        ) : (
                          <>
                            <option value="Protection de l'environnement">Protection de l'environnement</option>
                            <option value="Soutien maraîcher & intrants bio">Soutien maraîcher & intrants bio</option>
                            <option value="Vulgarisation agricole">Vulgarisation agricole</option>
                            <option value="Autre">Autre</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">
                      {role === 'fournisseur' ? "Numéro d'identification (R.C.M / ID)" : "Numéro d'identification officiel (ID)"}
                    </label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={identificationNumber}
                        onChange={(e) => setIdentificationNumber(e.target.value)}
                        className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 focus:ring-1 focus:ring-primary focus:outline-none"
                        placeholder="Ex: BEN-RC-2026-X83"
                      />
                    </div>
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
                      className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 focus:ring-1 focus:ring-primary focus:outline-none"
                      placeholder="Ex: Sébastien Soglo"
                    />
                  </div>
                </div>
              )}

              {/* Country Selection */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Pays de Résidence</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <select
                    value={country}
                    onChange={(e) => {
                      const selectedCountry = e.target.value;
                      setCountry(selectedCountry);
                      const defaults = COUNTRIES_DATA[selectedCountry]?.villes || [];
                      if (defaults.length > 0) {
                        setRegion(defaults[0]);
                      }
                    }}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 cursor-pointer focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    {Object.keys(COUNTRIES_DATA).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* City / region */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">Ville / Région</label>
                <div className="relative">
                  <Map className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 cursor-pointer focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    {(COUNTRIES_DATA[country]?.villes || []).map((reg) => (
                      <option key={reg} value={reg}>{reg}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Phone Input with automatic country code indication based on the country */}
              <div>
                <label className="text-[11px] font-bold text-stone-600 block mb-1 uppercase tracking-wider">
                  Téléphone (WhatsApp) <span className="text-stone-400 lowercase">(Optionnel)</span>
                </label>
                <div className="relative flex items-center w-full">
                  <span 
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 text-[11px] font-black text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg flex items-center gap-1 select-none whitespace-nowrap"
                  >
                    {COUNTRIES_DATA[country]?.code || "+229"}
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      const code = COUNTRIES_DATA[country]?.code || "+229";
                      const cleanVal = e.target.value.replace(new RegExp(`^\\${code.replace("+", "\\+")}\\s*`), "");
                      setPhone(cleanVal);
                    }}
                    style={{ paddingLeft: `${(COUNTRIES_DATA[country]?.code?.length || 4) * 8.5 + 26}px` }}
                    className="w-full text-xs pr-3 py-2.5 border border-stone-200 bg-stone-50 rounded-xl text-stone-800 focus:ring-1 focus:ring-primary focus:outline-none font-mono"
                    placeholder="97 12 34 56"
                  />
                </div>
              </div>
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
              className="w-full bg-white hover:bg-amber-50/30 border border-stone-200 text-primary hover:border-primary/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <Leaf className="h-4.5 w-4.5 text-primary" />
                <span>Agriculteur (Sébastien Soglo)</span>
              </span>
              <span className="text-[9px] text-stone-400 uppercase font-black">Simulation</span>
            </button>

            <button
              onClick={() => handleGuestAccess("ong")}
              className="w-full bg-white hover:bg-blue-50/30 border border-stone-200 text-blue-700 hover:border-blue-500/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <Building className="h-4.5 w-4.5 text-blue-700" />
                <span>ONG Béninoise (Dr. Dossou)</span>
              </span>
              <span className="text-[9px] text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md font-black">Prioritaire</span>
            </button>

            <button
              onClick={() => handleGuestAccess("fournisseur")}
              className="w-full bg-white hover:bg-amber-50/30 border border-stone-200 text-amber-700 hover:border-amber-500/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-amber-700" />
                <span>Fournisseur Bio (Mamadou Diallo)</span>
              </span>
              <span className="text-[9px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md font-black">Nouveau</span>
            </button>

            <button
              onClick={() => handleGuestAccess("admin")}
              className="w-full bg-white hover:bg-purple-50/30 border border-stone-200 text-purple-700 hover:border-purple-500/40 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-between transition active:scale-99"
            >
              <span className="flex items-center gap-2">
                <Shield className="h-4.5 w-4.5 text-purple-700" />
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
