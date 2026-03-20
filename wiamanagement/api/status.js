import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const ALLOWED = ['nieuw', 'contact', 'verkocht', 'gesloten'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  if (req.body?.secret !== process.env.DASHBOARD_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const id     = parseInt(req.body?.id, 10);
  const status = String(req.body?.status || '');

  if (!id || !ALLOWED.includes(status)) {
    return res.status(400).json({ error: 'Ongeldige invoer' });
  }

  const { error } = await supabase
    .from('leads')
    .update({ status })
    .eq('id', id);

  if (error) return res.status(500).json({ error: error.message });

  return res.status(200).json({ success: true });
}
