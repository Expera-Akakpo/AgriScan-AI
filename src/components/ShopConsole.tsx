import React, { useState, useEffect } from "react";
import { 
  Store, 
  ShoppingBag, 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  ShieldAlert, 
  MapPin, 
  Sparkles, 
  Tag, 
  DollarSign, 
  Users, 
  ChevronRight,
  Info
} from "lucide-react";
import { GeoAlert, Profile, Supplier } from "../types";

interface ShopConsoleProps {
  userProfile: Profile;
  alerts: GeoAlert[];
  suppliers: Supplier[];
  onUpdateSuppliers: (updated: Supplier[]) => void;
  profiles: Profile[];
}

interface ProductItem {
  id: string;
  name: string;
  price: string;
  category: string;
  isAvailable: boolean;
  description: string;
  isApproved?: boolean;
}

export default function ShopConsole({ 
  userProfile, 
  alerts, 
  suppliers, 
  onUpdateSuppliers, 
  profiles 
}: ShopConsoleProps) {
  const [activeSubTab, setActiveSubTab] = useState<"catalog" | "demand" | "stats">("catalog");
  const [products, setProducts] = useState<ProductItem[]>(() => {
    const saved = localStorage.getItem(`shop_products_${userProfile.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: "p1", name: "Extrait Concentré de Neem (Margousier)", price: "4 500 FCFA", category: "Extraits de Neem", isAvailable: true, description: "Huile de neem pure pressée à froid, diluable à 1% pour le contrôle des altises et chenilles." },
      { id: "p2", name: "Préparation Bouillie Bordelaise Bio", price: "2 800 FCFA", category: "Remèdes naturels", isAvailable: true, description: "Traitement cuprique préventif de qualité supérieure contre le mildiou et l'anthracnose." },
      { id: "p3", name: "Compost Organique Enrichi (Volaille & Neem)", price: "3 500 FCFA", category: "Engrais organiques", isAvailable: true, description: "Engrais organique fermenté 12 mois, enrichi en résidus de neem pour éloigner les nématodes du sol." },
      { id: "p4", name: "Semences de Tomate Locale Résistante (Mavuno)", price: "1 500 FCFA", category: "Semences locales", isAvailable: true, description: "Variété de tomate vigoureuse, certifiée résistante au flétrissement bactérien." },
    ];
  });

  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Remèdes naturels");
  const [newProdDesc, setNewProdDesc] = useState("");

  useEffect(() => {
    localStorage.setItem(`shop_products_${userProfile.id}`, JSON.stringify(products));
    
    // Also sync the suppliersList with the categories of products in the shop
    const mySupplierObj = suppliers.find(s => s.phone === userProfile.phone || s.name.includes(userProfile.organization_name || ""));
    if (mySupplierObj) {
      const uniqueCategories: string[] = Array.from(new Set(products.filter(p => p.isAvailable).map(p => p.category)));
      if (uniqueCategories.length > 0) {
        const updatedSuppliers = suppliers.map(s => {
          if (s.id === mySupplierObj.id) {
            return { ...s, product_types: uniqueCategories };
          }
          return s;
        });
        // Check if different to prevent infinite loops
        if (JSON.stringify(mySupplierObj.product_types) !== JSON.stringify(uniqueCategories)) {
          onUpdateSuppliers(updatedSuppliers);
        }
      }
    }
  }, [products, userProfile, suppliers, onUpdateSuppliers]);

  // Check which epidemics are active in the supplier's region to predict commercial demand
  const regionalAlerts = alerts.filter(
    (alert) => alert.is_active && (!alert.region || alert.region.toLowerCase().includes((userProfile.region || "").toLowerCase()))
  );

  // Generate highly target recommendations based on local outbreaks
  const getDemandRecommendations = () => {
    const recommendations = [];
    
    const tomatoBlight = regionalAlerts.find(a => a.disease.toLowerCase().includes("mildiou") || a.disease.toLowerCase().includes("blight"));
    const tomatoBacterialSpot = regionalAlerts.find(a => a.disease.toLowerCase().includes("gale") || a.disease.toLowerCase().includes("bacterial"));
    const cowpeaAnthracnose = regionalAlerts.find(a => a.disease.toLowerCase().includes("anthracnose"));
    const genericMildew = regionalAlerts.find(a => a.disease.toLowerCase().includes("oïdium") || a.disease.toLowerCase().includes("mildew"));

    if (tomatoBlight) {
      recommendations.push({
        id: "r1",
        urgency: "HIGH",
        title: "Forte demande : Solutions contre le Mildiou de la Tomate",
        text: "Des foyers de mildiou ont été certifiés dans votre secteur. Les producteurs recherchent d'urgence de la Bouillie Bordelaise ou de l'Extrait d'Ail en émulsion.",
        suggestedProduct: "Bouillie Bordelaise / Extrait d'Ail"
      });
    }
    if (tomatoBacterialSpot) {
      recommendations.push({
        id: "r2",
        urgency: "MEDIUM",
        title: "Demande accrue : Traitements Gale Bactérienne",
        text: "La gale bactérienne sévit à proximité. Mettez en avant vos Extraits Aqueux d'Eucalyptus globulus, reconnus pour freiner le développement de cette bactérie.",
        suggestedProduct: "Extrait de feuilles d'Eucalyptus"
      });
    }
    if (cowpeaAnthracnose) {
      recommendations.push({
        id: "r3",
        urgency: "HIGH",
        title: "Alerte de Stock : Extraits de Balanites",
        text: "L'anthracnose du niébé est active. Les cultivateurs de légumineuses ont besoin d'extrait de graines de Balanites aegyptiaca pour protéger leurs gousses.",
        suggestedProduct: "Extrait de graines de Balanites"
      });
    }
    if (genericMildew) {
      recommendations.push({
        id: "r4",
        urgency: "MEDIUM",
        title: "Demande saisonnière : Solutions contre l'Oïdium",
        text: "Des attaques d'oïdium (poudre blanche) sur maraîchage ont été enregistrées. Assurez-vous d'avoir du soufre organique ou du lait écrémé agricole.",
        suggestedProduct: "Soufre organique / Lait écrémé"
      });
    }

    // Default recommendation if empty
    if (recommendations.length === 0) {
      recommendations.push({
        id: "r-default",
        urgency: "LOW",
        title: "Stabilisation sanitaire - Demande de base",
        text: "Aucun foyer d'épidémie majeur n'est actif dans votre zone immédiate. Concentrez vos efforts sur la vente de Compost Organique enrichi et de semences maraîchères locales pour la nouvelle saison.",
        suggestedProduct: "Compost & Semences maraîchères"
      });
    }

    return recommendations;
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;
    
    const formattedPrice = newProdPrice.toLowerCase().includes("fcfa") 
      ? newProdPrice 
      : `${newProdPrice} FCFA`;

    const item: ProductItem = {
      id: `prod-${Math.random().toString(36).substring(2, 9)}`,
      name: newProdName,
      price: formattedPrice,
      category: newProdCategory,
      isAvailable: true,
      description: newProdDesc || "Aucune description fournie par le vendeur.",
      isApproved: false
    };

    setProducts((prev) => [...prev, item]);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdDesc("");
    alert("Produit enregistré avec succès ! Il sera visible sur la plateforme dès sa validation par l'administrateur.");
  };

  const handleToggleAvailability = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => p.id === id ? { ...p, isAvailable: !p.isAvailable } : p)
    );
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm("Voulez-vous vraiment supprimer ce produit de votre boutique ?")) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Farmer metrics
  const regionalFarmers = profiles.filter(
    (p) => p.role === "agriculteur" && (!p.region || p.region.toLowerCase().includes((userProfile.region || "").toLowerCase()))
  );

  return (
    <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-6">
      
      {/* Header section */}
      <div>
        <div className="flex items-center gap-2">
          <span className="bg-primary/10 text-primary text-[9px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider">
            Boutique Partenaire Agréée
          </span>
          <span className="text-stone-400 text-xs">•</span>
          <span className="text-stone-500 text-xs font-bold">{userProfile.region || "Toutes régions"}</span>
        </div>
        <h3 className="font-extrabold text-soil text-xl font-display mt-1">
          {userProfile.organization_name || userProfile.full_name || "Boutique d'Intrants Organiques"}
        </h3>
        <p className="text-xs text-stone-500 font-semibold mt-0.5">
          Gérez votre catalogue de remèdes naturels, suivez la demande locale et connectez-vous avec les maraîchers.
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-stone-100 gap-1 p-0.5 bg-stone-50 rounded-xl">
        <button
          onClick={() => setActiveSubTab("catalog")}
          className="flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
          style={{
            backgroundColor: activeSubTab === "catalog" ? "white" : "transparent",
            color: activeSubTab === "catalog" ? "var(--color-primary)" : "var(--color-stone-500)",
            boxShadow: activeSubTab === "catalog" ? "var(--shadow-xs)" : "none",
          }}
        >
          <Store className="h-4 w-4" />
          <span>Mon Catalogue ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab("demand")}
          className="flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
          style={{
            backgroundColor: activeSubTab === "demand" ? "white" : "transparent",
            color: activeSubTab === "demand" ? "var(--color-primary)" : "var(--color-stone-500)",
            boxShadow: activeSubTab === "demand" ? "white" : "none",
          }}
        >
          <TrendingUp className="h-4 w-4" />
          <span>Prédiction Demande ({regionalAlerts.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab("stats")}
          className="flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
          style={{
            backgroundColor: activeSubTab === "stats" ? "white" : "transparent",
            color: activeSubTab === "stats" ? "var(--color-primary)" : "var(--color-stone-500)",
            boxShadow: activeSubTab === "stats" ? "white" : "none",
          }}
        >
          <Users className="h-4 w-4" />
          <span>Mes Statistiques</span>
        </button>
      </div>

      {/* SUBTAB CONTENT: CATALOG PUBLIC MANAGER */}
      {activeSubTab === "catalog" && (
        <div className="flex flex-col gap-5">
          {/* Add Product Form */}
          <form onSubmit={handleAddProduct} className="p-4 border border-earth/10 rounded-2xl bg-stone-50 flex flex-col gap-3 shadow-xs">
            <h4 className="text-xs font-black text-soil uppercase tracking-wide flex items-center gap-1">
              <PlusCircle className="h-4 w-4 text-primary" />
              <span>Référencer un nouvel intrant bio</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase">Nom de la préparation</label>
                <input
                  type="text"
                  placeholder="Ex: Purin d'Ortie et Prêle Concentré..."
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-700 font-medium focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase">Prix public indicatif</label>
                <input
                  type="text"
                  placeholder="Ex: 3 000 ou 3 000 FCFA / Litre"
                  required
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-700 font-medium focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase">Catégorie AgriScan</label>
                <select
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value)}
                  className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-750 font-bold cursor-pointer focus:outline-none"
                >
                  <option value="Remèdes naturels">Remèdes naturels (Préparations de phytothérapie)</option>
                  <option value="Engrais organiques">Engrais organiques (Composts, lisiers)</option>
                  <option value="Semences locales">Semences locales (Variétés paysannes résistantes)</option>
                  <option value="Extraits de Neem">Extraits de Neem (Purins, huiles de margousier)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase">Description agronomique</label>
                <input
                  type="text"
                  placeholder="Efficacité, mode d'emploi, culture cible..."
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="text-xs p-2.5 border border-stone-200 rounded-xl bg-white text-stone-700 font-medium focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end mt-1">
              <button
                type="submit"
                className="bg-primary hover:bg-primary/95 text-white text-xs font-black px-4.5 py-2 rounded-xl cursor-pointer transition shadow-sm"
              >
                Mettre en vente
              </button>
            </div>
          </form>

          {/* List current products */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-black text-soil uppercase tracking-wide">Mon Inventaire en ligne</h4>
            <div className="flex flex-col gap-3">
              {products.map((p) => {
                const isSeed = p.category?.toLowerCase().includes("semence");
                const isFertilizer = p.category?.toLowerCase().includes("engrais") || p.category?.toLowerCase().includes("compost");
                const categoryColorClass = isSeed 
                  ? "bg-teal-500/10 text-teal-700 border-teal-500/15" 
                  : isFertilizer 
                  ? "bg-amber-500/10 text-amber-800 border-amber-500/15" 
                  : "bg-emerald-500/10 text-emerald-700 border-emerald-500/15";

                return (
                  <div 
                    key={p.id} 
                    className={`p-4.5 border rounded-[22px] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all shadow-3xs hover:shadow-xs hover:border-primary/15 ${
                      p.isAvailable 
                        ? "bg-white border-stone-150" 
                        : "bg-stone-50 border-stone-200 opacity-65"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 text-left">
                      {/* Product Bag Icon box */}
                      <div className={`p-3 rounded-2xl shrink-0 mt-0.5 shadow-3xs border transition-colors ${
                        p.isAvailable 
                          ? "bg-cream border-earth/10 text-primary" 
                          : "bg-stone-100 border-stone-200 text-stone-400"
                      }`}>
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                      
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h5 className="text-[13px] font-black text-soil leading-tight">{p.name}</h5>
                          <span className={`text-[8.5px] font-black border px-2 py-0.5 rounded-lg uppercase tracking-wider ${categoryColorClass}`}>
                            {p.category}
                          </span>

                          {p.isAvailable ? (
                            <span className="bg-emerald-100/80 text-emerald-800 border border-emerald-200 text-[8.5px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider flex items-center gap-1">
                              <span className="h-1 w-1 rounded-full bg-emerald-500"></span>
                              <span>En Stock</span>
                            </span>
                          ) : (
                            <span className="bg-stone-200 text-stone-600 border border-stone-300 text-[8.5px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider">
                              Rupture
                            </span>
                          )}

                          {p.isApproved ? (
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[8.5px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider flex items-center gap-1">
                              ✓ Validé & En Ligne
                            </span>
                          ) : (
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[8.5px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider animate-pulse">
                              ⏱ En attente de validation
                            </span>
                          )}
                        </div>
                        
                        <p className="text-[11px] text-stone-500 mt-1.5 font-semibold leading-relaxed max-w-lg">
                          {p.description}
                        </p>
                        
                        <div className="flex items-center gap-1.5 mt-2.5">
                          <Tag className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span className="text-xs font-black text-primary bg-primary/5 px-2.5 py-1 rounded-lg border border-primary/10">{p.price}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center shrink-0 w-full md:w-auto justify-end border-t md:border-t-0 pt-3.5 md:pt-0 border-stone-100">
                      <button
                        onClick={() => handleToggleAvailability(p.id)}
                        className={`text-[10.5px] font-black px-4 py-2.5 rounded-xl border transition-all cursor-pointer shadow-3xs ${
                          p.isAvailable 
                            ? "bg-white text-stone-600 border-stone-200 hover:bg-stone-50 hover:border-stone-300" 
                            : "bg-primary text-white border-primary hover:bg-primary/95"
                        }`}
                      >
                        {p.isAvailable ? "Signaler rupture" : "Mettre en stock"}
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-2.5 text-stone-400 hover:text-red-650 hover:bg-red-50 rounded-xl transition cursor-pointer border border-transparent hover:border-red-100"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* SUBTAB CONTENT: REGIONAL DISEASE COMMERCE ALERTS */}
      {activeSubTab === "demand" && (
        <div className="flex flex-col gap-4">
          <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4 flex gap-3 text-stone-700 text-xs leading-relaxed">
            <TrendingUp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <strong className="text-soil">Analyseur de Demandes :</strong> Ce module corrèle en temps réel les foyers d'épidémie biologique certifiés par les ONGs dans un rayon de 40 km autour de {userProfile.region} avec votre inventaire commercial. Préparez vos stocks à l'avance !
            </div>
          </div>

          <div className="flex flex-col gap-3.5">
            <h4 className="text-xs font-black text-soil uppercase tracking-wide">Opportunités de Distribution Biologique actives</h4>
            
            {getDemandRecommendations().map((rec) => (
              <div 
                key={rec.id} 
                className={`p-4.5 border rounded-2xl shadow-xs flex flex-col gap-2.5 transition-all ${
                  rec.urgency === "HIGH" 
                    ? "bg-red-50/20 border-red-100" 
                    : rec.urgency === "MEDIUM" 
                    ? "bg-amber-55/10 border-amber-100" 
                    : "bg-stone-50 border-stone-150"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-[12.5px] font-black text-soil flex items-center gap-1.5">
                    <ShieldAlert className={`h-4.5 w-4.5 ${rec.urgency === "HIGH" ? "text-red-600" : rec.urgency === "MEDIUM" ? "text-amber-500" : "text-stone-400"}`} />
                    <span>{rec.title}</span>
                  </h5>
                  <span className={`text-[8.5px] font-black px-2 py-0.5 rounded-full ${
                    rec.urgency === "HIGH" 
                      ? "bg-red-100 text-red-800" 
                      : rec.urgency === "MEDIUM" 
                      ? "bg-amber-100 text-amber-800" 
                      : "bg-stone-200 text-stone-700"
                  }`}>
                    {rec.urgency === "HIGH" ? "Priorité Élevée" : rec.urgency === "MEDIUM" ? "Priorité Moyenne" : "Normal"}
                  </span>
                </div>

                <p className="text-[11.5px] text-stone-550 font-semibold leading-relaxed">
                  {rec.text}
                </p>

                <div className="bg-white border border-stone-100/60 rounded-xl p-2.5 flex items-center justify-between gap-4 mt-1 text-[11px]">
                  <span className="text-stone-500 font-bold flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <span>Intrant cible recommandé :</span>
                    <strong className="text-soil font-black">{rec.suggestedProduct}</strong>
                  </span>
                  
                  <button 
                    onClick={() => {
                      setNewProdName(rec.suggestedProduct);
                      setNewProdCategory(rec.suggestedProduct.toLowerCase().includes("compost") ? "Engrais organiques" : "Remèdes naturels");
                      setActiveSubTab("catalog");
                      alert(`Le produit "${rec.suggestedProduct}" a été présaisi dans le formulaire de création.`);
                    }}
                    className="text-[10px] font-black text-primary hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Ajouter</span>
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: METRICS & EXPOSURE */}
      {activeSubTab === "stats" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-stone-50 border border-stone-150 rounded-2xl p-4.5 flex flex-col gap-1 text-center shadow-xs">
              <span className="text-stone-500 text-[10px] font-bold uppercase tracking-wider">Maraîchers desservis</span>
              <span className="text-3xl font-black text-primary">{regionalFarmers.length}</span>
              <span className="text-[9px] text-stone-400 font-semibold">dans un rayon de 40km</span>
            </div>

            <div className="bg-stone-50 border border-stone-150 rounded-2xl p-4.5 flex flex-col gap-1 text-center shadow-xs">
              <span className="text-stone-500 text-[10px] font-bold uppercase tracking-wider">Visibilité de la boutique</span>
              <span className="text-3xl font-black text-mango">148</span>
              <span className="text-[9px] text-stone-400 font-semibold">clics / appels cette semaine</span>
            </div>
          </div>

          <div className="bg-amber-50/40 border border-amber-100 rounded-2xl p-4 flex gap-3 text-stone-700 text-xs leading-relaxed">
            <Info className="h-4.5 w-4.5 text-mango shrink-0 mt-0.5" />
            <div>
              <strong className="text-soil">Analyse d'impact local :</strong> D'après les profils enregistrés dans le secteur de {userProfile.region}, la culture la plus cultivée est la <strong>Tomate (55%)</strong>, suivie du <strong>Maïs (30%)</strong> et du <strong>Niébé (15%)</strong>. Nous vous suggérons de stocker prioritairement les solutions destinées à ces cultures.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
