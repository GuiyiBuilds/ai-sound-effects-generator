const allowed = new Set('page_view task_start task_complete task_error export tool_job loop_complete cta_click reopen_check draft_kept pair_test rights_check cost_check price_view example_ready'.split(' '));
const counts = new Map();
let reset = 0;
function limited(key) {
  if (Date.now() >= reset) {
    counts.clear();
    reset = Date.now() + 60000;
  }
  if (counts.size >= 10000 && !counts.has(key)) return true;
  const count = (counts.get(key) || 0) + 1;
  counts.set(key, count);
  return count > 120;
}
const reply = status => new Response(null, {status, headers:{'Cache-Control':'no-store'}});
export async function events(request, env) {
  if (request.method !== 'POST') return reply(405);
  const h = request.headers;
  if (h.has('Origin') && h.get('Origin') !== new URL(request.url).origin) return reply(403);
  if (limited(h.get('x-shipsite-qa-visit') || h.get('cf-connecting-ip') || 'local')) return reply(429);
  if (+h.get('content-length') > 8192) return reply(413);
  let body;
  try {
    const text = await request.text();
    if (text.length > 8192) return reply(413);
    body = JSON.parse(text);
  } catch { return reply(400); }
  const {name, path, props = {}} = body || {};
  if (!allowed.has(name) || typeof path !== 'string' || !/^\/(?:[a-z0-9-]+\/?)?$/i.test(path) || path.length > 120 || !props || typeof props !== 'object' || Array.isArray(props)) return reply(400);
  const clean = {};
  if (props.probe || h.get('x-shipsite-probe') === '1' || h.has('x-shipsite-qa-visit')) clean.probe = 1;
  if (name === 'page_view' && props.entrance === true) {
    clean.entrance = true;
    for (const k of ['referrer','utm_source','utm_medium','utm_campaign','utm_content']) {
      if (typeof props[k] === 'string' && /^[\w.-]{1,64}$/.test(props[k])) clean[k] = props[k];
    }
  }
  if (['wav','mp3'].includes(props.format)) clean.format = props.format;
  if (typeof props.duration === 'number' && props.duration >= 1 && props.duration <= 30) clean.duration = props.duration;
  if (typeof props.loop === 'boolean') clean.loop = props.loop;
  if (name === 'tool_job') {
    if (['ok','error','stopped'].includes(props.outcome)) clean.outcome = props.outcome;
    if (['play','download','adjust','retry','another','leave'].includes(props.next)) clean.next = props.next;
    if (props.lane === 'device') clean.lane = props.lane;
    if (Number.isSafeInteger(props.ms) && props.ms >= 0) clean.ms = props.ms;
  }
  if (props.reason === 'render') clean.reason = props.reason;
  const id = 'evt_' + crypto.randomUUID().replaceAll('-', '').slice(-16);
  try {
    await env.DB.prepare('INSERT INTO shipsite_events (id,name,path,props,occurred_at,sid) VALUES (?,?,?,?,?,?)')
      .bind(id,name,path,JSON.stringify(clean),new Date().toISOString(),'').run();
    return reply(204);
  } catch { return reply(503); }
}
