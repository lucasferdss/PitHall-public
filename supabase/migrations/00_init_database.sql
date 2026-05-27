-- =====================================================
-- PitHall Database - Migração Inicial Completa
-- =====================================================
-- Esta migração cria toda a estrutura do banco de dados
-- de forma idempotente (pode ser executada múltiplas vezes)
-- =====================================================


-- =====================================================
-- 1. ENUMS (Tipos Enumerados)
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='series_type') THEN
    CREATE TYPE public.series_type AS ENUM ('F1', 'F2');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='championship_status') THEN
    CREATE TYPE public.championship_status AS ENUM ('active', 'finished');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='race_status') THEN
    CREATE TYPE public.race_status AS ENUM ('scheduled', 'finished');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='session_type') THEN
    CREATE TYPE public.session_type AS ENUM ('quali', 'sprint', 'race');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='member_role') THEN
    CREATE TYPE public.member_role AS ENUM ('owner', 'editor', 'spectator');
  END IF;
END $$;

-- =====================================================
-- 2. FUNÇÕES UTILITÁRIAS
-- =====================================================

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Função para gerar código de convite aleatório
CREATE OR REPLACE FUNCTION public.generate_join_code()
RETURNS text
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- =====================================================
-- 3. TABELAS
-- =====================================================

-- Tabela de perfis de usuário
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Tabela de temporadas reais (F1/F2 2022-2025)
CREATE TABLE IF NOT EXISTS public.real_seasons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  series public.series_type NOT NULL,
  year integer NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(series, year)
);

-- Tabela de equipes reais (temporadas oficiais)
CREATE TABLE IF NOT EXISTS public.real_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  real_season_id uuid NOT NULL REFERENCES public.real_seasons(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text,
  logo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Tabela de campeonatos
CREATE TABLE IF NOT EXISTS public.championships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  series public.series_type NOT NULL DEFAULT 'F1',
  season_year integer,
  status public.championship_status NOT NULL DEFAULT 'active',
  start_date date,
  end_date date,
  join_code text UNIQUE,
  real_season_id uuid REFERENCES public.real_seasons(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Tabela de membros dos campeonatos
CREATE TABLE IF NOT EXISTS public.championship_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  championship_id uuid NOT NULL REFERENCES public.championships(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_role public.member_role NOT NULL DEFAULT 'spectator',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(championship_id, user_id)
);

-- Tabela de equipes (dentro de um campeonato)
CREATE TABLE IF NOT EXISTS public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  championship_id uuid NOT NULL REFERENCES public.championships(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text,
  logo_url text,
  real_team_id uuid REFERENCES public.real_teams(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Tabela de pilotos
CREATE TABLE IF NOT EXISTS public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  championship_id uuid NOT NULL REFERENCES public.championships(id) ON DELETE CASCADE,
  team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL,
  name text NOT NULL,
  number integer NOT NULL,
  country text,
  photo_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(championship_id, number)
);

-- Tabela de corridas
CREATE TABLE IF NOT EXISTS public.races (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  championship_id uuid NOT NULL REFERENCES public.championships(id) ON DELETE CASCADE,
  round integer NOT NULL,
  name text NOT NULL,
  circuit text,
  country text,
  race_date date NOT NULL,
  status public.race_status NOT NULL DEFAULT 'scheduled',
  fastest_lap_driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(championship_id, round)
);

-- Tabela de resultados de corrida
CREATE TABLE IF NOT EXISTS public.race_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  race_id uuid NOT NULL REFERENCES public.races(id) ON DELETE CASCADE,
  driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL,
  session_type public.session_type NOT NULL,
  position integer,
  points numeric NOT NULL DEFAULT 0,
  fastest_lap boolean NOT NULL DEFAULT false,
  pole_position boolean NOT NULL DEFAULT false,
  dnf boolean NOT NULL DEFAULT false,
  -- Snapshot de dados do piloto (preservados mesmo após deleção)
  driver_name text,
  driver_number integer,
  driver_country text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(race_id, driver_id, session_type)
);

-- Tabela de presets de pontuação
CREATE TABLE IF NOT EXISTS public.scoring_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  championship_id uuid NOT NULL REFERENCES public.championships(id) ON DELETE CASCADE,
  session_type public.session_type NOT NULL,
  position integer NOT NULL,
  points numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(championship_id, session_type, position)
);

-- =====================================================
-- 4. ÍNDICES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_championship_members_champ_user 
  ON public.championship_members(championship_id, user_id);
  
CREATE INDEX IF NOT EXISTS idx_teams_championship 
  ON public.teams(championship_id);
  
CREATE INDEX IF NOT EXISTS idx_drivers_championship 
  ON public.drivers(championship_id);
  
CREATE INDEX IF NOT EXISTS idx_drivers_team 
  ON public.drivers(team_id);
  
CREATE INDEX IF NOT EXISTS idx_races_championship 
  ON public.races(championship_id);
  
CREATE INDEX IF NOT EXISTS idx_races_fastest_lap 
  ON public.races(fastest_lap_driver_id);
  
CREATE INDEX IF NOT EXISTS idx_race_results_race 
  ON public.race_results(race_id);
  
CREATE INDEX IF NOT EXISTS idx_race_results_driver 
  ON public.race_results(driver_id);
  
CREATE INDEX IF NOT EXISTS idx_race_results_team 
  ON public.race_results(team_id);
  
CREATE INDEX IF NOT EXISTS idx_race_results_driver_name 
  ON public.race_results(driver_name);
  
CREATE INDEX IF NOT EXISTS idx_race_results_driver_null 
  ON public.race_results(driver_id) WHERE driver_id IS NULL;

-- =====================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.real_seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.real_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.championships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.championship_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.races ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.race_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scoring_presets ENABLE ROW LEVEL SECURITY;

-- Funções auxiliares para RLS
CREATE OR REPLACE FUNCTION public.is_championship_member(championship_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.championship_members
    WHERE championship_id = championship_uuid AND user_id = auth.uid()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.can_edit_championship(championship_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.championship_members
    WHERE championship_id = championship_uuid
    AND user_id = auth.uid()
    AND member_role IN ('owner', 'editor')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.can_edit_race(race_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  champ_id uuid;
BEGIN
  SELECT championship_id INTO champ_id FROM public.races WHERE id = race_uuid;
  RETURN can_edit_championship(champ_id);
END;
$$;

-- Políticas RLS: Profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
CREATE POLICY "Users can view all profiles" ON public.profiles
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  AS PERMISSIVE FOR UPDATE TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Políticas RLS: Real Seasons/Teams (leitura pública)
DROP POLICY IF EXISTS "Anyone can view real seasons" ON public.real_seasons;
CREATE POLICY "Anyone can view real seasons" ON public.real_seasons
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can view real teams" ON public.real_teams;
CREATE POLICY "Anyone can view real teams" ON public.real_teams
  AS PERMISSIVE FOR SELECT TO authenticated USING (true);

-- Políticas RLS: Championships
DROP POLICY IF EXISTS "Membros podem ver campeonatos" ON public.championships;
CREATE POLICY "Membros podem ver campeonatos" ON public.championships
  AS PERMISSIVE FOR SELECT TO authenticated USING (is_championship_member(id));

DROP POLICY IF EXISTS "Usuários podem criar campeonatos" ON public.championships;
CREATE POLICY "Usuários podem criar campeonatos" ON public.championships
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "Editores podem atualizar campeonatos" ON public.championships;
CREATE POLICY "Editores podem atualizar campeonatos" ON public.championships
  AS PERMISSIVE FOR UPDATE TO authenticated USING (can_edit_championship(id));

DROP POLICY IF EXISTS "Owners podem deletar campeonatos" ON public.championships;
CREATE POLICY "Owners podem deletar campeonatos" ON public.championships
  AS PERMISSIVE FOR DELETE TO authenticated USING (owner_id = auth.uid());

-- Políticas RLS: Championship Members
DROP POLICY IF EXISTS "Members can view championship members" ON public.championship_members;
CREATE POLICY "Members can view championship members" ON public.championship_members
  AS PERMISSIVE FOR SELECT TO authenticated USING (is_championship_member(championship_id));

DROP POLICY IF EXISTS "Members can insert themselves" ON public.championship_members;
CREATE POLICY "Members can insert themselves" ON public.championship_members
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (can_edit_championship(championship_id) OR user_id = auth.uid());

DROP POLICY IF EXISTS "Owners can update members" ON public.championship_members;
CREATE POLICY "Owners can update members" ON public.championship_members
  AS PERMISSIVE FOR UPDATE TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.championship_members cm
      WHERE cm.championship_id = championship_members.championship_id
      AND cm.user_id = auth.uid()
      AND cm.member_role = 'owner'
    )
  );

DROP POLICY IF EXISTS "Users can leave championship" ON public.championship_members;
CREATE POLICY "Users can leave championship" ON public.championship_members
  AS PERMISSIVE FOR DELETE TO authenticated USING (
    (user_id = auth.uid() AND member_role != 'owner')
    OR EXISTS (
      SELECT 1 FROM public.championship_members cm
      WHERE cm.championship_id = championship_members.championship_id
      AND cm.user_id = auth.uid()
      AND cm.member_role = 'owner'
      AND championship_members.member_role != 'owner'
    )
  );

-- Políticas RLS: Teams
DROP POLICY IF EXISTS "Members can view teams" ON public.teams;
CREATE POLICY "Members can view teams" ON public.teams
  AS PERMISSIVE FOR SELECT TO authenticated USING (is_championship_member(championship_id));

DROP POLICY IF EXISTS "Editors can create teams" ON public.teams;
CREATE POLICY "Editors can create teams" ON public.teams
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (can_edit_championship(championship_id));

DROP POLICY IF EXISTS "Editors can update teams" ON public.teams;
CREATE POLICY "Editors can update teams" ON public.teams
  AS PERMISSIVE FOR UPDATE TO authenticated USING (can_edit_championship(championship_id));

DROP POLICY IF EXISTS "Editors can delete teams" ON public.teams;
CREATE POLICY "Editors can delete teams" ON public.teams
  AS PERMISSIVE FOR DELETE TO authenticated USING (can_edit_championship(championship_id));

-- Políticas RLS: Drivers
DROP POLICY IF EXISTS "Members can view drivers" ON public.drivers;
CREATE POLICY "Members can view drivers" ON public.drivers
  AS PERMISSIVE FOR SELECT TO authenticated USING (is_championship_member(championship_id));

DROP POLICY IF EXISTS "Editors can create drivers" ON public.drivers;
CREATE POLICY "Editors can create drivers" ON public.drivers
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (can_edit_championship(championship_id));

DROP POLICY IF EXISTS "Editors can update drivers" ON public.drivers;
CREATE POLICY "Editors can update drivers" ON public.drivers
  AS PERMISSIVE FOR UPDATE TO authenticated USING (can_edit_championship(championship_id));

DROP POLICY IF EXISTS "Editors can delete drivers" ON public.drivers;
CREATE POLICY "Editors can delete drivers" ON public.drivers
  AS PERMISSIVE FOR DELETE TO authenticated USING (can_edit_championship(championship_id));

-- Políticas RLS: Races
DROP POLICY IF EXISTS "Members can view races" ON public.races;
CREATE POLICY "Members can view races" ON public.races
  AS PERMISSIVE FOR SELECT TO authenticated USING (is_championship_member(championship_id));

DROP POLICY IF EXISTS "Editors can create races" ON public.races;
CREATE POLICY "Editors can create races" ON public.races
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (can_edit_championship(championship_id));

DROP POLICY IF EXISTS "Editors can update races" ON public.races;
CREATE POLICY "Editors can update races" ON public.races
  AS PERMISSIVE FOR UPDATE TO authenticated USING (can_edit_championship(championship_id));

DROP POLICY IF EXISTS "Editors can delete races" ON public.races;
CREATE POLICY "Editors can delete races" ON public.races
  AS PERMISSIVE FOR DELETE TO authenticated USING (can_edit_championship(championship_id));

-- Políticas RLS: Race Results
DROP POLICY IF EXISTS "Members can view race results" ON public.race_results;
CREATE POLICY "Members can view race results" ON public.race_results
  AS PERMISSIVE FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.races r
      WHERE r.id = race_id AND is_championship_member(r.championship_id)
    )
  );

DROP POLICY IF EXISTS "Editors can create race results" ON public.race_results;
CREATE POLICY "Editors can create race results" ON public.race_results
  AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (can_edit_race(race_id));

DROP POLICY IF EXISTS "Editors can update race results" ON public.race_results;
CREATE POLICY "Editors can update race results" ON public.race_results
  AS PERMISSIVE FOR UPDATE TO authenticated USING (can_edit_race(race_id));

DROP POLICY IF EXISTS "Editors can delete race results" ON public.race_results;
CREATE POLICY "Editors can delete race results" ON public.race_results
  AS PERMISSIVE FOR DELETE TO authenticated USING (can_edit_race(race_id));

-- Políticas RLS: Scoring Presets
DROP POLICY IF EXISTS "Members can view scoring presets" ON public.scoring_presets;
CREATE POLICY "Members can view scoring presets" ON public.scoring_presets
  AS PERMISSIVE FOR SELECT TO authenticated USING (is_championship_member(championship_id));

DROP POLICY IF EXISTS "Editors can manage scoring presets" ON public.scoring_presets;
CREATE POLICY "Editors can manage scoring presets" ON public.scoring_presets
  AS PERMISSIVE FOR ALL TO authenticated USING (can_edit_championship(championship_id));

-- =====================================================
-- 6. TRIGGERS
-- =====================================================

-- Trigger para criar perfil automaticamente ao criar usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.email));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger para gerar join_code automaticamente
CREATE OR REPLACE FUNCTION public.set_championship_join_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_code text;
  code_exists boolean;
BEGIN
  IF NEW.join_code IS NULL THEN
    LOOP
      new_code := generate_join_code();
      SELECT EXISTS(SELECT 1 FROM championships WHERE join_code = new_code) INTO code_exists;
      EXIT WHEN NOT code_exists;
    END LOOP;
    NEW.join_code := new_code;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_join_code_on_insert ON public.championships;
CREATE TRIGGER set_join_code_on_insert
  BEFORE INSERT ON public.championships
  FOR EACH ROW EXECUTE FUNCTION public.set_championship_join_code();

-- Trigger para adicionar owner como membro automaticamente
CREATE OR REPLACE FUNCTION public.handle_new_championship()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.championship_members (championship_id, user_id, member_role)
  VALUES (NEW.id, NEW.owner_id, 'owner');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_championship_created ON public.championships;
CREATE TRIGGER on_championship_created
  AFTER INSERT ON public.championships
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_championship();

-- =====================================================
-- 7. FUNÇÕES RPC (Remote Procedure Call)
-- =====================================================

-- Função para criar campeonato via RPC (contorna problemas de RLS)
CREATE OR REPLACE FUNCTION public.create_championship(
  p_title text,
  p_series public.series_type,
  p_season_year integer,
  p_status public.championship_status,
  p_start_date date,
  p_end_date date,
  p_real_season_id uuid
)
RETURNS public.championships
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_row public.championships;
  v_uid uuid;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  INSERT INTO public.championships (
    owner_id, title, series, season_year, status, start_date, end_date, real_season_id
  ) VALUES (
    v_uid, p_title, p_series, p_season_year, p_status, p_start_date, p_end_date, p_real_season_id
  )
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.create_championship(text, public.series_type, integer, public.championship_status, date, date, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_championship(text, public.series_type, integer, public.championship_status, date, date, uuid) TO authenticated;

-- Função para entrar em campeonato via código
CREATE OR REPLACE FUNCTION public.join_championship_by_code(code text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  champ_id uuid;
  champ_title text;
  existing_member uuid;
BEGIN
  SELECT id, title INTO champ_id, champ_title
  FROM public.championships
  WHERE join_code = UPPER(TRIM(code));

  IF champ_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Código inválido');
  END IF;

  SELECT id INTO existing_member
  FROM public.championship_members
  WHERE championship_id = champ_id AND user_id = auth.uid();

  IF existing_member IS NOT NULL THEN
    RETURN json_build_object('success', true, 'championship_id', champ_id, 'already_member', true);
  END IF;

  INSERT INTO public.championship_members (championship_id, user_id, member_role)
  VALUES (champ_id, auth.uid(), 'spectator');

  RETURN json_build_object('success', true, 'championship_id', champ_id, 'title', champ_title, 'already_member', false);
END;
$$;

-- Função para copiar equipes reais para um campeonato
CREATE OR REPLACE FUNCTION public.copy_real_teams_to_championship(
  p_championship_id uuid,
  p_real_season_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.teams (championship_id, name, color, logo_url, real_team_id)
  SELECT
    p_championship_id,
    rt.name,
    rt.color,
    rt.logo_url,
    rt.id
  FROM public.real_teams rt
  WHERE rt.real_season_id = p_real_season_id;
END;
$$;

-- Função para inicializar pontuação F1
CREATE OR REPLACE FUNCTION public.init_f1_scoring(champ_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.scoring_presets (championship_id, session_type, position, points)
  VALUES
    (champ_id, 'race', 1, 25), (champ_id, 'race', 2, 18), (champ_id, 'race', 3, 15),
    (champ_id, 'race', 4, 12), (champ_id, 'race', 5, 10), (champ_id, 'race', 6, 8),
    (champ_id, 'race', 7, 6), (champ_id, 'race', 8, 4), (champ_id, 'race', 9, 2),
    (champ_id, 'race', 10, 1),
    (champ_id, 'sprint', 1, 8), (champ_id, 'sprint', 2, 7), (champ_id, 'sprint', 3, 6),
    (champ_id, 'sprint', 4, 5), (champ_id, 'sprint', 5, 4), (champ_id, 'sprint', 6, 3),
    (champ_id, 'sprint', 7, 2), (champ_id, 'sprint', 8, 1)
  ON CONFLICT DO NOTHING;
END;
$$;

-- Função para inicializar pontuação F2
CREATE OR REPLACE FUNCTION public.init_f2_scoring(champ_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.scoring_presets (championship_id, session_type, position, points)
  VALUES
    (champ_id, 'race', 1, 25), (champ_id, 'race', 2, 18), (champ_id, 'race', 3, 15),
    (champ_id, 'race', 4, 12), (champ_id, 'race', 5, 10), (champ_id, 'race', 6, 8),
    (champ_id, 'race', 7, 6), (champ_id, 'race', 8, 4), (champ_id, 'race', 9, 2),
    (champ_id, 'race', 10, 1),
    (champ_id, 'sprint', 1, 10), (champ_id, 'sprint', 2, 8), (champ_id, 'sprint', 3, 6),
    (champ_id, 'sprint', 4, 5), (champ_id, 'sprint', 5, 4), (champ_id, 'sprint', 6, 3),
    (champ_id, 'sprint', 7, 2), (champ_id, 'sprint', 8, 1)
  ON CONFLICT DO NOTHING;
END;
$$;

-- =====================================================
-- 8. SEED DATA (Temporadas e Equipes Reais)
-- =====================================================

-- Seeds de temporadas F1 e F2 (2022-2025)
INSERT INTO public.real_seasons (name, series, year) VALUES
  ('F1 2025', 'F1', 2025),
  ('F1 2024', 'F1', 2024),
  ('F1 2023', 'F1', 2023),
  ('F1 2022', 'F1', 2022),
  ('F2 2025', 'F2', 2025),
  ('F2 2024', 'F2', 2024),
  ('F2 2023', 'F2', 2023),
  ('F2 2022', 'F2', 2022)
ON CONFLICT DO NOTHING;

-- Seeds de equipes F1 2025
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2025 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Red Bull', '#1E41FF'),
  ('Ferrari', '#DC0000'),
  ('Mercedes', '#00D2BE'),
  ('Alpine', '#0090FF'),
  ('McLaren', '#FF8700'),
  ('Kick Sauber', '#00FF87'),
  ('Aston Martin', '#006F62'),
  ('Haas', '#B6BABD'),
  ('Racing Bulls', '#2B4562'),
  ('Williams', '#005AFF')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2025 LIMIT 1)
);

-- Seeds de equipes F1 2024
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2024 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Red Bull', '#1E41FF'),
  ('Ferrari', '#DC0000'),
  ('Mercedes', '#00D2BE'),
  ('Alpine', '#0090FF'),
  ('McLaren', '#FF8700'),
  ('Kick Sauber', '#00FF87'),
  ('Aston Martin', '#006F62'),
  ('Haas', '#B6BABD'),
  ('Racing Bulls', '#2B4562'),
  ('Williams', '#005AFF')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2024 LIMIT 1)
);

-- Seeds de equipes F1 2023
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2023 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Red Bull', '#1E41FF'),
  ('Ferrari', '#DC0000'),
  ('Mercedes', '#00D2BE'),
  ('Alpine', '#0090FF'),
  ('McLaren', '#FF8700'),
  ('Alfa Romeo', '#900000'),
  ('Aston Martin', '#006F62'),
  ('Haas', '#B6BABD'),
  ('AlphaTauri', '#2B4562'),
  ('Williams', '#005AFF')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2023 LIMIT 1)
);

-- Seeds de equipes F1 2022
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2022 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Red Bull', '#1E41FF'),
  ('Ferrari', '#DC0000'),
  ('Mercedes', '#00D2BE'),
  ('Alpine', '#0090FF'),
  ('McLaren', '#FF8700'),
  ('Alfa Romeo', '#900000'),
  ('Aston Martin', '#006F62'),
  ('Haas', '#B6BABD'),
  ('AlphaTauri', '#2B4562'),
  ('Williams', '#005AFF')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F1' AND year = 2022 LIMIT 1)
);

-- Seeds de equipes F2 2025
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2025 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Invicta', '#059669'),
  ('Campos', '#F59E0B'),
  ('MP Motorsport', '#F97316'),
  ('Hitech', '#0EA5E9'),
  ('Prema', '#C8102E'),
  ('DAMS', '#7C3AED'),
  ('ART GP', '#111827'),
  ('Rodin', '#2563EB'),
  ('AIX Racing', '#8B5CF6'),
  ('Trident', '#374151'),
  ('Van Amersfoort', '#DC2626')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2025 LIMIT 1)
);

-- Seeds de equipes F2 2024
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2024 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Invicta', '#059669'),
  ('Campos', '#F59E0B'),
  ('MP Motorsport', '#F97316'),
  ('Hitech', '#0EA5E9'),
  ('Prema', '#C8102E'),
  ('DAMS', '#7C3AED'),
  ('ART GP', '#111827'),
  ('Rodin', '#2563EB'),
  ('AIX Racing', '#8B5CF6'),
  ('Trident', '#374151'),
  ('Van Amersfoort', '#DC2626')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2024 LIMIT 1)
);

-- Seeds de equipes F2 2023
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2023 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Campos', '#F59E0B'),
  ('MP Motorsport', '#F97316'),
  ('Hitech', '#0EA5E9'),
  ('Prema', '#C8102E'),
  ('DAMS', '#7C3AED'),
  ('ART GP', '#111827'),
  ('Carlin', '#2563EB'),
  ('Trident', '#374151'),
  ('Van Amersfoort', '#DC2626'),
  ('Virtuosi', '#FFD700')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2023 LIMIT 1)
);

-- Seeds de equipes F2 2022
INSERT INTO public.real_teams (real_season_id, name, color, logo_url)
SELECT
  (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2022 LIMIT 1),
  name, color, NULL
FROM (VALUES
  ('Campos', '#F59E0B'),
  ('MP Motorsport', '#F97316'),
  ('Hitech', '#0EA5E9'),
  ('Prema', '#C8102E'),
  ('DAMS', '#7C3AED'),
  ('ART GP', '#111827'),
  ('Carlin', '#2563EB'),
  ('Trident', '#374151'),
  ('Van Amersfoort', '#DC2626'),
  ('Virtuosi', '#FFD700')
) AS t(name, color)
WHERE NOT EXISTS (
  SELECT 1 FROM public.real_teams rt
  WHERE rt.real_season_id = (SELECT id FROM public.real_seasons WHERE series = 'F2' AND year = 2022 LIMIT 1)
);
