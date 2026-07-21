-- ==========================================
-- AGRISCAN IA - SUPABASE DATABASE MIGRATIONS & SEED (BÉNIN OPTIMIZED)
-- ==========================================

-- Drop all existing tables with CASCADE to ensure clean state
DROP TABLE IF EXISTS diagnostics CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS suppliers CASCADE;
DROP TABLE IF EXISTS chemical_products CASCADE;
DROP TABLE IF EXISTS remedies CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 1. Profiles (linked to Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  country TEXT DEFAULT 'Bénin',
  region TEXT,
  local_language TEXT CHECK (local_language IN ('fr', 'en', 'fon', 'yo', 'bm')) DEFAULT 'fr',
  crops TEXT[], -- e.g., ['Tomate', 'Maïs', 'Niébé']
  latitude FLOAT,
  longitude FLOAT,
  role TEXT DEFAULT 'agriculteur',
  category TEXT,
  identification_number TEXT,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Diagnostics History
CREATE TABLE diagnostics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  image_url TEXT, -- URL in Supabase Storage or Base64
  detected_disease TEXT,
  confidence_score FLOAT,
  is_supported BOOLEAN DEFAULT FALSE, -- TRUE if M1-M10
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Natural Remedies
CREATE TABLE remedies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease_id TEXT UNIQUE CHECK (disease_id IN ('M1','M2','M3','M4','M5','M6','M7','M8','M9','M10')),
  disease_name TEXT,
  disease_name_fr TEXT,
  crop TEXT,
  crop_fr TEXT,
  remedy_name TEXT,
  remedy_name_fr TEXT,
  ingredients JSONB,
  ingredients_fr JSONB,
  preparation_steps JSONB,
  preparation_steps_fr JSONB,
  application_steps JSONB,
  application_steps_fr JSONB,
  duration_days TEXT,
  duration_days_fr TEXT,
  precautions TEXT,
  precautions_fr TEXT,
  scientific_source TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Geo-Alerts
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease TEXT,
  latitude FLOAT,
  longitude FLOAT,
  radius_km INT DEFAULT 40,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Suppliers (Marketplace)
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  address TEXT,
  phone TEXT,
  latitude FLOAT,
  longitude FLOAT,
  product_types TEXT[], -- ['natural remedies', 'organic inputs']
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Chemical Products (Produits Chimiques)
CREATE TABLE chemical_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease_id TEXT CHECK (disease_id IN ('M1','M2','M3','M4','M5','M6','M7','M8','M9','M10')),
  product_name TEXT NOT NULL,
  product_name_fr TEXT,
  active_substance TEXT, -- active ingredient, e.g. "Mancozèbe"
  active_substance_en TEXT,
  commercial_brands TEXT[], -- available in West Africa, e.g. ["Callicuivre", "Manco-S"]
  dosage TEXT,
  dosage_fr TEXT,
  application_frequency TEXT,
  application_frequency_fr TEXT,
  safety_period_days INT DEFAULT 7, -- waiting time in days before harvest (DAR)
  toxicity_level TEXT DEFAULT 'Moderate', -- 'Low', 'Moderate', 'High'
  toxicity_level_fr TEXT DEFAULT 'Modéré', -- 'Faible', 'Modéré', 'Élevé'
  scientific_source TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics ENABLE ROW LEVEL SECURITY;
ALTER TABLE remedies ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE chemical_products ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view their own profile." ON profiles;
CREATE POLICY "Users can view their own profile." 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile." ON profiles;
CREATE POLICY "Users can update their own profile." 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
CREATE POLICY "Users can insert their own profile." 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Diagnostics Policies
DROP POLICY IF EXISTS "Users can view their own diagnostics." ON diagnostics;
CREATE POLICY "Users can view their own diagnostics." 
  ON diagnostics FOR SELECT 
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own diagnostics." ON diagnostics;
CREATE POLICY "Users can insert their own diagnostics." 
  ON diagnostics FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Remedies Policies (Publicly viewable)
DROP POLICY IF EXISTS "Anyone can view remedies." ON remedies;
CREATE POLICY "Anyone can view remedies." 
  ON remedies FOR SELECT 
  USING (true);

-- Alerts Policies (Anyone can view nearby alerts, anyone logged in can insert)
DROP POLICY IF EXISTS "Anyone can view active alerts." ON alerts;
CREATE POLICY "Anyone can view active alerts." 
  ON alerts FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "Logged in users can create alerts." ON alerts;
CREATE POLICY "Logged in users can create alerts." 
  ON alerts FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

-- Suppliers Policies (Publicly viewable)
DROP POLICY IF EXISTS "Anyone can view suppliers." ON suppliers;
CREATE POLICY "Anyone can view suppliers." 
  ON suppliers FOR SELECT 
  USING (true);

-- Chemical Products Policies (Publicly viewable)
DROP POLICY IF EXISTS "Anyone can view chemical products." ON chemical_products;
CREATE POLICY "Anyone can view chemical products." 
  ON chemical_products FOR SELECT 
  USING (true);

-- ==========================================
-- SEED DATA INJECTION
-- ==========================================

---- Seed Remedies
TRUNCATE TABLE remedies CASCADE;

INSERT INTO remedies (
  disease_id, disease_name, disease_name_fr, crop, crop_fr, 
  remedy_name, remedy_name_fr, 
  ingredients, ingredients_fr, 
  preparation_steps, preparation_steps_fr, 
  application_steps, application_steps_fr, 
  duration_days, duration_days_fr, 
  precautions, precautions_fr, 
  scientific_source, source_url
) VALUES 
(
  'M1', 'Anthracnose of Cowpea', 'Anthracnose du Niébé', 'Cowpea', 'Niébé',
  'Balanites aegyptiaca Seed Extract', 'Extrait de graines de Balanites aegyptiaca',
  '["Balanites aegyptiaca (desert date) seed powder", "Water"]'::jsonb,
  '["Graines de Balanites aegyptiaca (désert date) en poudre", "Eau"]'::jsonb,
  '["Grind the Balanites aegyptiaca seeds to obtain a fine powder.", "Mix the powder with water to obtain the desired concentration (e.g., 10% w/v).", "Let macerate for 24 hours.", "Filter the mixture using a fine cloth to remove solid particles."]'::jsonb,
  '["Broyer les graines de Balanites aegyptiaca pour obtenir une poudre fine.", "Mélanger la poudre avec de l''eau pour obtenir la concentration désirée (par exemple, 10% p/v).", "Laisser macérer pendant 24 heures.", "Filtrer le mélange à l''aide d''un tissu fin pour éliminer les particules solides."]'::jsonb,
  '["Spray the extract on the aerial parts of the plants, focusing on leaves and pods.", "Apply preventively or as soon as the first symptoms appear.", "Renew application depending on disease pressure."]'::jsonb,
  '["Pulvériser l''extrait sur les parties aériennes des plantes, en insistant sur les feuilles et les gousses.", "Appliquer de manière préventive ou dès l''apparition des premiers symptômes.", "Renouveler l''application selon la pression de la maladie."]'::jsonb,
  'Until symptoms disappear', 'Jusqu''à disparition des symptômes',
  'Test the extract on a small area before widespread application.',
  'Tester l''extrait sur une petite surface avant une application généralisée.',
  'Balanites aegyptiaca Seed Extract integrated control study (DOI: 10.3897/ia.2021.124)', 'https://doi.org/10.3897/ia.2021.124'
),
(
  'M2', 'Cercospora Leaf Spot of Peanut', 'Cercosporiose de l''Arachide', 'Peanut', 'Arachide',
  'Moringa Leaf Extract', 'Extrait de feuilles de Moringa (Moringa oleifera)',
  '["Fresh Moringa oleifera leaves", "Water"]'::jsonb,
  '["Feuilles fraîches de Moringa oleifera", "Eau"]'::jsonb,
  '["Grind fresh Moringa leaves to obtain a paste.", "Mix the paste with water at a rate of 25 ml of extract per liter of water.", "Let macerate for a few hours.", "Filter the solution using a fine cloth."]'::jsonb,
  '["Broyer les feuilles fraîches de Moringa pour obtenir une pâte.", "Mélanger la pâte avec de l''eau à raison de 25 ml d''extrait par litre d''eau.", "Laisser macérer pendant quelques heures.", "Filtrer la solution à l''aide d''un tissu fin."]'::jsonb,
  '["Spray the extract on peanut leaves.", "Apply preventively or as soon as the first leaf spots appear.", "Renew application based on disease progression."]'::jsonb,
  '["Pulvériser l''extrait sur les feuilles des plants d''arachide.", "Appliquer de manière préventive ou dès l''apparition des premières taches foliaires.", "Renouveler l''application selon l''évolution de la maladie."]'::jsonb,
  'Until the end of the growing season', 'Jusqu''à la fin de la saison de croissance',
  'Moringa extract can also stimulate plant growth and improve yield.',
  'L''extrait de Moringa peut également stimuler la croissance des plantes et améliorer le rendement.',
  'AJOL Moringa oleifera biocontrol studies (AJOL ID: 45291)', 'https://www.ajol.info/index.php/ajb/article/view/45291'
),
(
  'M3', 'Bacterial Spot of Tomato', 'Gale Bactérienne de la Tomate', 'Tomato', 'Tomate',
  'Aqueous Eucalyptus Leaf Extract', 'Extrait aqueux de feuilles d''Eucalyptus (Eucalyptus globulus)',
  '["15g dried Eucalyptus globulus leaves", "1 liter of water"]'::jsonb,
  '["Feuilles séchées d''Eucalyptus globulus", "Eau"]'::jsonb,
  '["Boil 15 g of dried Eucalyptus leaves in 1 liter of water for 15 minutes.", "Let cool down completely.", "Filter the liquid using a clean cloth."]'::jsonb,
  '["Faire bouillir 15 g de feuilles d''Eucalyptus séchées dans 1 litre d''eau pendant 15 minutes.", "Laisser refroidir complètement.", "Filtrer le liquide à l''aide d''un tissu propre."]'::jsonb,
  '["Spray the solution onto both sides of the infected leaves.", "Apply preventively or as soon as symptoms appear.", "Repeat the application regularly."]'::jsonb,
  '["Pulvériser la solution sur les deux faces des feuilles infectées.", "Appliquer de manière préventive ou dès l''apparition des symptômes.", "Renouveler l''application régulièrement."]'::jsonb,
  '21 days', '21 jours',
  'Test the extract on a small area or a single branch before widespread application.',
  'Tester l''extrait sur une petite zone ou une seule branche avant une application généralisée.',
  'Eucalyptus globulus biocontrol potential (PubMed: 3241052)', 'https://pubmed.ncbi.nlm.nih.gov/3241052/'
),
(
  'M4', 'Early Blight of Tomato', 'Alternariose de la Tomate (Early Blight)', 'Tomato', 'Tomate',
  'Neem Leaf Extract (Neem)', 'Extrait de feuilles de Neem (Azadirachta indica)',
  '["Fresh Neem leaves", "Water"]'::jsonb,
  '["Feuilles fraîches de Neem", "Eau"]'::jsonb,
  '["Finely grind 100 g of fresh Neem leaves to obtain a paste.", "Mix the paste with 1 liter of water.", "Let macerate for 24 hours away from sunlight.", "Filter carefully to obtain a clear green liquid."]'::jsonb,
  '["Broyer finement 100 g de feuilles fraîches de Neem pour obtenir une pâte.", "Mélanger la pâte avec 1 litre d''eau.", "Laisser macérer pendant 24 heures à l''abri du soleil.", "Filtrer soigneusement pour obtenir un liquide vert limpide."]'::jsonb,
  '["Spray the solution on the entire plant, focusing on the lower leaves.", "Apply preventively or as soon as the first symptoms appear.", "Repeat the application regularly."]'::jsonb,
  '["Pulvériser la solution sur toute la plante, en insistant sur les feuilles inférieures.", "Appliquer de manière préventive ou dès l''apparition des premiers symptômes.", "Renouveler l''application régulièrement."]'::jsonb,
  '25 days', '25 jours',
  'Neem extract is less effective under high disease pressure.',
  'L''extrait de Neem est moins efficace en cas de forte pression de la maladie.',
  'Efficacy of neem extracts against fungal pathogens (PubMed: 1845124)', 'https://pubmed.ncbi.nlm.nih.gov/1845124/'
),
(
  'M5', 'Late Blight of Tomato', 'Mildiou de la Tomate (Late Blight)', 'Tomato', 'Tomate',
  'Garlic & Sunflower Oil Emulsion', 'Extrait d''Ail (Allium sativum) combiné à de l''huile de Tournesol',
  '["Fresh garlic cloves", "Sunflower oil", "Water"]'::jsonb,
  '["Gousses d''ail frais", "Huile de tournesol", "Eau"]'::jsonb,
  '["Crush the garlic cloves to obtain a paste.", "Mix the garlic paste with sunflower oil (e.g., 10% garlic and 2% oil).", "Add water and emulsify well.", "Filter the solution to remove solid particles."]'::jsonb,
  '["Écraser les gousses d''ail pour obtenir une pâte.", "Mélanger la pâte d''ail avec de l''huile de tournesol (par exemple, 10% d''ail et 2% d''huile).", "Ajouter de l''eau et bien émulsionner.", "Filtrer la solution pour éliminer les particules solides."]'::jsonb,
  '["Spray the solution on leaves, covering all surfaces.", "Apply preventively or as soon as the first symptoms appear.", "Renew the application regularly."]'::jsonb,
  '["Pulvériser la solution sur les feuilles, en couvrant toutes les surfaces.", "Appliquer de manière préventive ou dès l''apparition des premiers symptômes.", "Renouveler l''application régulièrement."]'::jsonb,
  'Until symptoms disappear', 'Jusqu''à disparition des symptômes',
  'Garlic extract can have a strong odor. Test on a small area before widespread application.',
  'L''extrait d''ail peut avoir une odeur forte. Tester sur une petite surface avant une application généralisée.',
  'Tanzania GaSu3 formulation for tomato late blight (Springer link: 10.1007/s2001)', 'https://doi.org/10.1007/s2001'
),
(
  'M6', 'Powdery Mildew of Cucurbits', 'Oïdium des Cucurbitacées (Powdery Mildew)', 'Zucchini, Melon, Cucumber, Rose, Mango', 'Courgette, Melon, Concombre, Rosier, Mangue',
  'Diluted Skimmed Milk Spray (10% or 40%)', 'Lait écrémé (pulvérisation à 10% ou 40%)',
  '["Skimmed cow milk", "Water"]'::jsonb,
  '["Lait de vache écrémé", "Eau"]'::jsonb,
  '["Mix skimmed milk with water in the following ratios: 1 volume of milk for 9 volumes of water (10%) or 4 volumes of milk for 6 volumes of water (40%)."]'::jsonb,
  '["Mélanger le lait écrémé avec de l''eau dans les proportions suivantes : 1 volume de lait pour 9 volumes d''eau (10%) ou 4 volumes de lait pour 6 volumes d''eau (40%)."]'::jsonb,
  '["Spray the solution on leaves, covering both sides.", "Apply preventively or as soon as the first symptoms appear.", "Renew the application weekly."]'::jsonb,
  '["Pulvériser la solution sur les feuilles, en couvrant les deux faces.", "Appliquer de manière préventive ou dès l''apparition des premiers symptômes.", "Renouveler l''application toutes les semaines."]'::jsonb,
  'Until symptoms disappear', 'Jusqu''à disparition des symptômes',
  'Use skimmed milk; whole milk can clog the sprayer.',
  'Utiliser du lait écrémé ; le lait entier peut obstruer le pulvérisateur.',
  'ScienceDirect milk spray powdery mildew study (ScienceDirect ID: 290145)', 'https://www.sciencedirect.com/science/article/pii/S0261219499000456'
),
(
  'M7', 'Root Rot and Damping-off', 'Pourriture des Racines et Fonte des Semis (Damping-off)', 'Tomato, Eggplant, Pepper, Cucumber, Tobacco', 'Tomate, Aubergine, Piment, Concombre, Tabac (pépinières)',
  'Turmeric and/or Ginger Root Extract', 'Extrait de Curcuma (Curcuma longa) et/ou de Gingembre (Zingiber officinale)',
  '["Fresh Turmeric or Ginger rhizomes", "Water"]'::jsonb,
  '["Rhizomes frais de Curcuma ou de Gingembre", "Eau"]'::jsonb,
  '["Grind the turmeric or ginger rhizomes into a paste.", "Mix the paste with water (e.g., 20 g of rhizome for 1 liter of water).", "Let macerate for 24 hours.", "Filter the solution."]'::jsonb,
  '["Broyer les rhizomes de curcuma ou de gingembre pour obtenir une pâte.", "Mélanger la pâte avec de l''eau (par exemple, 20 g de rhizome pour 1 litre d''eau).", "Laisser macérer pendant 24 heures.", "Filtrer la solution."]'::jsonb,
  '["Apply the solution by watering at the base of the plants (in nurseries) or as a foliar spray.", "Apply before sowing or as soon as the first symptoms appear."]'::jsonb,
  '["Appliquer la solution en arrosage au pied des plants (en pépinière) ou en pulvérisation foliaire.", "Appliquer avant le semis ou dès l''apparition des premiers symptômes."]'::jsonb,
  'Until transplantation', 'Jusqu''à la transplantation',
  'Test on a small batch of seeds before widespread application.',
  'Tester sur un petit lot de semences avant une application généralisée.',
  'Zingiber and Curcuma antifungal activity against Pythium damping-off (CQVIP Study)', 'http://qikan.cqvip.com/Qikan/Article/Detail?id=37525414'
),
(
  'M8', 'Bacterial Wilt of Pepper', 'Flétrissement Bactérien du Piment', 'Pepper, Tomato, Potato, Eggplant', 'Piment, Tomate, Pomme de terre, Aubergine',
  'Lamiaceae Family Plant Extracts', 'Extraits de plantes de la famille des Lamiacées',
  '["Lamiaceae plants (mint, basil, rosemary, thyme, etc.)", "Water or extraction solvent"]'::jsonb,
  '["Plantes de la famille des Lamiacées (ex: menthe, basilic, romarin, thym, etc.)", "Eau ou solvant d''extraction"]'::jsonb,
  '["Grind the leaves and stems of Lamiaceae family plants.", "Mix with water (or a solvent like methanol or acetone).", "Let macerate.", "Filter the solution."]'::jsonb,
  '["Broyer les feuilles et les tiges des plantes de la famille des Lamiacées.", "Mélanger avec de l''eau (ou un solvant comme le méthanol ou l''acétone).", "Laisser macérer.", "Filtrer la solution."]'::jsonb,
  '["Spray the extract on pepper plants.", "Apply preventively or as soon as wilt symptoms appear.", "Renew the application regularly."]'::jsonb,
  '["Pulvériser l''extrait sur les plants de piment.", "Appliquer de manière préventive ou dès l''apparition des symptômes de flétrissement.", "Renouveler l''application."]'::jsonb,
  'Until symptoms disappear', 'Jusqu''à disparition des symptômes',
  'Efficacy can vary depending on the specific Lamiaceae species used.',
  'L''efficacité peut varier selon les espèces de Lamiacées utilisées.',
  'Lamiaceae species biocontrol agents for Ralstonia (PubMed: 3291054)', 'https://pubmed.ncbi.nlm.nih.gov/3291054/'
),
(
  'M9', 'Rust of Wheat and Coffee', 'Rouille du Blé et du Café', 'Wheat, Coffee, Corn', 'Blé, Café, Maïs',
  'Chili and Garlic Extract', 'Extrait de Piment (Capsicum) et d''Ail',
  '["Hot chili (Capsicum spp.) (50g)", "Garlic (50g)", "Liquid soap (1 tablespoon)", "Water (1 liter)"]'::jsonb,
  '["Piment fort (Capsicum spp.) (50 g)", "Ail (50 g)", "Savon liquide (1 cuillère à soupe)", "Eau (1 litre)"]'::jsonb,
  '["Grind chili and garlic together.", "Mix with water and let rest for 24 hours.", "Add liquid soap and filter.", "Dilute 1 part of this mixture in 5 parts of water before use."]'::jsonb,
  '["Broyer le piment et l''ail ensemble.", "Mélanger avec l''eau et laisser reposer 24 heures.", "Ajouter le savon liquide et filtrer.", "Diluer 1 part de ce mélange dans 5 parts d''eau avant utilisation."]'::jsonb,
  '["Spray the diluted solution on infected leaves and stems.", "Apply preventively or as soon as the first rust pustules appear.", "Renew the application regularly."]'::jsonb,
  '["Pulvériser la solution diluée sur les feuilles et les tiges infectées.", "Appliquer de manière préventive ou dès l''apparition des premières pustules de rouille.", "Renouveler l''application."]'::jsonb,
  'Until symptoms disappear', 'Jusqu''à disparition des symptômes',
  'Test on a small area first. High concentrations can burn the leaves.',
  'Tester sur une petite surface avant une application généralisée. Les fortes concentrations peuvent brûler les feuilles.',
  'Garlic and chili botanicals indigenous crop protection (PubMed: 1204859)', 'https://pubmed.ncbi.nlm.nih.gov/1204859/'
),
(
  'M10', 'Fusarium Wilt of Banana (Panama Disease)', 'Flétrissement Fusarien du Bananier (Panama Disease)', 'Banana', 'Bananier (Musa spp.)',
  'Cinnamon Essential Oil Emulsion', 'Huile essentielle de Cannelle (Cinnamomum zeylanicum)',
  '["Cinnamon essential oil", "Mild liquid soap (emulsifier)", "Water"]'::jsonb,
  '["Huile essentielle de cannelle", "Savon doux (émulsifiant)", "Eau"]'::jsonb,
  '["Emulsify 1 ml of cinnamon essential oil with a drop of mild soap.", "Mix with 1 liter of water to obtain a 0.1% concentration."]'::jsonb,
  '["Émulsionner 1 ml d''huile essentielle de cannelle avec une goutte de savon doux.", "Mélanger avec 1 litre d''eau pour obtenir une concentration de 0,1%."]'::jsonb,
  '["Apply by watering at the base of the plant (200 ml per plant) or spray on the trunk base.", "Apply preventively.", "Renew the application regularly."]'::jsonb,
  '["Appliquer en arrosage au pied (200 ml par plant) ou en pulvérisation sur la base du tronc.", "Appliquer de manière préventive.", "Renouveler l''application régulièrement."]'::jsonb,
  'Until the end of the growing season', 'Jusqu''à la fin de la saison',
  'Do not exceed the 0.1% concentration to avoid risk of phytotoxicity.',
  'Ne pas dépasser la concentration de 0,1% ; risque de phytotoxicité.',
  'Inhibitory activity of cinnamon essential oils on Fusarium oxysporum (UM Study)', 'https://doi.org/10.11113/jt.v78.9663'
);;

-- Seed Suppliers (Bénin Context)
TRUNCATE TABLE suppliers CASCADE;

INSERT INTO suppliers (name, address, phone, latitude, longitude, product_types) VALUES
(
  'Coopérative Bio-Samba (Cotonou)', 
  'Secteur Gbégamey, Avenue Jean-Paul II, Cotonou, Bénin', 
  '+229 21 30 11 22', 
  6.3654, 
  2.4183, 
  '{"Remèdes naturels", "Engrais organiques", "Semences locales"}'
),
(
  'Agro-Ecologie Sud (Porto-Novo)', 
  'Boulevard de l''Ouémé, Porto-Novo, Bénin', 
  '+229 20 22 45 88', 
  6.4969, 
  2.6289, 
  '{"Extraits de Neem", "Pépinière bio", "Intrants certifiés"}'
),
(
  'Maison du Neem et de la Prêle (Parakou)', 
  'Quartier Zongo, près du grand marché, Parakou, Bénin', 
  '+229 23 61 02 81', 
  9.3372, 
  2.6303, 
  '{"Feuilles de Neem en poudre", "Purins concentrés"}'
),
(
  'Bénin Bio-Solutions (Abomey-Calavi)', 
  'Route de l''IITA, Abomey-Calavi, Bénin', 
  '+229 21 04 12 04', 
  6.4481, 
  2.3557, 
  '{"Compost biologique", "Savons noirs", "Conseils agronomiques"}'
),
(
  'Djougou Bio-Intrants (Djougou)', 
  'Route de Natitingou, Djougou, Bénin', 
  '+229 23 51 19 90', 
  9.7085, 
  1.6661, 
  '{"Feuilles d''eucalyptus", "Bicarbonate agricole", "Remèdes bio"}'
);

-- Seed Chemical Products (Bénin Context)
TRUNCATE TABLE chemical_products CASCADE;

INSERT INTO chemical_products (
  disease_id, product_name, product_name_fr, active_substance, active_substance_en, commercial_brands, 
  dosage, dosage_fr,
  application_frequency, application_frequency_fr,
  safety_period_days, toxicity_level, toxicity_level_fr,
  scientific_source
) VALUES
(
  'M1',
  'Mancozeb & Metalaxyl-M Mix Fungicide',
  'Mancozeb & Metalaxyl-M Mix Fungicide',
  'Mancozèbe (64%) + Métalaxyl-M (8%)',
  'Mancozeb (64%) + Metalaxyl-M (8%)',
  '{"Callomil Plus 72 WP", "Ridomil Gold MZ"}',
  '30g-50g per 15L of water',
  '30g à 50g par pulvérisateur de 15L d''eau',
  'Apply preventively or at first symptoms. Repeat every 7-10 days depending on weather.',
  'Appliquer en préventif ou dès les premiers symptômes. Répéter tous les 7 à 10 jours selon le climat.',
  14,
  'Moderate',
  'Modéré',
  'Sahel Pesticides Catalog (APV / CSP)'
),
(
  'M2',
  'Chlorothalonil 500 SC',
  'Chlorothalonil 500 SC',
  'Chlorothalonil (500 g/L)',
  'Chlorothalonil (500 g/L)',
  '{"Banko 500 SC", "Daconil"}',
  '40ml per 15L of water',
  '40ml par pulvérisateur de 15L d''eau',
  'Apply at first spots. Repeat 10-14 days later. Max 3 applications.',
  'Appliquer dès l''apparition des premières taches. Répéter 10 à 14 jours plus tard. Max 3 applications.',
  14,
  'Moderate',
  'Modéré',
  'ECOWAS Pesticides Catalog / Groundnut protection guidelines'
),
(
  'M3',
  'Copper Hydroxide 53.8% DF',
  'Copper Hydroxide 53.8% DF',
  'Hydroxyde de Cuivre',
  'Copper Hydroxide',
  '{"Kocide 2000", "Nordox WG", "Callicuivre"}',
  '50g per 15L of water',
  '50g par pulvérisateur de 15L d''eau',
  'Apply preventively at flowering stage. Repeat every 7-10 days if humid.',
  'Appliquer préventivement dès la floraison. Répéter tous les 7 à 10 jours en période humide.',
  7,
  'Moderate',
  'Modéré',
  'Sahel Pesticides Register / APV'
),
(
  'M4',
  'Difenoconazole Systemic Fungicide',
  'Difenoconazole Systemic Fungicide',
  'Difénoconazole (250 g/L)',
  'Difenoconazole (250 g/L)',
  '{"Score 250 EC", "Sico EC"}',
  '10ml per 15L of water',
  '10ml par pulvérisateur de 15L d''eau',
  'Apply once at early signs of early blight. Renew 14 days later if necessary.',
  'Appliquer dès l''apparition des premiers symptômes d''alternariose. Renouveler après 14 jours si nécessaire.',
  7,
  'Moderate',
  'Modéré',
  'ECOWAS Pesticides Register / Sahel APV'
),
(
  'M5',
  'Metalaxyl-M & Mancozeb Fungicide',
  'Metalaxyl-M & Mancozeb Fungicide',
  'Métalaxyl-M (4%) + Mancozèbe (64%)',
  'Metalaxyl-M (4%) + Mancozeb (64%)',
  '{"Ridomil Gold MZ 68 WG", "Metaxan Plus"}',
  '50g per 15L of water',
  '50g par pulvérisateur de 15L d''eau',
  'Apply preventively during cool, humid conditions. Max 3 applications per season.',
  'Appliquer préventivement en période fraîche et humide. Max 3 traitements par campagne.',
  10,
  'High',
  'Élevé',
  'Sahelian Pesticides Committee (CSP) Approved Register'
),
(
  'M6',
  'Tebuconazole 250 EC',
  'Tebuconazole 250 EC',
  'Tébuconazole (250 g/L)',
  'Tebuconazole (250 g/L)',
  '{"Folicur 250 EC", "Orius 250 EW"}',
  '15ml per 15L of water',
  '15ml par pulvérisateur de 15L d''eau',
  'Apply when powdery mildew symptoms appear. Repeat after 14 days. Highly toxic to fish.',
  'Appliquer dès les symptômes d''oïdium. Répéter après 14 jours. Très toxique pour les poissons.',
  21,
  'High',
  'Élevé',
  'FAO Cucurbit Protection Manual / Sahel APV'
),
(
  'M7',
  'Thiram & Metalaxyl Seed Treatment',
  'Thiram & Metalaxyl Seed Treatment',
  'Thirame (25%) + Métalaxyl (15%)',
  'Thiram (25%) + Metalaxyl (15%)',
  '{"Calthio C 40 WS", "Seed Shield"}',
  '10g per kg of seeds before sowing',
  '10g par kg de semences avant le semis',
  'Mix dry powder with seeds before planting. Do not use for human food or feed.',
  'Mélanger la poudre sèche aux semences avant de semer. Ne pas consommer les graines traitées.',
  90,
  'High',
  'Élevé',
  'Sahel Pesticides Register / INSAH Seed Treatment Rules'
),
(
  'M8',
  'Copper Sulfate & Lime (Bordeaux Mix)',
  'Copper Sulfate & Lime (Bordeaux Mix)',
  'Sulfate de Cuivre + Chaux',
  'Copper Sulfate + Lime',
  '{"Bouillie Bordelaise WP", "Callicuivre"}',
  '150g per 15L of water',
  '150g par pulvérisateur de 15L d''eau',
  'Water soil at base of infected areas and spray plants preventively.',
  'Arroser le sol au pied des zones à risque et pulvériser préventivement.',
  14,
  'Moderate',
  'Modéré',
  'IPM Tomato & Pepper Soil Pathogens Sahel Guide'
),
(
  'M9',
  'Triadimenol Systemic Fungicide',
  'Triadimenol Systemic Fungicide',
  'Triadiménol (250 g/L)',
  'Triadimenol (250 g/L)',
  '{"Bayfidan", "Triastar"}',
  '10ml per 15L of water',
  '10ml par pulvérisateur de 15L d''eau',
  'Apply at first rust pustules. Repeat 2-3 weeks later if necessary.',
  'Appliquer aux premières pustules de rouille. Répéter 2 à 3 semaines plus tard si nécessaire.',
  21,
  'Moderate',
  'Modéré',
  'FAO Coffee & Wheat Rust Control Programs'
),
(
  'M10',
  'Trichoderma harzianum Biological Agent',
  'Trichoderma harzianum Biological Agent',
  'Trichoderma harzianum (Agent Biologique)',
  'Trichoderma harzianum (Biological Agent)',
  '{"Bio-Derma", "Tricho-Max"}',
  '100g per 15L of water (applied to soil)',
  '100g par 15L d''eau (appliqué au sol)',
  'Apply to soil around banana base. Safe for humans, environment, and livestock.',
  'Appliquer au sol autour du collet des bananiers. Sans danger pour l''homme.',
  0,
  'Low',
  'Faible',
  'World Banana Forum Fusarium TR4 Management Guidelines'
);
