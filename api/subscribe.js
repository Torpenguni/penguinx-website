// Vercel Edge Function — รับการสมัคร PenguinX Brief (newsletter) จาก popup ใน newsletter.js
//
// ทำ 2 อย่าง แยกกัน อย่างใดอย่างหนึ่งสำเร็จก็ถือว่าไม่เสียรายชื่อ:
//   1) ส่งอีเมลแจ้งทีม (ใช้ RESEND_API_KEY / LEAD_TO_EMAIL / LEAD_FROM_EMAIL ชุดเดียวกับฟอร์ม Book a call)
//   2) เพิ่มรายชื่อเข้า Contacts ของ Resend เพื่อส่ง Broadcast ภายหลัง
//
// Vercel → Project → Settings → Environment Variables (ไม่บังคับ แต่ควรตั้ง):
//   RESEND_SEGMENT_OPERATOR   segment id ใน Resend สำหรับ Operator Edition (เจ้าของร้าน / กำลังจะเปิดร้าน)
//   RESEND_SEGMENT_INDUSTRY   segment id สำหรับ Industry Edition (supplier / แบรนด์ต่างชาติ / นักลงทุน)
// ถ้ายังไม่ตั้ง รายชื่อยังเข้า Contacts และอีเมลแจ้งทีมบอกว่าเลือกบทบาทอะไร แยกกลุ่มทีหลังได้
//
// API key ต้องเป็นแบบ Full access ถึงจะเพิ่ม Contacts ได้ (แบบ Sending access ส่งได้แค่อีเมล)
export const config = { runtime: 'edge' };

// บทบาทที่ฟอร์มส่งมาได้ → ฉบับที่จะได้รับ
const ROLES = {
  owner:    { label: 'Restaurant / café owner',          edition: 'operator' },
  soon:     { label: 'Opening a restaurant soon',        edition: 'operator' },
  supplier: { label: 'Supplier to restaurants',          edition: 'industry' },
  brand:    { label: 'Foreign brand / investor / corporate', edition: 'industry' }
};
const EDITION = { operator: 'Operator Edition', industry: 'Industry Edition' };

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export default async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let data;
  try { data = await req.json(); } catch { return json({ error: 'bad_request' }, 400); }

  // honeypot: บอทกรอกช่องที่ซ่อนไว้ — ตอบ ok หลอกแต่ไม่บันทึก
  if (data.website) return json({ ok: true }, 200);

  const email = String(data.email || '').trim().toLowerCase().slice(0, 254);
  const role = ROLES[data.role] ? data.role : '';
  const page = String(data.page || '').slice(0, 300);
  const lang = String(data.lang || '').slice(0, 10);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !role) return json({ error: 'invalid' }, 422);
  // PDPA: ต้องติ๊กยินยอมรับข่าวสารการตลาดเอง (ฟอร์มไม่ติ๊กไว้ให้ล่วงหน้า)
  if (data.consent !== true) return json({ error: 'consent_required' }, 422);

  const key = process.env.RESEND_API_KEY;
  if (!key) return json({ error: 'not_configured' }, 503);

  const edition = ROLES[role].edition;
  const auth = { authorization: `Bearer ${key}`, 'content-type': 'application/json' };
  const consentAt = new Date().toISOString();

  // 1) แจ้งทีม — เป็นบันทึกการให้ความยินยอมด้วย (เวลา หน้า ภาษา)
  const to = (process.env.LEAD_TO_EMAIL || 'tor@penguinx.co').split(',').map(s => s.trim()).filter(Boolean);
  const from = process.env.LEAD_FROM_EMAIL || 'PenguinX Website <onboarding@resend.dev>';
  const rows = [['Email', email], ['Role', ROLES[role].label], ['Edition', EDITION[edition]],
                ['Marketing consent', 'Yes — ' + consentAt], ['Page', page], ['Language', lang]]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td>${esc(v || '-')}</td></tr>`).join('');

  const notify = fetch('https://api.resend.com/emails', {
    method: 'POST', headers: auth,
    body: JSON.stringify({
      from, to, reply_to: email,
      subject: `New PenguinX Brief subscriber — ${EDITION[edition]}`,
      html: `<h2>New newsletter subscriber</h2><table>${rows}</table>`
    })
  }).then(r => r.ok).catch(() => false);

  // 2) เพิ่มเข้า Contacts (และ segment ของฉบับนั้น ถ้าตั้งไว้)
  const seg = edition === 'operator' ? process.env.RESEND_SEGMENT_OPERATOR : process.env.RESEND_SEGMENT_INDUSTRY;
  const contactBody = { email, unsubscribed: false };
  if (seg) contactBody.segments = [{ id: seg }];
  const contact = fetch('https://api.resend.com/contacts', {
    method: 'POST', headers: auth, body: JSON.stringify(contactBody)
  }).then(r => r.ok || r.status === 409).catch(() => false);

  const [notified, added] = await Promise.all([notify, contact]);
  if (!notified && !added) return json({ error: 'upstream' }, 502);
  return json({ ok: true, edition }, 200);
}
