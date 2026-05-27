import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { DriverStanding, ConstructorStanding, DriverWithTeam, Team } from '@/types/database';

export function useF1Standings(championshipId: string | undefined) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['standings', championshipId],
    queryFn: async () => {
      if (!championshipId) return { driverStandings: [], constructorStandings: [] };

      const { data: drivers, error: driversError } = await supabase
        .from('drivers')
        .select(`*, team:teams(*)`)
        .eq('championship_id', championshipId);
      
      if (driversError) throw driversError;

      const { data: races, error: racesError } = await supabase
        .from('races')
        .select('id, fastest_lap_driver_id')
        .eq('championship_id', championshipId);
      
      if (racesError) throw racesError;

      const raceIds = races.map(r => r.id);
      
      if (raceIds.length === 0) {
        return { 
          driverStandings: drivers.map((d, i) => ({
            driver: d as DriverWithTeam,
            points: 0,
            wins: 0,
            podiums: 0,
            bestResult: null,
            position: i + 1
          })),
          constructorStandings: [] 
        };
      }

      const { data: results, error: resultsError } = await supabase
        .from('race_results')
        .select('*')
        .in('race_id', raceIds)
        .in('session_type', ['race', 'sprint']);
      
      if (resultsError) throw resultsError;
      
      const typedResults = results as any[];
      const fastestLapBonusMap = new Map<string, string>();
      races.forEach(race => {
        if (race.fastest_lap_driver_id) {
          const driverResult = typedResults.find(
            r => r.race_id === race.id && 
                 r.driver_id === race.fastest_lap_driver_id && 
                 r.session_type === 'race' &&
                 r.position !== null &&
                 r.position <= 10
          );
          if (driverResult) {
            fastestLapBonusMap.set(race.id, race.fastest_lap_driver_id);
          }
        }
      });

      const driverStats = new Map<string, {
        driver: DriverWithTeam;
        points: number;
        wins: number;
        podiums: number;
        bestResult: number | null;
      }>();

      (drivers as DriverWithTeam[]).forEach(driver => {
        driverStats.set(driver.id, {
          driver,
          points: 0,
          wins: 0,
          podiums: 0,
          bestResult: null
        });
      });

      typedResults.forEach(result => {
        const stats = driverStats.get(result.driver_id);
        if (!stats) return;

        stats.points += Number(result.points) || 0;
        
        if (result.session_type === 'race' && result.position) {
          if (result.position === 1) stats.wins++;
          if (result.position <= 3) stats.podiums++;
          if (stats.bestResult === null || result.position < stats.bestResult) {
            stats.bestResult = result.position;
          }
        }
      });

      const driverStandings: DriverStanding[] = Array.from(driverStats.values())
        .sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          if (b.wins !== a.wins) return b.wins - a.wins;
          if (b.podiums !== a.podiums) return b.podiums - a.podiums;
          if (a.bestResult === null) return 1;
          if (b.bestResult === null) return -1;
          return a.bestResult - b.bestResult;
        })
        .map((stats, index) => ({
          ...stats,
          position: index + 1
        }));

      const { data: teams, error: teamsError } = await supabase
        .from('teams')
        .select('*')
        .eq('championship_id', championshipId);
      
      if (teamsError) throw teamsError;

      const constructorStats = new Map<string, {
        team: Team;
        points: number;
        wins: number;
      }>();

      (teams as Team[]).forEach(team => {
        constructorStats.set(team.id, {
          team,
          points: 0,
          wins: 0
        });
      });

      typedResults.forEach(result => {
        if (result.team_id) {
          const teamStats = constructorStats.get(result.team_id);
          if (teamStats) {
            teamStats.points += Number(result.points) || 0;
            if (result.session_type === 'race' && result.position === 1) {
              teamStats.wins++;
            }
          }
        }
      });

      const constructorStandings: ConstructorStanding[] = Array.from(constructorStats.values())
        .sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          return b.wins - a.wins;
        })
        .map((stats, index) => ({
          ...stats,
          position: index + 1
        }));

      return { driverStandings, constructorStandings };
    },
    enabled: !!championshipId,
  });

  return {
    driverStandings: data?.driverStandings || [],
    constructorStandings: data?.constructorStandings || [],
    isLoading,
    error
  };
}
