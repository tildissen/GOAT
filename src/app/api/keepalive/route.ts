import { keepAlive } from '@/lib/game-service';
import { handle } from '@/lib/http';

/**
 * Väckning (B118): Vercel anropar den här en gång om dygnet (vercel.json → crons).
 * Supabase gratisplan pausar databasen efter ungefär en veckas tystnad – då slutar sidan fungera
 * tills någon startar den igen. Anropet läser databasen, så den räknas som använd och pausas aldrig.
 * Samtidigt rensas gamla spel och bilder.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(() => keepAlive());
}
