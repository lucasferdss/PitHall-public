export interface Profile {
  id: string;
  name: string;
  avatar_url: string | null;
  created_at: string;
}

export type Series = 'F1' | 'F2';
export interface Championship {
  id: string;
  owner_id: string;
  title: string;
  series: Series;
  season_year: number | null;
  status: 'active' | 'finished';
  start_date: string | null;
  end_date: string | null;
  join_code: string | null;
  real_season_id: string | null;
  created_at: string;
}

export interface ChampionshipMember {
  id: string;
  championship_id: string;
  user_id: string;
  member_role: 'owner' | 'editor' | 'spectator';
  created_at: string;
}

export interface Team {
  id: string;
  championship_id: string;
  name: string;
  color: string | null;
  logo_url: string | null;
  real_team_id: string | null;
  created_at: string;
}

export interface Driver {
  id: string;
  championship_id: string;
  team_id: string | null;
  name: string;
  number: number;
  country: string | null;
  photo_url: string | null;
  created_at: string;
}

export interface DriverWithTeam extends Driver {
  team?: Team | null;
}

export interface Race {
  id: string;
  championship_id: string;
  round: number;
  name: string;
  circuit: string | null;
  race_date: string;
  quali_date: string | null;
  sprint_date: string | null;
  has_sprint: boolean;
  has_sprint_completed?: boolean;
  status: 'scheduled' | 'finished';
  fastest_lap_driver_id: string | null;
  created_at: string;
}

export type SessionType = 'quali' | 'sprint' | 'race';

export interface RaceResult {
  id: string;
  race_id: string;
  driver_id: string | null;
  team_id: string | null;
  driver_name: string | null;
  driver_number: number | null;
  driver_country: string | null;
  session_type: SessionType;
  position: number | null;
  points: number;
  fastest_lap: boolean;
  dnf: boolean;
  created_at: string;
}

export interface RaceResultWithDriver extends RaceResult {
  driver: DriverWithTeam | null;
}

export interface ScoringPreset {
  id: string;
  championship_id: string;
  session_type: 'race' | 'sprint';
  position: number;
  points: number;
  created_at: string;
}

export interface RealSeason {
  id: string;
  series: Series;
  year: number;
  name: string;
  created_at: string;
}

export interface RealTeam {
  id: string;
  real_season_id: string;
  name: string;
  color: string | null;
  logo_url: string | null;
  created_at: string;
}

export interface DriverStanding {
  driver: DriverWithTeam;
  points: number;
  wins: number;
  podiums: number;
  bestResult: number | null;
  position: number;
}

export interface ConstructorStanding {
  team: Team;
  points: number;
  wins: number;
  position: number;
}
