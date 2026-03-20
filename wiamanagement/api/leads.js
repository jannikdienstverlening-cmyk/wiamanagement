import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  // Beveiligd met secret key via query param
  if (req.query.secret !== process.env.DASHBOARD_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { data: leads, error } = await supabase
    .from('leads')
    .select('*')
    .order('aangemeld', { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  // Statistieken
  const stats = {
    totaal:   leads.length,
    nieuw:    leads.filter(l => l.status === 'nieuw').length,
    contact:  leads.filter(l => l.status === 'contact').length,
    verkocht: leads.filter(l => l.status === 'verkocht').length,
    gesloten: leads.filter(l => l.status === 'gesloten').length,
  };

  // Affiliate overzicht
  const affiliateMap = {};
  leads.forEach(l => {
    if (l.ref) {
      if (!affiliateMap[l.ref]) affiliateMap[l.ref] = { leads: 0, verkocht: 0 };
      affiliateMap[l.ref].leads++;
      if (l.status === 'verkocht') affiliateMap[l.ref].verkocht++;
    }
  });
  const affiliates = Object.entries(affiliateMap)
    .map(([ref, v]) => ({ ref, ...v }))
    .sort((a, b) => b.leads - a.leads);

  return res.status(200).json({ leads, stats, affiliates });
}
