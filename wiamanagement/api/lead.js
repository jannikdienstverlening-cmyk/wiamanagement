import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.redirect(302, '/');
  }

  // Honeypot spam check
  if (req.body?.website) {
    return res.redirect(302, '/bedankt');
  }

  const naam     = String(req.body?.naam     || '').trim().slice(0, 120);
  const bedrijf  = String(req.body?.bedrijf  || '').trim().slice(0, 120);
  const email    = String(req.body?.email    || '').trim().slice(0, 180);
  const telefoon = String(req.body?.telefoon || '').trim().slice(0, 30);
  const situatie = String(req.body?.situatie || '').trim().slice(0, 80);
  const bericht  = String(req.body?.bericht  || '').trim().slice(0, 1000);
  const ref      = String(req.body?.ref      || '').trim().slice(0, 80);

  if (!naam || !email || !telefoon) {
    return res.redirect(302, '/?fout=1#formulier');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.redirect(302, '/?fout=1#formulier');
  }

  const ip   = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';
  const bron = req.headers['referer'] || '';

  const { error } = await supabase.from('leads').insert({
    naam, bedrijf, email, telefoon, situatie, bericht, ref,
    ip: String(ip).slice(0, 45),
    bron: String(bron).slice(0, 255),
  });

  if (error) {
    console.error('Supabase insert fout:', error.message);
  }

  return res.redirect(302, '/bedankt');
}
