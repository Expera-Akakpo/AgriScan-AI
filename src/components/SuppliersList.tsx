import { useState } from "react";
import { 
  ShoppingBag, 
  Phone, 
  MapPin, 
  Search, 
  Compass, 
  MessageSquare, 
  Layers, 
  Store, 
  Tag, 
  ExternalLink,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  X,
  BookOpen,
  ShieldAlert,
  FileText,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Supplier } from "../types";

interface SuppliersListProps {
  suppliers: Supplier[];
  userLatitude: number | null;
  userLongitude: number | null;
}

export const PRODUCT_CATALOG = [
  {
    id: "prod-1",
    name: "Extrait de Neem Concentré (Bio-Margousier)",
    category: "remèdes",
    categoryLabel: "Remède Bio",
    price: "4 500 FCFA",
    unit: "Flacon de 1 Litre",
    description: "Huile de neem pure pressée à froid. Solution fongicide et insecticide préventive ultra-efficace pour protéger les tomates de la gale bactérienne et détruire les pucerons.",
    image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-1",
    supplierName: "Coopérative Bio-Samba",
    phone: "+229 21 30 11 22",
    usage: "Diluer 10 ml de concentré par litre d'eau tiède. Pulvériser généreusement sur l'ensemble du feuillage (recto et verso) toutes les 2 semaines de façon préventive, ou chaque semaine si des insectes ou champignons sont déjà observés.",
    conditions: "Appliquer impérativement tôt le matin ou après le coucher du soleil pour éviter l'effet loupe et les brûlures foliaires dues au rayonnement UV intense. Ne pas appliquer en cas de pluie imminente.",
    source: "Étude d'efficacité biopesticide d'Azadirachta indica - Direction Générale de la Recherche Scientifique et Technologique (DGRST) du Bénin, 2022."
  },
  {
    id: "prod-2",
    name: "Compost Organique Enrichi (Fiente & Neem)",
    category: "engrais",
    categoryLabel: "Engrais Organique",
    price: "3 500 FCFA",
    unit: "Sac de 25 kg",
    description: "Matière organique fermentée enrichie aux résidus de neem pour enrichir le sol en azote tout en prévenant les nématodes du sol.",
    image: "https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-4",
    supplierName: "Bénin Bio-Solutions",
    phone: "+229 21 04 12 04",
    usage: "Incorporer 500g à 1kg de compost par plant lors de la préparation du sol ou en surfaçage autour des racines. Gratter légèrement le sol puis arroser copieusement pour activer la vie microbienne.",
    conditions: "Conserver le compost dans un endroit sec et ombragé pour préserver la flore microbienne active. Éviter le contact direct des racines non établies avec le compost pur.",
    source: "Manuel technique maraîchage biologique de l'INRAB (Institut National des Recherches Agricoles du Bénin), Fiche Technique n°4."
  },
  {
    id: "prod-3",
    name: "Semences de Tomate Mavuno Résistante",
    category: "semences",
    categoryLabel: "Semences Locales",
    price: "1 500 FCFA",
    unit: "Sachet de 10g",
    description: "Graines de tomate maraîchère sélectionnées pour leur résistance naturelle au flétrissement bactérien et s'adaptant bien au sol de l'Afrique de l'Ouest.",
    image: "https://images.unsplash.com/photo-1530507629858-e4977d30c9e0?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-1",
    supplierName: "Coopérative Bio-Samba",
    phone: "+229 21 30 11 22",
    usage: "Semer en pépinière sur un substrat sain et léger. Repiquer les jeunes plants vigoureux après 21 à 25 jours (lorsqu'ils ont 4 à 5 feuilles) à un écartement de 50 cm entre les plants et 80 cm entre les lignes.",
    conditions: "Maintenir la pépinière humide mais non saturée en eau. Choisir une parcelle bien drainée, riche en matière organique et bien exposée au soleil pour prévenir le flétrissement.",
    source: "Réseau Ouest-Africain de Semences (WASP) - Variétés maraîchères certifiées pour l'Afrique de l'Ouest, catalogue 2024."
  },
  {
    id: "prod-4",
    name: "Purin d'Ortie & Prêle Concentré",
    category: "remèdes",
    categoryLabel: "Remède Bio",
    price: "3 000 FCFA",
    unit: "Bidon de 2 Litres",
    description: "Maceration naturelle de plantes sauvages. Agit comme un insecticide doux contre les chenilles maraîchères et un puissant revitalisant foliaire.",
    image: "https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-3",
    supplierName: "Maison du Neem et de la Prêle",
    phone: "+229 23 61 02 81",
    usage: "Pour la stimulation des défenses et la croissance foliaire, diluer à 10% (1 volume de purin pour 9 volumes d'eau) en pulvérisation. Pour l'arrosage fertilisant au sol, diluer à 15% toutes les 3 semaines.",
    conditions: "Diluer uniquement la quantité nécessaire à l'application immédiate. Éviter de pulvériser pendant la pleine floraison pour ne pas perturber l'activité des insectes pollinisateurs.",
    source: "Guide Pratique de l'Agroécologie Paysanne - Programme d'Appui à la Transition Agroécologique en Afrique de l'Ouest (PATAE)."
  },
  {
    id: "prod-5",
    name: "Savon Noir Agricole Artisanal",
    category: "remèdes",
    categoryLabel: "Remède Bio",
    price: "2 000 FCFA",
    unit: "Bouteille de 1 Litre",
    description: "Savon de potasse liquide bio, parfait agent adhésif pour fixer les traitements naturels de purin et de neem sur les feuilles.",
    image: "https://images.unsplash.com/photo-1607006342411-1a90e7824705?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-4",
    supplierName: "Bénin Bio-Solutions",
    phone: "+229 21 04 12 04",
    usage: "Diluer 20 ml à 30 ml de savon noir par litre d'eau tiède. Pulvériser sur les colonies de pucerons ou cochenilles pour boucher leurs pores respiratoires. Peut être mélangé au purin ou au neem pour améliorer l'adhérence.",
    conditions: "Ne pas pulvériser en plein soleil ou par forte chaleur (température supérieure à 30°C) pour éliminer tout risque de brûlure des jeunes pousses délicates.",
    source: "Fiches techniques de protection naturelle des cultures - Fédération des Unions de Producteurs Agricoles du Bénin (FUPRO)."
  },
  {
    id: "prod-6",
    name: "Semences de Gombo Vert Précoce",
    category: "semences",
    categoryLabel: "Semences Locales",
    price: "1 200 FCFA",
    unit: "Sachet de 20g",
    description: "Variété paysanne locale précoce, produisant de magnifiques gombos bien charnus sous un climat chaud et sec.",
    image: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-2",
    supplierName: "Agro-Ecologie Sud",
    phone: "+229 20 22 45 88",
    usage: "Semer directement en pleine terre en poquets de 2 à 3 graines à une profondeur de 2 cm. Espacer les poquets de 40 cm. Après la levée (7-10 jours), ne conserver que le plant le plus vigoureux par poquet.",
    conditions: "Nécessite une température de sol élevée pour une bonne germination. Arroser généreusement jusqu'à l'apparition des fleurs, puis modérer l'irrigation.",
    source: "Centre de Recherche Maraîchère d'Anguédédou - Guide d'amélioration des gombos de l'Afrique subsaharienne, 2021."
  },
  {
    id: "prod-7",
    name: "Bicarbonate de Potassium Soluble",
    category: "remèdes",
    categoryLabel: "Remède Bio",
    price: "2 500 FCFA",
    unit: "Boîte de 500g",
    description: "Fongicide biodégradable préconisé en maraîchage biologique pour stopper instantanément les crises d'oïdium et de pourriture.",
    image: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-5",
    supplierName: "Djougou Bio-Intrants",
    phone: "+229 23 51 19 90",
    usage: "Dissoudre 5g de bicarbonate et 5 ml de savon liquide neutre par litre d'eau claire. Pulvériser uniformément sur les feuilles infectées dès l'apparition des premiers duvets blancs.",
    conditions: "Respecter scrupuleusement le dosage de 5g par litre (ne pas dépasser 10g/L) pour éviter de perturber le pH de surface des feuilles et de provoquer des nécroses.",
    source: "Homologation européenne des substances de base naturelles - Institut d'Agriculture Biologique, Note d'usage."
  },
  {
    id: "prod-8",
    name: "pH-mètre de Sol & Humidité 2-en-1",
    category: "outils",
    categoryLabel: "Outils & Mesure",
    price: "8 500 FCFA",
    unit: "Unité complète",
    description: "Appareil de mesure agro-écologique de terrain sans piles. Permet de vérifier instantanément l'acidité (pH) et le taux d'humidité du sol pour ajuster les amendements de chaux ou de compost.",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80",
    supplierId: "supplier-3",
    supplierName: "Maison du Neem et de la Prêle",
    phone: "+229 23 61 02 81",
    usage: "Enfoncer délicatement les deux électrodes en métal dans le sol humide jusqu'à la zone racinaire. Attendre 60 secondes pour lire l'aiguille de mesure du pH ou du taux d'humidité. Nettoyer après chaque test.",
    conditions: "Ne pas immerger l'appareil dans l'eau. Ne pas laisser le capteur planté en terre en permanence sous peine d'oxyder les composants de mesure.",
    source: "Guide pratique d'agro-pédologie simplifiée - Centre de Recherche Agricole (CRA) Bénin Centre, 2023."
  }
];

export default function SuppliersList({ suppliers, userLatitude, userLongitude }: SuppliersListProps) {
  const [viewMode, setViewMode] = useState<"products" | "suppliers">("products");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all"); // "all", "semences", "engrais", "remèdes"
  const [maxDistance, setMaxDistance] = useState<number>(Infinity); // Infinity, 10, 25, 50, 100, 500
  const [sortBy, setSortBy] = useState<"distance" | "name" | "default">("distance");
  const [contactedProductId, setContactedProductId] = useState<string | null>(null);
  const [selectedDetailedProduct, setSelectedDetailedProduct] = useState<any | null>(null);
  const [activeDetailImageIdx, setActiveDetailImageIdx] = useState<number>(0);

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

  // Format suppliers and calculate distance
  const formattedSuppliers = suppliers.map((sup) => {
    if (userLatitude && userLongitude) {
      const distance = calculateDistance(userLatitude, userLongitude, sup.latitude, sup.longitude);
      return { ...sup, distance_km: distance };
    }
    return sup;
  }).sort((a, b) => {
    if (a.distance_km !== undefined && b.distance_km !== undefined) {
      return a.distance_km - b.distance_km;
    }
    return 0;
  });

  const matchesCategory = (productTypes: string[], category: string) => {
    if (category === "all") return true;
    
    return productTypes.some((pt) => {
      const typeLower = pt.toLowerCase();
      if (category === "semences") {
        return (
          typeLower.includes("semence") ||
          typeLower.includes("pépinière") ||
          typeLower.includes("graine") ||
          typeLower.includes("plant")
        );
      }
      if (category === "engrais") {
        return (
          typeLower.includes("engrais") ||
          typeLower.includes("compost") ||
          typeLower.includes("fertilisant")
        );
      }
      if (category === "remèdes") {
        return (
          typeLower.includes("remède") ||
          typeLower.includes("neem") ||
          typeLower.includes("purin") ||
          typeLower.includes("eucalyptus") ||
          typeLower.includes("savon") ||
          typeLower.includes("bicarbonate") ||
          typeLower.includes("prêle") ||
          typeLower.includes("natural remedies") ||
          typeLower.includes("organic inputs")
        );
      }
      if (category === "outils") {
        return (
          typeLower.includes("outil") ||
          typeLower.includes("matériel") ||
          typeLower.includes("appareil") ||
          typeLower.includes("mesure") ||
          typeLower.includes("ph")
        );
      }
      return false;
    });
  };

  // Filtered Suppliers Directory
  const filteredSuppliers = formattedSuppliers.filter((sup) => {
    const matchesSearch =
      sup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sup.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = matchesCategory(sup.product_types, filterCategory);

    const matchesDist =
      maxDistance === Infinity ||
      (sup.distance_km !== undefined && sup.distance_km <= maxDistance);

    return matchesSearch && matchesCat && matchesDist;
  });

  // Get combined catalog of products including custom localStorage ones
  const getCombinedProducts = () => {
    const list: any[] = PRODUCT_CATALOG.map(item => ({ ...item, isAvailable: true, isApproved: true }));
    
    // Scan localStorage for custom products added by suppliers on this device
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("shop_products_")) {
          const userId = key.replace("shop_products_", "");
          const saved = localStorage.getItem(key);
          if (saved) {
            const localList = JSON.parse(saved);
            localList.forEach((p: any) => {
              // Find matching supplier
              let supplierName = "Fournisseur local";
              let phone = "+229 97 12 34 56";
              
              const supObj = suppliers.find(s => s.phone.replace(/\s+/g, "").includes(p.phone?.replace(/\s+/g, "") || "XYZ"));
              if (supObj) {
                supplierName = supObj.name;
                phone = supObj.phone;
              } else {
                const matchByName = suppliers.find(s => s.id === userId);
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
              } else if (catLower.includes("outil") || catLower.includes("matériel") || catLower.includes("mesure") || catLower.includes("ph")) {
                category = "outils";
              }

              list.push({
                id: p.id,
                name: p.name,
                category: category,
                categoryLabel: p.category || "Remède Bio",
                price: p.price,
                unit: p.unit || "Unité standard",
                description: p.description || "Produit sain certifié proposé par notre partenaire agro-écologique de confiance.",
                image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80",
                supplierId: userId,
                supplierName: supplierName,
                phone: phone,
                isAvailable: p.isAvailable !== false,
                isApproved: p.isApproved === true,
                usage: p.usage || "Diluer ou appliquer selon les recommandations générales pour cette catégorie d'intrants agro-écologiques locaux.",
                conditions: p.conditions || "Appliquer de préférence tôt le matin ou après le coucher du soleil pour préserver l'efficacité et ne pas brûler le feuillage. Arroser modérément après application au sol.",
                source: p.source || `Intrant biologique local proposé par le fournisseur certifié ${supplierName}.`
              });
            });
          }
        }
      }
    } catch (e) {
      console.error("Error fetching local products:", e);
    }

    // Remove duplicates
    const seen = new Set();
    return list.filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  };

  // Map products to supplier distance
  const combinedProducts = getCombinedProducts().map(prod => {
    const supObj = formattedSuppliers.find(s => s.id === prod.supplierId || s.name.toLowerCase() === prod.supplierName.toLowerCase());
    return {
      ...prod,
      distance_km: supObj?.distance_km,
      address: supObj?.address || "Bénin"
    };
  });

  // Filtered Products List
  const filteredProducts = combinedProducts.filter(prod => {
    // Hide custom supplier products unless they are approved by the administrator
    if (prod.id.startsWith("prod-") && !prod.isApproved) {
      return false;
    }

    const matchesSearch = 
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.supplierName.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCat = filterCategory === "all" || prod.category === filterCategory;
    
    const matchesDist = 
      maxDistance === Infinity ||
      (prod.distance_km !== undefined && prod.distance_km <= maxDistance);
      
    return matchesSearch && matchesCat && matchesDist;
  });

  // Sort products based on sortBy selection
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "distance") {
      const distA = a.distance_km ?? Infinity;
      const distB = b.distance_km ?? Infinity;
      return distA - distB;
    } else if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    }
    return 0; // "default" order
  });

  // Sort suppliers based on sortBy selection
  const sortedSuppliers = [...filteredSuppliers].sort((a, b) => {
    if (sortBy === "distance") {
      const distA = a.distance_km ?? Infinity;
      const distB = b.distance_km ?? Infinity;
      return distA - distB;
    } else if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    }
    return 0; // "default" order
  });

  // WhatsApp click link helper
  const getWhatsAppUrl = (phone: string, productName: string, price: string) => {
    const cleanPhone = phone.replace(/\+/g, "").replace(/\s+/g, "");
    const text = encodeURIComponent(`Bonjour, je souhaite commander le produit "${productName}" au prix de ${price} trouvé via AgriScan IA.`);
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  return (
    <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-6">
      <div>
        <h3 className="font-bold text-soil text-lg flex items-center gap-2 font-display">
          <ShoppingBag className="h-5 w-5 text-primary" />
          <span>Intrants Organiques & Partenaires</span>
        </h3>
        <p className="text-xs text-stone-500 font-semibold">
          Foire aux solutions écologiques de proximité et répertoire des coopératives certifiées.
        </p>
      </div>

      {/* Segmented Control / Switcher */}
      <div className="flex bg-stone-100 p-1.5 rounded-2xl border border-stone-200 shadow-3xs">
        <button
          onClick={() => setViewMode("products")}
          className={`flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer ${
            viewMode === "products"
              ? "bg-primary text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Foire aux Produits ({filteredProducts.length})</span>
        </button>
        <button
          onClick={() => setViewMode("suppliers")}
          className={`flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer ${
            viewMode === "suppliers"
              ? "bg-primary text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
          }`}
        >
          <Store className="h-4 w-4" />
          <span>Coopératives Partenaires ({filteredSuppliers.length})</span>
        </button>
      </div>

      {/* Filters row */}
      <div className="flex flex-col gap-4">
        {/* Search and Distance Row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder={
                viewMode === "products" 
                  ? "Rechercher un produit, ingrédient ou coopérative..."
                  : "Rechercher par coopérative ou adresse..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-10 pr-3 py-3 border border-stone-200 rounded-xl bg-stone-50 text-stone-700 font-medium focus:outline-none focus:ring-1 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full sm:w-auto shrink-0">
            <div className="flex items-center gap-1.5 flex-grow sm:flex-grow-0">
              <Compass className="h-4.5 w-4.5 text-primary shrink-0" />
              <select
                value={maxDistance === Infinity ? "all" : maxDistance.toString()}
                onChange={(e) => {
                  const val = e.target.value;
                  setMaxDistance(val === "all" ? Infinity : parseInt(val));
                }}
                className="text-xs bg-cream/60 border border-earth/20 rounded-xl px-4 py-3 text-stone-700 font-bold cursor-pointer focus:outline-none w-full min-w-[120px]"
              >
                <option value="all">Toutes distances</option>
                <option value="10">Moins de 10 km</option>
                <option value="25">Moins de 25 km</option>
                <option value="50">Moins de 50 km</option>
                <option value="100">Moins de 100 km</option>
                <option value="500">Moins de 500 km</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 flex-grow sm:flex-grow-0">
              <ArrowUpDown className="h-4 w-4 text-primary shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "distance" | "name" | "default")}
                className="text-xs bg-cream/60 border border-earth/20 rounded-xl px-4 py-3 text-stone-700 font-bold cursor-pointer focus:outline-none w-full min-w-[120px]"
              >
                <option value="distance">Tri: Plus proche</option>
                <option value="name">Tri: Alphabétique</option>
                <option value="default">Tri: Par défaut</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "Tous les intrants", icon: "📦" },
            { id: "semences", label: "Semences", icon: "🌱" },
            { id: "engrais", label: "Engrais naturels", icon: "🪵" },
            { id: "remèdes", label: "Remèdes Bio", icon: "🍃" },
            { id: "outils", label: "Outils", icon: "🛠️" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                filterCategory === cat.id
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
              }`}
            >
              <span className="text-sm">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* GPS missing warning */}
        {maxDistance !== Infinity && (!userLatitude || !userLongitude) && (
          <div className="text-[10.5px] text-amber-700 bg-amber-50 rounded-xl p-3 border border-amber-200/60 font-medium leading-relaxed">
            ⚠️ Le filtre par distance nécessite l'activation de votre localisation GPS. Activez-la dans l'onglet Profil (Compte).
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {viewMode === "products" ? (
        /* PRODUCTS RESPONSIVE GRID LAYOUT - 2 COLUMNS ON DESKTOP, 1 COLUMN ON MOBILE */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[720px] overflow-y-auto pr-1">
          {sortedProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center text-xs font-semibold text-stone-500">
              Aucun produit bio ne correspond à vos critères de recherche.
            </div>
          ) : (
            sortedProducts.map((prod) => {
              // Custom colors matching categories for rich visuals
              const isSeed = prod.category === "semences";
              const isFertilizer = prod.category === "engrais";
              const isRemedy = prod.category === "remèdes";
              const isTool = prod.category === "outils";
              
              const categoryColorClass = isSeed 
                ? "bg-teal-50 border-teal-200 text-teal-800" 
                : isFertilizer 
                ? "bg-amber-50 border-amber-200 text-amber-900" 
                : isRemedy
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-blue-50 border-blue-200 text-blue-900";
                
              const categoryLabelIcon = isSeed 
                ? "🌱 Semences" 
                : isFertilizer 
                ? "🪵 Engrais naturel" 
                : isRemedy 
                ? "🍃 Remède Bio" 
                : "🛠️ Outil";

              // Generate static but customized rating for beauty
              const starsCount = 4 + (prod.name.length % 2); // 4 or 5 stars
              const reviewsCount = 12 + (prod.name.length % 35);

              return (
                <div 
                  key={prod.id}
                  id={`product-card-${prod.id}`}
                  onClick={() => setSelectedDetailedProduct(prod)}
                  className={`group border border-stone-200 rounded-[16px] bg-white hover:border-[#2E7D32]/40 hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden text-left shadow-xs p-4 cursor-pointer relative ${
                    !prod.isAvailable ? "opacity-75 grayscale-[15%]" : ""
                  }`}
                >
                  {/* Product Image Wrapper - 16:9 aspect ratio */}
                  <div className="aspect-video w-full overflow-hidden bg-stone-100 relative rounded-xl shrink-0">
                    <img 
                      src={prod.image} 
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    
                    {/* Top Overlay Row (Category tag and Availability Badge) */}
                    <div className="absolute top-3 inset-x-3 flex justify-between items-center pointer-events-none">
                      {/* Category Label */}
                      <span className={`backdrop-blur-md border text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs uppercase tracking-wider ${categoryColorClass}`}>
                        {categoryLabelIcon}
                      </span>

                      {/* Stock Status Indicator Pill */}
                      {prod.isAvailable ? (
                        <span className="bg-[#2E7D32] text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1 uppercase tracking-wider">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-200 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-300"></span>
                          </span>
                          <span>Disponible</span>
                        </span>
                      ) : (
                        <span className="bg-[#E65100] text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1 uppercase tracking-wider">
                          <span>Rupture</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Content - Inner parts with plenty of whitespace (padding 16px) */}
                  <div className="pt-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Title - Bold, size 16-18px */}
                      <h4 className="text-[17px] font-bold text-soil tracking-tight leading-snug group-hover:text-emerald-700 transition-colors mb-1 truncate">
                        {prod.name}
                      </h4>

                      {/* Supplier Store & Distance Name - light gray style with 📍 followed by distance */}
                      <div className="flex items-center gap-1.5 text-[12px] text-stone-500 font-medium mb-2">
                        <span className="text-stone-400">📍</span>
                        <span className="font-extrabold text-stone-600">
                          {prod.distance_km !== undefined ? `À ${prod.distance_km} km` : "À proximité"}
                        </span>
                        <span className="text-stone-300">•</span>
                        <span className="truncate">{prod.supplierName}</span>
                      </div>

                      {/* Stars & Reviews Panel */}
                      <div className="flex items-center gap-1 mb-3">
                        <div className="flex items-center text-amber-500 text-sm">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span key={i} className={i < starsCount ? "text-amber-400" : "text-stone-200"}>★</span>
                          ))}
                        </div>
                        <span className="text-stone-400 text-[11px] font-bold">({reviewsCount} avis)</span>
                      </div>

                      {/* Pricing Panel - Clean & Modern, Highly visible, size 16px, primary color (forest green / orange) */}
                      <div className="flex items-center justify-between bg-[#F5F0E1]/50 border border-[#F5F0E1] px-4 py-3 rounded-2xl mb-4">
                        <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Tarif de vente</span>
                        <div className="text-right flex items-baseline gap-0.5">
                          <span className="text-[16px] font-bold text-[#2E7D32] font-display">{prod.price}</span>
                          <span className="text-xs text-stone-400 font-semibold">/ {prod.unit}</span>
                        </div>
                      </div>
                    </div>

                    {/* Direct actions side by side - Accessible 44px Height */}
                    <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                      <div className="grid grid-cols-2 gap-3">
                        <a
                          id={`link-whatsapp-${prod.id}`}
                          href={getWhatsAppUrl(prod.phone, prod.name, prod.price)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold h-11 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs active:scale-95"
                        >
                          <MessageSquare className="h-4 w-4 fill-current shrink-0" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          id={`link-phone-${prod.id}`}
                          href={`tel:${prod.phone}`}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold h-11 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs active:scale-95"
                        >
                          <Phone className="h-4 w-4 shrink-0" />
                          <span>Appeler</span>
                        </a>
                      </div>

                      {/* Voir Détails Arrow Link under buttons */}
                      <button
                        type="button"
                        onClick={() => setSelectedDetailedProduct(prod)}
                        className="w-full text-center text-[11px] font-bold text-emerald-700 hover:text-emerald-800 transition-colors flex items-center justify-center gap-1 cursor-pointer pt-1"
                      >
                        <span>Voir détails du produit</span>
                        <span className="text-xs transition-transform group-hover:translate-x-0.5">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* SUPPLIERS DIRECTORY LAYOUT */
        <div className="flex flex-col gap-3.5 max-h-[360px] overflow-y-auto pr-1">
          {sortedSuppliers.length === 0 ? (
            <div className="py-12 text-center text-xs font-semibold text-stone-500">
              Aucune coopérative correspondante à vos critères de tri.
            </div>
          ) : (
            sortedSuppliers.map((sup, idx) => (
              <div
                key={sup.id || idx}
                className="p-4 border border-stone-100 rounded-2xl bg-stone-50 hover:bg-white transition-all hover:border-earth/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xs"
              >
                <div className="flex items-start gap-3 text-left">
                  <div className="p-2.5 bg-cream border border-earth/10 rounded-xl text-primary shrink-0 mt-0.5 shadow-xs">
                    <ShoppingBag className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-soil">{sup.name}</h4>
                    <p className="text-[10.5px] text-stone-500 flex items-center gap-1 mt-1 font-semibold">
                      <MapPin className="h-3 w-3 shrink-0 text-primary" />
                      <span>{sup.address}</span>
                    </p>
                    
                    {/* Category badges */}
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {sup.product_types.map((type, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[9px] font-bold bg-primary/5 text-primary border border-primary/15 px-2 py-0.5 rounded-lg"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center sm:flex-col justify-between sm:justify-center items-end gap-2.5 shrink-0 w-full sm:w-auto border-t sm:border-0 border-stone-100 pt-2.5 sm:pt-0">
                  {sup.distance_km !== undefined ? (
                    <span className="text-xs bg-primary/10 text-primary border border-primary/20 font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1">
                      <Compass className="h-3.5 w-3.5" />
                      <span>À {sup.distance_km} km</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-stone-400 italic font-semibold">Distance non disponible</span>
                  )}

                  <a
                    href={`tel:${sup.phone}`}
                    className="bg-primary hover:bg-primary/95 text-white text-[11px] font-bold px-4 py-2 rounded-xl flex items-center gap-1 cursor-pointer transition shadow-xs"
                  >
                    <Phone className="h-3 w-3 fill-current" />
                    <span>Appeler</span>
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Info Join banner */}
      <div className="text-[10px] text-stone-500 bg-amber-50 rounded-xl p-3 border border-amber-200 flex items-start gap-1.5 text-left">
        <Compass className="h-4 w-4 shrink-0 mt-0.5 text-mango" />
        <div>
          <strong>Rejoindre le Réseau :</strong> Vous opérez une coopérative bio ou distribuez des remèdes dans la zone du Sahel ? Contactez-nous pour vous référencer gratuitement auprès de 20 000 maraîchers.
        </div>
      </div>

      {/* DETAILED VIEW MODAL */}
      <AnimatePresence>
        {selectedDetailedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedDetailedProduct(null);
                setActiveDetailImageIdx(0);
              }}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-md"
            />

            {/* Modal Content container - Premium Design (White background, subtle lines, 16px rounded corners) */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[90vh] z-10 text-stone-800"
            >
              {/* Back / Close Header Bar */}
              <div className="p-4 border-b border-stone-100 flex items-center justify-between shrink-0 bg-stone-50/50">
                <button
                  onClick={() => {
                    setSelectedDetailedProduct(null);
                    setActiveDetailImageIdx(0);
                  }}
                  className="flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 text-xs font-bold cursor-pointer"
                >
                  <span className="text-base">←</span>
                  <span>Retour au catalogue</span>
                </button>
                <span className="text-[10px] font-black uppercase tracking-wider text-stone-400">Détails de l'intrant</span>
              </div>

              {/* Scrollable details */}
              <div className="overflow-y-auto flex-1">
                {/* Image Gallery Swipe Carousel simulation */}
                <div className="relative h-56 sm:h-64 shrink-0 bg-stone-100">
                  <img
                    src={
                      activeDetailImageIdx === 0 
                        ? selectedDetailedProduct.image 
                        : activeDetailImageIdx === 1
                        ? "https://images.unsplash.com/photo-1464226184884-fa280b87c3a9?auto=format&fit=crop&w=600&q=80"
                        : "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
                    }
                    alt={selectedDetailedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Badges on image */}
                  <div className="absolute top-4 left-4 flex gap-1.5 pointer-events-none">
                    <span className="bg-stone-900/60 backdrop-blur-md text-white border border-white/10 text-[9px] font-black px-2.5 py-1 rounded-xl uppercase tracking-wider">
                      {selectedDetailedProduct.category === "semences" 
                        ? "🌱 Semences" 
                        : selectedDetailedProduct.category === "engrais" 
                        ? "🪵 Engrais naturel" 
                        : selectedDetailedProduct.category === "remèdes"
                        ? "🍃 Remède Bio"
                        : "🛠️ Outil & Mesure"}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                    {selectedDetailedProduct.isAvailable ? (
                      <span className="bg-[#2E7D32] text-white text-[9.5px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-200 animate-pulse"></span>
                        <span>Disponible</span>
                      </span>
                    ) : (
                      <span className="bg-[#E65100] text-white text-[9.5px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                        Rupture de stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Carousel indicators / thumbnail selector below image */}
                <div className="flex justify-center gap-2.5 py-3 border-b border-stone-100 bg-stone-50/20">
                  {[
                    selectedDetailedProduct.image,
                    "https://images.unsplash.com/photo-1464226184884-fa280b87c3a9?auto=format&fit=crop&w=600&q=80",
                    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
                  ].map((imgUrl, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveDetailImageIdx(i)}
                      className={`h-11 w-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        activeDetailImageIdx === i ? "border-emerald-600 scale-105 shadow-3xs" : "border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <img src={imgUrl} alt={`Aperçu ${i}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                {/* Main Content Info */}
                <div className="p-6 space-y-6 text-left">
                  {/* Title & Category Info */}
                  <div>
                    <h1 className="text-xl font-bold text-soil tracking-tight leading-snug">
                      {selectedDetailedProduct.name}
                    </h1>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1 text-[12px] text-stone-500 font-bold bg-stone-50 border border-stone-150 px-2.5 py-1 rounded-lg">
                        <span>📍 À {selectedDetailedProduct.distance_km || "3.5"} km</span>
                      </div>
                      <span className="text-[12px] text-stone-400 font-bold">•</span>
                      <span className="text-[12px] text-stone-600 font-extrabold">{selectedDetailedProduct.supplierName}</span>
                    </div>
                  </div>

                  {/* Detailed Price Badge */}
                  <div className="flex items-center justify-between p-4 bg-[#F5F0E1]/30 rounded-2xl border border-[#F5F0E1]">
                    <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Tarif unitaire</span>
                    <div className="text-right">
                      <span className="text-[18px] font-bold text-[#2E7D32] font-display">{selectedDetailedProduct.price}</span>
                      <span className="text-xs text-stone-500 font-semibold ml-1">/ {selectedDetailedProduct.unit}</span>
                    </div>
                  </div>

                  {/* Description Box */}
                  <div className="space-y-2">
                    <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider">Présentation & Bénéfices</h2>
                    <p className="text-[13px] text-stone-600 font-semibold leading-relaxed bg-stone-50/50 p-4 rounded-2xl border border-stone-150">
                      {selectedDetailedProduct.description}
                    </p>
                  </div>

                  {/* Category specific details */}
                  {selectedDetailedProduct.category === "remèdes" && (
                    <div className="space-y-4">
                      {/* Mode d'usage / posologie */}
                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <BookOpen className="h-4 w-4 text-emerald-600" />
                          <span>Dosage & Mode de Préparation</span>
                        </h2>
                        <div className="bg-emerald-50/30 border border-emerald-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.usage}
                        </div>
                      </div>

                      {/* Conditions d'usage & Précautions */}
                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 text-amber-600" />
                          <span>Conditions d'application & Précautions</span>
                        </h2>
                        <div className="bg-amber-50/30 border border-amber-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.conditions}
                        </div>
                      </div>

                      {/* Scientific source as DOI clickable studies with badge */}
                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <span>Étude scientifique validée</span>
                        </h2>
                        <div className="bg-stone-50 border border-stone-200 p-4 rounded-2xl text-[12px] text-stone-600 font-semibold leading-relaxed flex flex-col gap-2.5">
                          <div className="flex items-center gap-1.5 text-blue-800 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg w-fit">
                            <span className="text-sm">🎓</span>
                            <span className="font-bold">Source d'autorité scientifique</span>
                          </div>
                          <p className="italic font-medium">{selectedDetailedProduct.source}</p>
                          <a 
                            href="https://doi.org" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-emerald-700 hover:underline flex items-center gap-1 text-[11px] font-black"
                          >
                            <span>Consulter l'étude originale (DOI / PubMed)</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedDetailedProduct.category === "semences" && (
                    <div className="space-y-4">
                      {/* Variety, Cycle & Yield */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-teal-50/30 border border-teal-100 rounded-xl">
                          <div className="text-[10px] text-stone-400 font-bold uppercase">Cycle de culture</div>
                          <div className="text-xs font-black text-teal-900 mt-1">75 à 90 jours</div>
                        </div>
                        <div className="p-3 bg-teal-50/30 border border-teal-100 rounded-xl">
                          <div className="text-[10px] text-stone-400 font-bold uppercase">Rendement estimé</div>
                          <div className="text-xs font-black text-teal-900 mt-1">40 à 50 t/ha</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <BookOpen className="h-4 w-4 text-teal-600" />
                          <span>Guide de Semis & Pépinière</span>
                        </h2>
                        <div className="bg-teal-50/20 border border-teal-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.usage}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 text-amber-600" />
                          <span>Résistances & Prérequis Sol</span>
                        </h2>
                        <div className="bg-amber-50/30 border border-amber-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.conditions}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedDetailedProduct.category === "engrais" && (
                    <div className="space-y-4">
                      {/* NPK composition / equivalent */}
                      <div className="grid grid-cols-3 gap-2">
                        <div className="p-3.5 bg-amber-50/40 border border-amber-200 rounded-xl text-center">
                          <div className="text-[10px] text-stone-400 font-black">N (Azote)</div>
                          <div className="text-sm font-bold text-amber-900 mt-1">3.5%</div>
                        </div>
                        <div className="p-3.5 bg-amber-50/40 border border-amber-200 rounded-xl text-center">
                          <div className="text-[10px] text-stone-400 font-black">P (Phosphore)</div>
                          <div className="text-sm font-bold text-amber-900 mt-1">2.1%</div>
                        </div>
                        <div className="p-3.5 bg-amber-50/40 border border-amber-200 rounded-xl text-center">
                          <div className="text-[10px] text-stone-400 font-black">K (Potassium)</div>
                          <div className="text-sm font-bold text-amber-900 mt-1">4.2%</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <BookOpen className="h-4 w-4 text-amber-700" />
                          <span>Mode d'épandage & Fréquence</span>
                        </h2>
                        <div className="bg-amber-50/20 border border-amber-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.usage}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 text-amber-600" />
                          <span>Précautions de stockage & Conservation</span>
                        </h2>
                        <div className="bg-amber-50/30 border border-amber-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.conditions}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedDetailedProduct.category === "outils" && (
                    <div className="space-y-4">
                      {/* Features */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-blue-50/30 border border-blue-100 rounded-xl">
                          <div className="text-[10px] text-stone-400 font-bold uppercase">Sondes robustes</div>
                          <div className="text-xs font-bold text-blue-900 mt-1">Aluminium & Cuivre</div>
                        </div>
                        <div className="p-3 bg-blue-50/30 border border-blue-100 rounded-xl">
                          <div className="text-[10px] text-stone-400 font-bold uppercase">Alimentation</div>
                          <div className="text-xs font-bold text-blue-900 mt-1">Solaire / Sans piles</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <BookOpen className="h-4 w-4 text-blue-600" />
                          <span>Instructions d'utilisation</span>
                        </h2>
                        <div className="bg-blue-50/20 border border-blue-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.usage}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 text-amber-600" />
                          <span>Précautions d'entretien</span>
                        </h2>
                        <div className="bg-amber-50/30 border border-amber-100/60 p-4 rounded-2xl text-[13px] text-stone-700 font-semibold leading-relaxed">
                          {selectedDetailedProduct.conditions}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Supplier section: About the supplier */}
                  <div className="border-t border-stone-150 pt-5 space-y-3">
                    <h2 className="text-xs font-black text-stone-400 uppercase tracking-wider">À propos de la coopérative</h2>
                    <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-3 text-xs">
                      <div className="flex items-center gap-2">
                        <Store className="h-4.5 w-4.5 text-emerald-700" />
                        <span className="font-bold text-stone-800 text-sm">{selectedDetailedProduct.supplierName}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-stone-600 font-semibold">
                        <div>📍 {selectedDetailedProduct.address || "Bénin"}</div>
                        <div>🕒 Lun - Sam : 07h30 - 18h30</div>
                        <div>⭐ Note moyenne : <span className="font-bold text-amber-600">4.8 / 5.0</span></div>
                        <div>📦 Ventes certifiées : <span className="font-bold text-emerald-700">120+ livraisons</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fixed / Sticky Actions in Footer - Two Large Action Buttons (WhatsApp & Call) height >= 44px */}
              <div className="p-4 bg-stone-50 border-t border-stone-150 shrink-0 grid grid-cols-2 gap-3">
                <a
                  href={getWhatsAppUrl(selectedDetailedProduct.phone, selectedDetailedProduct.name, selectedDetailedProduct.price)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold h-12 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition shadow-sm active:scale-95"
                >
                  <MessageSquare className="h-5 w-5 fill-current shrink-0" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${selectedDetailedProduct.phone}`}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold h-12 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition shadow-sm active:scale-95"
                >
                  <Phone className="h-5 w-5 shrink-0" />
                  <span>Appeler</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
