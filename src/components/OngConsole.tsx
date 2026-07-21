import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  CheckCircle, 
  MapPin, 
  Phone, 
  PlusCircle, 
  Info, 
  Users, 
  ShoppingBag, 
  Volume2, 
  Sparkles, 
  Check, 
  BookmarkCheck,
  Package
} from "lucide-react";
import { GeoAlert, Profile } from "../types";

interface OngConsoleProps {
  userProfile: Profile;
  alerts: GeoAlert[];
  onUpdateAlert: (updated: GeoAlert) => void;
  profiles: Profile[];
  onApproveProfile: (profileId: string) => void;
}

interface StockItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

export default function OngConsole({ 
  userProfile, 
  alerts, 
  onUpdateAlert, 
  profiles, 
  onApproveProfile 
}: OngConsoleProps) {
  const [activeSubTab, setActiveSubTab] = useState<"validation" | "stock" | "farmers">("validation");
  const [stock, setStock] = useState<StockItem[]>(() => {
    const saved = localStorage.getItem("ong_emergency_stock");
    if (saved) return JSON.parse(saved);
    return [
      { id: "s1", name: "Extrait de graines de Balanites", quantity: 120, unit: "Litres" },
      { id: "s2", name: "Extrait aqueux de feuilles de Neem (Azadirachtine)", quantity: 250, unit: "Litres" },
      { id: "s3", name: "Compost biologique enrichi", quantity: 15, unit: "Sacs (25kg)" },
      { id: "s4", name: "Bouillie Bordelaise préparée", quantity: 80, unit: "Kg" },
    ];
  });

  const [newStockName, setNewStockName] = useState("");
  const [newStockQty, setNewStockQty] = useState("");
  const [newStockUnit, setNewStockUnit] = useState("Litres");
  const [validationNote, setValidationNote] = useState<{ [alertId: string]: string }>({});

  useEffect(() => {
    localStorage.setItem("ong_emergency_stock", JSON.stringify(stock));
  }, [stock]);

  // Filter alerts that are relevant to this NGO's region
  const regionalAlerts = alerts.filter(
    (alert) => !alert.region || alert.region.toLowerCase().includes((userProfile.region || "").toLowerCase())
  );

  // Filter profiles that are farmers in this NGO's region
  const regionalFarmers = profiles.filter(
    (p) => p.role === "agriculteur" && (!p.region || p.region.toLowerCase().includes((userProfile.region || "").toLowerCase()))
  );

  const handleValidateAlert = (alertId: string) => {
    const alertToValidate = alerts.find((a) => a.id === alertId);
    if (alertToValidate) {
      const updated: GeoAlert = {
        ...alertToValidate,
        confirmed_by_ngo: true,
        confirmed_by_ngo_name: userProfile.organization_name || userProfile.full_name || "ONG Locale",
        ngo_notes: validationNote[alertId] || "Foyer d'épidémie inspecté et validé sur le terrain par l'équipe agronomique.",
      };
      onUpdateAlert(updated);
      alert("Foyer d'épidémie validé avec succès. Les maraîchers de la zone recevront une notification de menace certifiée.");
    }
  };

  const handleInterveneAlert = (alertId: string) => {
    const alertToIntervene = alerts.find((a) => a.id === alertId);
    if (alertToIntervene) {
      const updated: GeoAlert = {
        ...alertToIntervene,
        intervened: true,
        intervention_details: "Soutien biologique d'urgence déployé : distribution d'extraits de neem et traitement du foyer.",
      };
      onUpdateAlert(updated);
      alert("Intervention biologique enregistrée. Le foyer est marqué comme sous traitement.");
    }
  };

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStockName || !newStockQty) return;
    const item: StockItem = {
      id: `stock-${Math.random().toString(36).substring(2, 9)}`,
      name: newStockName,
      quantity: parseFloat(newStockQty),
      unit: newStockUnit,
    };
    setStock((prev) => [...prev, item]);
    setNewStockName("");
    setNewStockQty("");
    alert("Produit ajouté au stock d'urgence de l'ONG !");
  };

  const handleUpdateStockQty = (id: string, amount: number) => {
    setStock((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(0, item.quantity + amount);
          return { ...item, quantity: parseFloat(newQty.toFixed(1)) };
        }
        return item;
      })
    );
  };

  return (
    <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-6">
      
      {/* Header section */}
      <div>
        <div className="flex items-center gap-2">
          <span className="bg-primary/10 text-primary text-[9px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider">
            Espace ONG Partenaire
          </span>
          <span className="text-stone-400 text-xs">•</span>
          <span className="text-stone-500 text-xs font-bold">{userProfile.region || "Toutes régions"}</span>
        </div>
        <h3 className="font-extrabold text-soil text-xl font-display mt-1">
          {userProfile.organization_name || "Console d'Intervention ONG"}
        </h3>
        <p className="text-xs text-stone-500 font-semibold mt-0.5">
          Validation agronomique des alertes épidémiques et gestion des secours biologiques d'urgence.
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-stone-100 gap-1 p-0.5 bg-stone-50 rounded-xl">
        <button
          onClick={() => setActiveSubTab("validation")}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
            activeSubTab === "validation"
              ? "bg-white text-primary shadow-xs"
              : "text-stone-500 hover:text-stone-800"
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Foyers à Valider ({regionalAlerts.filter(a => !a.confirmed_by_ngo).length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab("stock")}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
            activeSubTab === "stock"
              ? "bg-white text-primary shadow-xs"
              : "text-stone-500 hover:text-stone-800"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Stock d'Urgence</span>
        </button>

        <button
          onClick={() => setActiveSubTab("farmers")}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
            activeSubTab === "farmers"
              ? "bg-white text-primary shadow-xs"
              : "text-stone-500 hover:text-stone-800"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Maraîchers ({regionalFarmers.length})</span>
        </button>
      </div>

      {/* SUBTAB CONTENT: VALIDATION BOARD */}
      {activeSubTab === "validation" && (
        <div className="flex flex-col gap-4">
          <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 flex gap-3 text-stone-700 text-xs leading-relaxed">
            <Info className="h-4.5 w-4.5 text-mango shrink-0 mt-0.5" />
            <div>
              <strong className="text-soil">Protocole de validation :</strong> En tant qu'ONG certifiée, votre validation transforme un simple signalement agriculteur en <strong>Alerte Certifiée</strong> sur la carte commune. Cela déclenche des notifications automatiques chez tous les maraîchers résidant dans un rayon de 40 km.
            </div>
          </div>

          <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
            {regionalAlerts.length === 0 ? (
              <div className="py-12 text-center text-xs font-semibold text-stone-400">
                Aucun foyer d'épidémie signalé pour le moment dans votre zone d'action ({userProfile.region}).
              </div>
            ) : (
              regionalAlerts.map((alert) => (
                <div 
                  key={alert.id}
                  className={`p-4 border rounded-2xl flex flex-col gap-3 transition shadow-xs ${
                    alert.confirmed_by_ngo 
                      ? "bg-emerald-50/10 border-emerald-100" 
                      : "bg-stone-50 border-stone-150"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="bg-red-50 text-red-700 border border-red-100 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                        {alert.disease}
                      </span>
                      {alert.crop && (
                        <span className="ml-1.5 bg-stone-150 text-stone-700 text-[9px] font-bold px-2 py-0.5 rounded-full">
                          Culture : {alert.crop}
                        </span>
                      )}
                      <h4 className="font-extrabold text-soil text-[13px] mt-1.5 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span>Foyer détecté dans le secteur de {alert.region || "votre région"}</span>
                      </h4>
                      <p className="text-[10px] text-stone-550 font-semibold mt-0.5">
                        Signalé par {alert.farmer_name || "un agriculteur local"} • {alert.date_time || "Récemment"}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {alert.confirmed_by_ngo ? (
                        <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[9px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          <span>Validé par vous</span>
                        </div>
                      ) : (
                        <div className="bg-amber-50 text-amber-850 border border-amber-100 text-[9px] font-bold px-2.5 py-1 rounded-full">
                          À valider
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions or Validation Note */}
                  {alert.confirmed_by_ngo ? (
                    <div className="bg-white border border-stone-150 rounded-xl p-3 text-[11px] text-stone-600 flex flex-col gap-1.5">
                      <p className="font-bold text-soil flex items-center gap-1">
                        <BookmarkCheck className="h-4 w-4 text-emerald-600" />
                        <span>Rapport de certification de l'ONG :</span>
                      </p>
                      <p className="italic font-medium text-stone-500">"{alert.ngo_notes}"</p>
                      
                      {!alert.intervened ? (
                        <div className="flex justify-end mt-1">
                          <button
                            onClick={() => handleInterveneAlert(alert.id)}
                            className="bg-primary hover:bg-primary/95 text-white text-[10px] font-black px-3.5 py-1.5 rounded-lg transition cursor-pointer shadow-xs"
                          >
                            Déployer Secours d'Urgence (Bio-Intrants)
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 p-2 rounded-lg font-bold flex items-center gap-1.5">
                          <CheckCircle className="h-4 w-4" />
                          <span>Secours distribués : {alert.intervention_details}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 mt-1">
                      <input
                        type="text"
                        placeholder="Rédiger une note agronomique (ex: Foyer de mildiou confirmé sur les feuilles inférieures...)"
                        value={validationNote[alert.id] || ""}
                        onChange={(e) => setValidationNote({ ...validationNote, [alert.id]: e.target.value })}
                        className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-700 font-medium focus:outline-none focus:ring-1 focus:ring-primary/40"
                      />
                      <div className="flex justify-end gap-2">
                        {alert.farmer_phone && (
                          <a
                            href={`tel:${alert.farmer_phone}`}
                            className="border border-stone-200 hover:bg-stone-100 text-stone-600 text-[10.5px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition"
                          >
                            <Phone className="h-3 w-3" />
                            <span>Appeler Maraîcher</span>
                          </a>
                        )}
                        <button
                          onClick={() => handleValidateAlert(alert.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-black px-4 py-1.5 rounded-xl transition cursor-pointer shadow-xs"
                        >
                          Valider le Foyer & Alerter
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: STOCK MANAGER */}
      {activeSubTab === "stock" && (
        <div className="flex flex-col gap-5">
          <form onSubmit={handleAddStock} className="p-4 border border-earth/10 rounded-2xl bg-stone-50 flex flex-col gap-3.5">
            <h4 className="text-xs font-black text-soil uppercase tracking-wide">Ajouter des Secours au Stock d'Urgence</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Nom du biopesticide / intrant..."
                required
                value={newStockName}
                onChange={(e) => setNewStockName(e.target.value)}
                className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-700 font-medium focus:outline-none"
              />
              <input
                type="number"
                placeholder="Quantité initiale (ex: 50)..."
                required
                value={newStockQty}
                onChange={(e) => setNewStockQty(e.target.value)}
                className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-700 font-medium focus:outline-none"
              />
              <select
                value={newStockUnit}
                onChange={(e) => setNewStockUnit(e.target.value)}
                className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-750 font-bold cursor-pointer focus:outline-none"
              >
                <option value="Litres">Litres</option>
                <option value="Kg">Kilogrammes (Kg)</option>
                <option value="Sacs (25kg)">Sacs (25kg)</option>
                <option value="Flacons (500ml)">Flacons (500ml)</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-primary hover:bg-primary/95 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer transition shadow-sm"
              >
                Ajouter au Registre
              </button>
            </div>
          </form>

          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-black text-soil uppercase tracking-wide">Inventaire des Secours Biologiques de l'ONG</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stock.map((item) => (
                <div key={item.id} className="p-4 border border-stone-100 rounded-2xl bg-stone-50 flex justify-between items-center gap-2 shadow-xs">
                  <div>
                    <h5 className="text-xs font-black text-soil">{item.name}</h5>
                    <p className="text-xs font-black text-primary mt-1">
                      {item.quantity} {item.unit}
                    </p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => handleUpdateStockQty(item.id, -10)}
                      className="h-8 w-8 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 text-stone-600 font-bold text-xs flex items-center justify-center transition cursor-pointer"
                      title="Diminuer de 10"
                    >
                      -10
                    </button>
                    <button
                      onClick={() => handleUpdateStockQty(item.id, 10)}
                      className="h-8 w-8 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 text-stone-600 font-bold text-xs flex items-center justify-center transition cursor-pointer"
                      title="Augmenter de 10"
                    >
                      +10
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: REGIONAL FARMERS */}
      {activeSubTab === "farmers" && (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-stone-500 font-semibold">
            Maraîchers inscrits dans la région du Sahel / Bénin ({userProfile.region}) qui reçoivent les recommandations et vocal guides de l'ONG :
          </p>

          <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
            {regionalFarmers.length === 0 ? (
              <div className="py-12 text-center text-xs font-semibold text-stone-400">
                Aucun maraîcher enregistré dans votre zone d'action pour l'instant.
              </div>
            ) : (
              regionalFarmers.map((f) => (
                <div key={f.id} className="p-4 border border-stone-100 rounded-2xl bg-stone-50 hover:bg-white transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xs">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 bg-cream border border-earth/15 rounded-xl flex items-center justify-center font-black text-primary text-xs shrink-0 mt-0.5">
                      {f.full_name?.charAt(0).toUpperCase() || "M"}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-soil">{f.full_name || "Maraîcher AgriScan"}</h4>
                      <p className="text-[10px] text-stone-500 flex items-center gap-1.5 mt-1 font-semibold">
                        <MapPin className="h-3 w-3 text-primary" />
                        <span>Région : {f.region}, Bénin</span>
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {f.crops && f.crops.map((crop, cIdx) => (
                          <span key={cIdx} className="text-[8.5px] font-bold bg-primary/5 text-primary border border-primary/10 px-2 py-0.5 rounded-md">
                            {crop}
                          </span>
                        ))}
                        <span className="text-[8.5px] font-bold bg-stone-100 text-stone-600 border border-stone-200 px-2 py-0.5 rounded-md">
                          Langue : {f.local_language?.toUpperCase() || "FR"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {f.phone && (
                    <a
                      href={`tel:${f.phone}`}
                      className="bg-primary hover:bg-primary/95 text-white text-[11px] font-bold px-4 py-2 rounded-xl flex items-center gap-1 transition shadow-xs self-end sm:self-center cursor-pointer shrink-0"
                    >
                      <Phone className="h-3 w-3 fill-current" />
                      <span>Appeler</span>
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}
