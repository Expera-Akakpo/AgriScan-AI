-- ==========================================
-- AGRISCAN IA - SUPABASE DATABASE MIGRATIONS & SEED
-- ==========================================

-- 1. Profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  phone TEXT,
  country TEXT,
  region TEXT,
  local_language TEXT CHECK (local_language IN ('fr', 'bm', 'en')) DEFAULT 'fr',
  crops TEXT[], -- e.g., ['maïs', 'tomate', 'pomme de terre']
  latitude FLOAT,
  longitude FLOAT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Diagnostics History
CREATE TABLE IF NOT EXISTS diagnostics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  image_url TEXT, -- URL in Supabase Storage or Base64
  detected_disease TEXT,
  confidence_score FLOAT,
  is_supported BOOLEAN DEFAULT FALSE, -- TRUE if M1-M10
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Natural Remedies
CREATE TABLE IF NOT EXISTS remedies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease_id TEXT UNIQUE CHECK (disease_id IN ('M1','M2','M3','M4','M5','M6','M7','M8','M9','M10')),
  disease_name TEXT,
  disease_name_fr TEXT,
  disease_name_bm TEXT,
  crop TEXT,
  crop_fr TEXT,
  remedy_name TEXT,
  remedy_name_fr TEXT,
  remedy_name_bm TEXT,
  ingredients JSONB,
  ingredients_fr JSONB,
  ingredients_bm JSONB,
  preparation_steps JSONB,
  preparation_steps_fr JSONB,
  preparation_steps_bm JSONB,
  application_steps JSONB,
  application_steps_fr JSONB,
  application_steps_bm JSONB,
  duration_days TEXT,
  duration_days_fr TEXT,
  duration_days_bm TEXT,
  precautions TEXT,
  precautions_fr TEXT,
  precautions_bm TEXT,
  scientific_source TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Geo-Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease TEXT,
  latitude FLOAT,
  longitude FLOAT,
  radius_km INT DEFAULT 40,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Suppliers (Marketplace)
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  address TEXT,
  phone TEXT,
  latitude FLOAT,
  longitude FLOAT,
  product_types TEXT[], -- ['natural remedies', 'organic inputs']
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

-- Profiles Policies
CREATE POLICY "Users can view their own profile." 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile." 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile." 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Diagnostics Policies
CREATE POLICY "Users can view their own diagnostics." 
  ON diagnostics FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own diagnostics." 
  ON diagnostics FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Remedies Policies (Publicly viewable)
CREATE POLICY "Anyone can view remedies." 
  ON remedies FOR SELECT 
  USING (true);

-- Alerts Policies (Anyone can view nearby alerts, anyone logged in can insert)
CREATE POLICY "Anyone can view active alerts." 
  ON alerts FOR SELECT 
  USING (true);

CREATE POLICY "Logged in users can create alerts." 
  ON alerts FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

-- Suppliers Policies (Publicly viewable)
CREATE POLICY "Anyone can view suppliers." 
  ON suppliers FOR SELECT 
  USING (true);


-- ==========================================
-- SEED DATA INJECTION
-- ==========================================

-- Seed Remedies
INSERT INTO remedies (
  disease_id, disease_name, disease_name_fr, disease_name_bm, crop, crop_fr, 
  remedy_name, remedy_name_fr, remedy_name_bm, 
  ingredients, ingredients_fr, ingredients_bm, 
  preparation_steps, preparation_steps_fr, preparation_steps_bm, 
  application_steps, application_steps_fr, application_steps_bm, 
  duration_days, duration_days_fr, duration_days_bm, 
  precautions, precautions_fr, precautions_bm, 
  scientific_source, source_url
) VALUES 
(
  'M1', 'Bacterial Spot (Tomato)', 'Gale Bactérienne (Tomate)', 'Tomato Bana kulu (Tomato bacterial spot)', 'Tomato', 'Tomate',
  'Aqueous Eucalyptus Leaf Extract', 'Extrait Aqueux de Feuilles d''Eucalyptus', 'Eucalyptus fura dji suma',
  '["15g dried Eucalyptus leaves", "1 liter of water"]',
  '["15g de feuilles d''Eucalyptus séchées", "1 litre d''eau courante"]',
  '["Eucalyptus bulu dja mabuya gramme 15", "Dji litiri kelen"]',
  '["Boil the leaves in water for 15 minutes.", "Let cool and strain the liquid using a clean cloth."]',
  '["Faites bouillir les feuilles d''eucalyptus dans l''eau pendant 15 minutes.", "Laissez refroidir complètement puis filtrez le liquide avec un tissu propre."]',
  '["Eucalyptus furaw biri dji la, a tèmè tula miniti 15.", "A to a ka suma, o kofe a fita ni fani saniya len ye."]',
  '["Spray the solution onto both sides of the infected leaves.", "Repeat every 7 days."]',
  '["Pulvérisez la solution sur les deux faces des feuilles infectées.", "Répétez l''application tous les 7 jours."]',
  '["O dji foni bana fura bulu can fla bɛɛ la.", "A kɛ tile wolonwula o tile wolonwula."]',
  '21 days', '21 jours', 'Tile mugan ni kelen',
  'Test on a small area or single branch before widespread application.',
  'Tester sur une petite zone ou une seule branche avant d''appliquer sur tout le champ.',
  'A koro a dɔoni kɛ yan tɛmɛsiri kelen san k''a diala senɛ-furu bɛɛ la.',
  'DOI: 10.1016/j.jip.2020.107381', 'https://doi.org/10.1016/j.jip.2020.107381'
),
(
  'M2', 'Early Blight (Tomato)', 'Alternariose (Tomate)', 'Tomato Bana fɔlɔ (Tomato early blight)', 'Tomato', 'Tomate',
  'Neem Leaf Extract (Neem)', 'Extrait de Feuilles de Margousier (Neem)', 'Neem fura dji kumu',
  '["100g fresh Neem leaves", "1 liter of water"]',
  '["100g de feuilles de Neem fraîches", "1 litre d''eau de puits ou de pluie"]',
  '["Neem bulu kènè gramme 100", "Dji litiri kelen"]',
  '["Crush the fresh Neem leaves into a fine paste.", "Macerate in water for 24 hours in a shaded place.", "Strain the green liquid carefully."]',
  '["Broyez finement les feuilles fraîches de Neem en une pâte.", "Laisser macérer dans l''eau pendant 24 heures à l''abri du soleil.", "Filtrez soigneusement pour obtenir un liquide vert limpide."]',
  '["Neem bulu kènè soso ka nugu.", "A bila dji la tile kelen (leredi 24) tile dula duman la.", "A sègri saniya la ka dji djoro kelen sɔrɔ."]',
  '["Spray onto the crop thoroughly, especially on the lower leaves.", "Repeat every 5 days."]',
  '["Pulvérisez abondamment sur tout le plant, en insistant sur le bas des tiges.", "Répétez tous les 5 jours d''intervalle."]',
  '["A foni fura bulu flan bɛɛ kan, sankan fura dugumaye.", "A kɛ tile loorula o tile loorula."]',
  '25 days', '25 jours', 'Tile mugan ni looru',
  'Best applied in late afternoon to avoid leaf scorching by the sun.',
  'Appliquer de préférence en fin d''après-midi pour éviter que le soleil ne brûle les feuilles humides.',
  'A kɛ wula fana fura bana sun ye katugu tile bɛ se ka fura bulu djan.',
  'DOI: 10.1016/j.cropro.2019.104906', 'https://doi.org/10.1016/j.cropro.2019.104906'
),
(
  'M3', 'Late Blight (Tomato)', 'Mildiou de la Tomate', 'Tomato blon-blon bana (Tomato late blight)', 'Tomato', 'Tomate',
  'Baking Soda & Vinegar Mix', 'Mélange de Bicarbonate et de Vinaigre', 'Soda sogo ni dji kumu fura',
  '["1kg baking soda", "1 liter of white vinegar", "10 liters of water"]',
  '["1kg de bicarbonate de soude", "1 litre de vinaigre blanc d''agrumes", "10 litres d''eau"]',
  '["Bicarbonate kilo kelen", "Vinaigre litiri kelen", "Dji litiri tan"]',
  '["Dilute the baking soda and white vinegar into the 10 liters of water.", "Stir gently until the bubbling ceases completely."]',
  '["Diluez le bicarbonate de soude et le vinaigre blanc dans les 10 litres d''eau.", "Mélangez doucement jusqu''à l''arrêt complet de la réaction effervescente."]',
  '["Bicarbonate ni vinaigre dumu dji litiri tan la.", "A dɔni kɛ nɛnɛ sani k''a la kɛni munu-munu tilen."]',
  '["Apply immediately after high-humidity events or rain showers.", "Repeat every 10 days."]',
  '["Appliquez immédiatement après de fortes pluies ou des périodes de haute humidité.", "Répétez l''application tous les 10 jours."]',
  '["A foni sandji gban la walima ni san dèmèn kɛnyɛ run nugu.", "A kɛ tile tan o tile tan."]',
  '20 days', '20 jours', 'Tile mugan',
  'Do not exceed recommended dose as vinegar is highly acidic.',
  'Ne pas dépasser les doses prescrites, car le vinaigre blanc peut agresser le feuillage.',
  'Kana vinaigre caia katugu dji kumu bɛ se ka kologwun fura.',
  'Agroreview Field Study 2022', 'https://doi.org/10.1016/j.cropro.2019.104906'
);

-- Seed Suppliers
INSERT INTO suppliers (name, address, phone, latitude, longitude, product_types) VALUES
(
  'Coopérative Bio-Samba (Ouagadougou)', 
  'Secteur 15, route de Fada, Ouagadougou, Burkina Faso', 
  '+226 25 30 11 22', 
  12.3714, 
  -1.5197, 
  '{"Remèdes naturels", "Engrais organiques", "Semences locales"}'
),
(
  'Agro-Ecologie Sahel (Bobo-Dioulasso)', 
  'Boulevard de l''Indépendance, Bobo-Dioulasso, Burkina Faso', 
  '+226 20 97 45 88', 
  11.1813, 
  -4.2959, 
  '{"Extraits de Neem", "Pépinière bio", "Intrants certifiés"}'
),
(
  'Maison du Neem et de la Prêle (Koudougou)', 
  'Quartier Burkina, près du marché, Koudougou, Burkina Faso', 
  '+226 25 44 02 81', 
  12.2531, 
  -2.3619, 
  '{"Feuilles de Neem en poudre", "Purins concentrés"}'
);
