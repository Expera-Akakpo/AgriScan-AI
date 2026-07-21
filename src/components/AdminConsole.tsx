import React, { useState } from "react";
import { 
  ShieldAlert, 
  CheckCircle, 
  MapPin, 
  Phone, 
  Users, 
  ShoppingBag, 
  Trash2, 
  Activity, 
  Info, 
  Check, 
  X,
  Database,
  Camera,
  Layers
} from "lucide-react";
import { GeoAlert, Profile } from "../types";

interface AdminConsoleProps {
  userProfile: Profile;
  profiles: Profile[];
  onApproveProfile: (profileId: string) => void;
  onRejectProfile: (profileId: string) => void;
  alerts: GeoAlert[];
  diagnosticsCount: number;
}

export default function AdminConsole({ 
  userProfile, 
  profiles, 
  onApproveProfile, 
  onRejectProfile,
  alerts,
  diagnosticsCount
}: AdminConsoleProps) {
  const [activeSubTab, setActiveSubTab] = useState<"approvals" | "stats" | "database">("approvals");

  // Track custom products added by suppliers in localStorage
  const [localCustomProducts, setLocalCustomProducts] = useState<{ userId: string, shopName: string, product: any }[]>(() => {
    const list: { userId: string, shopName: string, product: any }[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("shop_products_")) {
          const userId = key.replace("shop_products_", "");
          const saved = localStorage.getItem(key);
          if (saved) {
            const products = JSON.parse(saved);
            const profileObj = profiles.find(p => p.id === userId);
            const shopName = profileObj?.organization_name || profileObj?.full_name || "Boutique Partenaire";
            
            products.forEach((p: any) => {
              list.push({ userId, shopName, product: p });
            });
          }
        }
      }
    } catch (e) {
      console.error("Error reading products for admin validation:", e);
    }
    return list;
  });

  const handleApproveProduct = (userId: string, productId: string) => {
    try {
      const saved = localStorage.getItem(`shop_products_${userId}`);
      if (saved) {
        const products = JSON.parse(saved);
        const updated = products.map((p: any) => p.id === productId ? { ...p, isApproved: true } : p);
        localStorage.setItem(`shop_products_${userId}`, JSON.stringify(updated));
        
        setLocalCustomProducts(prev => prev.map(item => {
          if (item.userId === userId && item.product.id === productId) {
            return { ...item, product: { ...item.product, isApproved: true } };
          }
          return item;
        }));
        
        alert("Le produit a été validé et est maintenant publié sur AgriScan !");
      }
    } catch (e) {
      console.error("Error approving product:", e);
    }
  };

  const handleRejectProduct = (userId: string, productId: string) => {
    try {
      const saved = localStorage.getItem(`shop_products_${userId}`);
      if (saved) {
        const products = JSON.parse(saved);
        const updated = products.map((p: any) => p.id === productId ? { ...p, isApproved: false } : p);
        localStorage.setItem(`shop_products_${userId}`, JSON.stringify(updated));
        
        setLocalCustomProducts(prev => prev.map(item => {
          if (item.userId === userId && item.product.id === productId) {
            return { ...item, product: { ...item.product, isApproved: false } };
          }
          return item;
        }));
        
        alert("Le produit a été retiré de la publication (suspendu).");
      }
    } catch (e) {
      console.error("Error rejecting product:", e);
    }
  };

  const pendingCount = profiles.filter(p => !p.is_approved && p.id !== userProfile.id).length;
  const pendingProductsCount = localCustomProducts.filter(item => !item.product.isApproved).length;

  return (
    <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-6">
      
      {/* Header section */}
      <div>
        <div className="flex items-center gap-2">
          <span className="bg-primary/10 text-primary text-[9px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider">
            Console d'Administration Globale
          </span>
          <span className="text-stone-400 text-xs">•</span>
          <span className="text-stone-500 text-xs font-bold">Système Général</span>
        </div>
        <h3 className="font-extrabold text-soil text-xl font-display mt-1">
          Console de Surveillance AgriScan IA
        </h3>
        <p className="text-xs text-stone-500 font-semibold mt-0.5">
          Modération des partenaires régionaux, surveillance épidémiologique et statistiques du réseau maraîcher.
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-stone-100 gap-1 p-0.5 bg-stone-50 rounded-xl">
        <button
          onClick={() => setActiveSubTab("approvals")}
          className="flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
          style={{
            backgroundColor: activeSubTab === "approvals" ? "white" : "transparent",
            color: activeSubTab === "approvals" ? "var(--color-primary)" : "var(--color-stone-500)",
            boxShadow: activeSubTab === "approvals" ? "var(--shadow-xs)" : "none",
          }}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Validations ({pendingCount})</span>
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
          <Activity className="h-4 w-4" />
          <span>Activité Réseau</span>
        </button>

        <button
          onClick={() => setActiveSubTab("database")}
          className="flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
          style={{
            backgroundColor: activeSubTab === "database" ? "white" : "transparent",
            color: activeSubTab === "database" ? "var(--color-primary)" : "var(--color-stone-500)",
            boxShadow: activeSubTab === "database" ? "white" : "none",
          }}
        >
          <Database className="h-4 w-4" />
          <span>Base Acteurs ({profiles.length})</span>
        </button>
      </div>

      {/* SUBTAB: APPROVALS QUEUE */}
      {activeSubTab === "approvals" && (
        <div className="flex flex-col gap-4">
          <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 flex gap-3 text-stone-700 text-xs leading-relaxed">
            <Info className="h-4.5 w-4.5 text-mango shrink-0 mt-0.5" />
            <div>
              <strong className="text-soil">Modération des Comptes :</strong> Pour préserver l'intégrité de la plateforme, les comptes de types <strong>ONG Locale</strong> et <strong>Fournisseur d'Intrants</strong> ne peuvent émettre d'alertes certifiées ou publier de produits qu'après vérification de leur numéro d'identification et de leur habilitation officielle.
            </div>
          </div>

          <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
            {profiles.filter((p) => p.id !== userProfile.id).length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-xs font-semibold">
                Aucun compte enregistré nécessitant une modération pour le moment.
              </div>
            ) : (
              profiles
                .filter((p) => p.id !== userProfile.id)
                .map((p) => {
                  const isApproved = p.is_approved;
                  return (
                    <div 
                      key={p.id} 
                      className={`p-4 border rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition shadow-xs bg-stone-50 border-stone-150`}
                    >
                      <div className="flex flex-col gap-1.5 text-left">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider ${
                            p.role === 'ong' 
                              ? 'bg-blue-50 text-blue-700 border border-blue-150'
                              : p.role === 'fournisseur'
                              ? 'bg-amber-50 text-amber-700 border border-amber-150'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-150'
                          }`}>
                            {p.role === 'ong' ? 'ONG' : p.role === 'fournisseur' ? 'Fournisseur' : 'Agriculteur'}
                          </span>
                          
                          {isApproved ? (
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[8px] font-black px-1.5 rounded flex items-center gap-0.5">
                              <Check className="h-2.5 w-2.5" /> Validé
                            </span>
                          ) : (
                            <span className="bg-amber-50 text-amber-800 border border-amber-100 text-[8px] font-black px-1.5 rounded flex items-center gap-0.5">
                              En attente
                            </span>
                          )}
                        </div>

                        <h4 className="font-extrabold text-soil text-sm">
                          {p.organization_name || p.full_name || "Nom non renseigné"}
                        </h4>

                        <p className="text-[10px] text-stone-500 font-semibold flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          <span>Région : {p.region || "Non précisée"} {p.phone ? `• Tél : ${p.phone}` : ""}</span>
                        </p>

                        {(p.role === 'ong' || p.role === 'fournisseur') && (
                          <div className="bg-white/80 border border-stone-100 p-2 rounded-lg flex flex-col gap-0.5 text-[9px] text-stone-600">
                            <span>Secteur / Catégorie : <strong>{p.category || 'Non renseigné'}</strong></span>
                            <span>Numéro ID : <strong className="font-mono text-primary font-bold">{p.identification_number || 'Non renseigné'}</strong></span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 shrink-0 self-end sm:self-center">
                        {!isApproved ? (
                          <button
                            onClick={() => {
                              onApproveProfile(p.id);
                              alert(`Le compte de ${p.organization_name || p.full_name} a été validé !`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Valider</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              onRejectProfile(p.id);
                              alert(`Le compte de ${p.organization_name || p.full_name} a été suspendu.`);
                            }}
                            className="bg-stone-50 hover:bg-red-50 hover:text-red-700 text-stone-500 border border-stone-200 font-bold text-xs px-3.5 py-2 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Revoquer</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Validation des Produits / Intrants */}
          <div className="bg-stone-50 border border-stone-200 rounded-[24px] p-5 flex flex-col gap-4 text-left mt-4">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-3">
              <ShoppingBag className="h-5 w-5 text-primary" />
              <div>
                <h4 className="font-extrabold text-soil text-[13.5px]">Validation des Intrants & Produits Bio</h4>
                <p className="text-[10px] text-stone-500 font-semibold">
                  Modérez les offres d'intrants maraîchers publiées par les fournisseurs agréés ({localCustomProducts.length} au total, {pendingProductsCount} en attente)
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
              {localCustomProducts.length === 0 ? (
                <div className="text-center py-8 text-stone-400 text-xs font-semibold">
                  Aucun produit personnalisé enregistré par les fournisseurs pour le moment.
                </div>
              ) : (
                localCustomProducts.map(({ userId, shopName, product }) => {
                  const isApproved = product.isApproved;
                  return (
                    <div 
                      key={product.id} 
                      className="bg-white border border-stone-150 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs hover:border-stone-200 transition"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] uppercase font-black text-primary bg-primary/5 px-2 py-0.5 rounded-md">
                            {shopName}
                          </span>
                          <span className="text-[9px] uppercase font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                            {product.category || "Intrant"}
                          </span>
                          {isApproved ? (
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[8.5px] font-black px-2 py-0.5 rounded flex items-center gap-0.5">
                              En ligne (Publié)
                            </span>
                          ) : (
                            <span className="bg-amber-50 text-amber-800 border border-amber-100 text-[8.5px] font-black px-2 py-0.5 rounded flex items-center gap-0.5">
                              En attente de validation
                            </span>
                          )}
                        </div>

                        <h5 className="font-extrabold text-soil text-sm mt-1">
                          {product.name}
                        </h5>
                        <p className="text-xs text-stone-550 leading-relaxed font-semibold">
                          {product.description}
                        </p>
                        <span className="text-xs font-black text-primary mt-1 block">
                          Prix : {product.price}
                        </span>
                      </div>

                      <div className="flex gap-2 shrink-0 self-end sm:self-center">
                        {!isApproved ? (
                          <button
                            onClick={() => handleApproveProduct(userId, product.id)}
                            className="bg-primary hover:bg-emerald-750 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Publier</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRejectProduct(userId, product.id)}
                            className="bg-stone-100 hover:bg-red-50 hover:text-red-700 text-stone-500 border border-stone-200 font-bold text-xs px-3.5 py-2 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1"
                          >
                            <X className="h-3.5 w-3.5" />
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
        </div>
      )}

      {/* SUBTAB: CENTRAL METRICS */}
      {activeSubTab === "stats" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-stone-50 border border-stone-150 rounded-2xl p-4 flex flex-col gap-1 text-center shadow-xs">
              <Users className="h-5 w-5 text-primary mx-auto mb-1" />
              <span className="text-stone-550 text-[9px] font-bold uppercase tracking-wider">Producteurs</span>
              <span className="text-2xl font-black text-soil">{profiles.filter(p => p.role === "agriculteur").length}</span>
            </div>

            <div className="bg-stone-50 border border-stone-150 rounded-2xl p-4 flex flex-col gap-1 text-center shadow-xs">
              <Camera className="h-5 w-5 text-mango mx-auto mb-1" />
              <span className="text-stone-550 text-[9px] font-bold uppercase tracking-wider">Diagnostics</span>
              <span className="text-2xl font-black text-soil">{diagnosticsCount || 12}</span>
            </div>

            <div className="bg-stone-50 border border-stone-150 rounded-2xl p-4 flex flex-col gap-1 text-center shadow-xs">
              <ShieldAlert className="h-5 w-5 text-red-600 mx-auto mb-1" />
              <span className="text-stone-550 text-[9px] font-bold uppercase tracking-wider">Foyers Actifs</span>
              <span className="text-2xl font-black text-soil">{alerts.filter(a => a.is_active).length}</span>
            </div>

            <div className="bg-stone-50 border border-stone-150 rounded-2xl p-4 flex flex-col gap-1 text-center shadow-xs">
              <ShoppingBag className="h-5 w-5 text-blue-600 mx-auto mb-1" />
              <span className="text-stone-550 text-[9px] font-bold uppercase tracking-wider">Boutiques</span>
              <span className="text-2xl font-black text-soil">{profiles.filter(p => p.role === "fournisseur").length}</span>
            </div>
          </div>

          <div className="bg-stone-50 border border-stone-150 rounded-2xl p-5 flex flex-col gap-3">
            <h4 className="text-xs font-black text-soil uppercase tracking-wide">Foyers Biologiques sous surveillance globale</h4>
            <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto pr-1">
              {alerts.map((a) => (
                <div key={a.id} className="p-3 bg-white border border-stone-150 rounded-xl flex justify-between items-center text-xs text-left shadow-3xs">
                  <div>
                    <span className="text-[9px] font-black text-red-700 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded uppercase">
                      {a.disease}
                    </span>
                    <span className="ml-1.5 font-bold text-soil">{a.crop || "Maraîchage"}</span>
                    <p className="text-[10px] text-stone-500 font-semibold mt-0.5 flex items-center gap-0.5">
                      <MapPin className="h-3 w-3 text-primary" />
                      <span>{a.region}</span>
                    </p>
                  </div>
                  
                  <div className="shrink-0 flex items-center gap-1.5">
                    {a.confirmed_by_ngo ? (
                      <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <Check className="h-2.5 w-2.5" /> Validé ONG
                      </span>
                    ) : (
                      <span className="text-[9px] font-semibold text-stone-500 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-full">
                        Non validé
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: GENERAL ACTORS DIRECTORY */}
      {activeSubTab === "database" && (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-stone-500 font-semibold">
            Répertoire central de tous les comptes enregistrés sur la plateforme AgriScan :
          </p>

          <div className="flex flex-col gap-3.5 max-h-[350px] overflow-y-auto pr-1">
            {profiles.map((p) => (
              <div 
                key={p.id} 
                className="p-3 bg-stone-50 border border-stone-150 rounded-xl flex items-center justify-between text-xs text-left shadow-3xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.2 rounded text-[8px] font-black uppercase tracking-wider ${
                      p.role === 'ong' 
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : p.role === 'fournisseur'
                        ? 'bg-amber-50 text-amber-700 border border-amber-100'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}>
                      {p.role === 'ong' ? 'ONG' : p.role === 'fournisseur' ? 'Fournisseur' : 'Agriculteur'}
                    </span>
                    <strong className="text-soil">{p.organization_name || p.full_name}</strong>
                  </div>
                  <p className="text-[10px] text-stone-500 font-semibold mt-1">
                    Région : {p.region || "Non précisée"} {p.phone ? `• Tél : ${p.phone}` : ""}
                  </p>
                </div>

                <div className="text-[10px] text-stone-500 italic font-semibold shrink-0">
                  {p.is_approved ? (
                    <span className="text-emerald-750 font-black">Certifié</span>
                  ) : (
                    <span className="text-stone-400 font-bold">En attente</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
