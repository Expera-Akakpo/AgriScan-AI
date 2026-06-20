import { useState } from "react";
import { ShoppingBag, Phone, MapPin, Search, Compass, ExternalLink } from "lucide-react";
import { Supplier } from "../types";

interface SuppliersListProps {
  suppliers: Supplier[];
  userLatitude: number | null;
  userLongitude: number | null;
}

export default function SuppliersList({ suppliers, userLatitude, userLongitude }: SuppliersListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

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

  const filteredSuppliers = formattedSuppliers.filter((sup) => {
    const matchesSearch =
      sup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sup.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterType === "all" ||
      sup.product_types.some((pt) => pt.toLowerCase().includes(filterType.toLowerCase()));

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-white border border-earth/10 rounded-[32px] p-6 shadow-xs flex flex-col gap-5">
      <div>
        <h3 className="font-bold text-soil text-lg flex items-center gap-2 font-display">
          <ShoppingBag className="h-5 w-5 text-primary" />
          <span>Intrants Organiques & Partenaires</span>
        </h3>
        <p className="text-xs text-stone-500 font-semibold">Répertoire des coopératives certifiées distribuant des remèdes naturels</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Rechercher par coopérative ou adresse..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-3 py-3 border border-stone-200 rounded-xl bg-stone-50 text-stone-700 font-medium focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="text-xs bg-cream/60 border border-earth/20 rounded-xl px-4 py-3 text-stone-700 font-bold cursor-pointer focus:outline-none"
        >
          <option value="all">Tous produits</option>
          <option value="remèdes">Remèdes naturels</option>
          <option value="engrais">Engrais organiques</option>
          <option value="semences">Semences locales</option>
          <option value="Neem">Extraits de Neem</option>
        </select>
      </div>

      <div className="flex flex-col gap-3.5 max-h-[300px] overflow-y-auto pr-1">
        {filteredSuppliers.length === 0 ? (
          <div className="py-12 text-center text-xs font-semibold text-stone-500">
            Aucun fournisseur correspondant à vos critères de tri.
          </div>
        ) : (
          filteredSuppliers.map((sup, idx) => (
            <div
              key={sup.id || idx}
              className="p-4 border border-stone-100 rounded-2xl bg-stone-50 hover:bg-white transition-all hover:border-earth/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-[#FFF8E1] border border-earth/10 rounded-xl text-primary shrink-0 mt-0.5 shadow-xs">
                  <ShoppingBag className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-soil">{sup.name}</h4>
                  <p className="text-[10.5px] text-stone-500 flex items-center gap-1 mt-1 font-semibold">
                    <MapPin className="h-3 w-3 shrink-0 text-[#1B5E20]" />
                    <span>{sup.address}</span>
                  </p>
                  
                  {/* Category badges */}
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {sup.product_types.map((type, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[9px] font-bold bg-[#1B5E20]/5 text-[#1B5E20] border border-[#1B5E20]/15 px-2 py-0.5 rounded-lg"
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

      <div className="text-[10px] text-stone-500 bg-amber-50 rounded-xl p-3 border border-amber-200 flex items-start gap-1.5">
        <Compass className="h-4 w-4 shrink-0 mt-0.5 text-mango" />
        <div>
          <strong>Rejoindre le Réseau :</strong> Vous opérez une coopérative bio ou distribuez des remedies dans la zone du Sahel ? Contactez-nous pour vous référencer gratuitement auprès de 20 000 maraîchers.
        </div>
      </div>
    </div>
  );
}
