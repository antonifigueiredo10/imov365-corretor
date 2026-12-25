/* IMOV365 Corretor · app só do corretor. Usa o mesmo banco do IMOV365: o que o corretor pode ver é decidido lá (RLS). */
'use strict';

/* ---------- utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const num = v => (Number(v) || 0).toLocaleString('pt-BR');
const fdata = iso => iso ? iso.slice(0, 10).split('-').reverse().join('/') : '';
const hoje = () => { const x = new Date(); return new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const addDias = (iso, n) => { const x = new Date(iso + 'T12:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const horaAgora = () => new Date().toTimeString().slice(0, 5);

const ICONES = {
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  bank: 'M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18M12 3l9 5H3z',
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  helmet: 'M4 17h16M5 17a7 7 0 0 1 14 0M10 10V6h4v4M3 20h18',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  kanban: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
  users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z',
  calc: 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1',
  doc: 'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .2-1.2-1.2L17 5l-3-1-1 2h-2L10 4 7 5l.2 2L6 8.2 4 8l-1 3 2 1v0l-2 1 1 3 2-.2L7.2 17 7 19l3 1 1-2h2l1 2 3-1-.2-2 1.2-1.2 2 .2 1-3z',
  building: 'M4 21V5l8-2v18M12 8h8v13M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01M2 21h20',
  tag: 'M20 12l-8 8-9-9V3h8zM7.5 7.5h.01',
  key: 'M15 7a4 4 0 1 1-3.9 4.9L3 20v-3h3v-3h3l2.1-2.1A4 4 0 0 1 15 7z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  plus: 'M12 5v14M5 12h14',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  funnel: 'M3 4h18l-7 8v6l-4 2v-8z',
  swap: 'M7 7h13l-3-3M17 17H4l3 3',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  money: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01',
  check: 'M5 12l5 5L20 7',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  print: 'M6 9V3h12v6M6 18H4v-6h16v6h-2M8 14h8v7H8z',
  spark: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24"><path d="${ICONES[n] || ''}"/></svg>`;

function logo(alt = 34, claro = false) {
  const tx = claro ? '#ffffff' : '#0f2a44', bx = claro ? 'rgba(255,255,255,.12)' : '#0f2a44';
  return `<svg viewBox="0 0 256 56" height="${alt}" role="img" aria-label="IMOV365" style="display:block">
    <rect x="2" y="4" width="48" height="48" rx="13" fill="${bx}"/>
    <path d="M12 28 L26 16 L40 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15.5 34.5 a10.5 7 0 0 0 21 0" fill="none" stroke="#f07a28" stroke-width="5" stroke-linecap="round"/>
    <text x="62" y="41" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="32" font-weight="800" letter-spacing="0.5" fill="${tx}">IMOV<tspan fill="#f07a28">365</tspan></text></svg>`;
}

/* ---------- base e sessão: banco Supabase (login de verdade, regras de acesso dentro do banco) ---------- */
const SB = supabase.createClient('https://afxlcywkhxfcfisnljqt.supabase.co', 'sb_publishable_rtoSmerK4LayE8kCrEaAGg_7Pb99Qvv', { auth: { persistSession: true, storageKey: 'imov365_corretor_auth' } });
const TIPOS_SEQ = ['processo', 'imovel', 'proposta'];
let POOL = {}, SNAP = { p: {}, i: {}, c: {} }, _sync = null, _salvando = Promise.resolve();
function baseVazia() {
  return { versao: 1, config: { escritorio: 'IMOV365 Correspondente', cor: '#f07a28' }, usuarios: [], processos: [], oport: [], leads: [], conversas: [], imoveis: [], propostas: [], empreendimentos: [], campanhas: [], seq: criaSeq() };
}
/* números (processo, lead, imóvel...) vêm reservados do banco, para dois aparelhos nunca gerarem o mesmo */
function criaSeq() {
  const o = {};
  TIPOS_SEQ.forEach(t => Object.defineProperty(o, t, {
    enumerable: true,
    get() { const p = POOL[t]; if (!p || p.prox > p.fim) { reserva(t); throw new Error('Sem conexão para gerar o número. Tente de novo em instantes.'); } return p.prox - 1; },
    set(v) { POOL[t].prox = v + 1; if (POOL[t].fim - POOL[t].prox < 2) reserva(t); }
  }));
  return o;
}
async function reserva(t, n = 3) { const { data, error } = await SB.rpc('reserva_ids', { t, n }); if (!error && data) POOL[t] = { prox: +data, fim: +data + n - 1 }; }
let DB = baseVazia(), SESS = null;
const linhaProc = p => { const { id, corretor, liberadoPara, interesses, anon, ...dados } = p; return { id, corretor: corretor || '', liberado_para: liberadoPara || '', dados }; };
const linhaImv = m => { const { id, corretor, ...dados } = m; return { id, corretor: corretor || '', dados }; };
function fotografa(lidas) {
  SNAP = { p: {}, i: {}, c: {} };
  DB.processos.forEach(p => SNAP.p[p.id] = canon(linhaProc(p)));
  DB.imoveis.forEach(m => SNAP.i[m.id] = canon(linhaImv(m)));
  lidas.forEach(k => SNAP.c[k] = canon(DB[k]));
}
/* lê do banco só o que este usuário pode ver (o banco filtra pelas regras de acesso) */
async function quemSou() {
  const { data, error: eu } = await SB.auth.getUser();
  if (eu && (semRede(eu) || eu.status >= 500)) throw eu;
  const user = data && data.user; if (!user) throw new Error('sem sessão');
  const { data: me, error: em } = await SB.from('perfis').select('*').eq('id', user.id).maybeSingle(); if (em) throw em;
  if (!me || !me.ativo) throw new Error('desativado');
  if (!me.admin && me.perfil !== 'imob') throw new Error('outro perfil');
  return me;
}
/* discreto = recarga em segundo plano: desiste se o corretor mexeu em algo no meio e devolve true só se algo mudou */
async function carrega(discreto) {
  const rev = _rev, me = await quemSou();
  const rs = await Promise.all([
    SB.from('processos').select('*').order('id'), SB.from('interesses').select('*').order('id'),
    SB.from('imoveis').select('*').order('id'), SB.from('colecoes').select('chave,dados'), SB.from('perfis').select('*').order('nome')]);
  rs.forEach(r => { if (r.error) throw r.error; });
  const [pr, it, im, co, pf] = rs.map(r => r.data);
  const ints = {}; it.forEach(r => (ints[r.processo_id] = ints[r.processo_id] || []).push({ ...r.dados, corretor: r.corretor, _sid: r.id }));
  const n = baseVazia();
  n.processos = pr.map(r => ({ ...r.dados, id: +r.id, corretor: r.corretor, liberadoPara: r.liberado_para, interesses: ints[r.id] || [] }));
  n.imoveis = im.map(r => ({ ...r.dados, id: +r.id, corretor: r.corretor }));
  co.forEach(r => { n[r.chave] = r.dados; });
  n.usuarios = pf.filter(u => !u.admin && u.perfil).map(u => ({ email: u.email, nome: u.nome, perfil: u.perfil, telefone: u.telefone, creci: u.creci, imobiliaria: u.imobiliaria, ativo: u.ativo, criado: u.criado }));
  if (me.perfil === 'imob' && !me.admin) {
    /* mapa do corretor: dos clientes que não são dele chegam só local, valores e situação */
    const { data, error } = await SB.rpc('oportunidades'); if (error) throw error;
    const vistos = new Set(n.processos.map(p => p.id));
    n.oport = data.filter(r => !vistos.has(+r.id)).map(r => ({ id: +r.id, cidade: r.cidade || undefined, bairro: r.bairro || undefined, valorImovel: +r.valor_imovel || 0, financiamento: +r.financiamento || 0,
      fase: +r.fase || 0, modalidade: r.modalidade || '', criado: r.criado || hoje(), entrouFase: r.entrou_fase || hoje(), cliente: '', telefone: '', banco: '', corretor: '', liberadoPara: '', docs: {}, historico: [], anon: true, interesses: ints[r.id] || [] }));
  }
  if (discreto) {
    if (!SESS || rev !== _rev || $('.modal-bg') || pendente()) return false;
    const { seq: a, ...antes } = DB, { seq: b, ...depois } = n; if (igual(antes, depois)) return false;
  }
  DB = n; fotografa(co.map(r => r.chave));
  SESS = { id: me.id, email: me.email, nome: me.nome, admin: !!me.admin, perfil: 'imob', imobiliaria: me.imobiliaria || '' };
  await Promise.all(TIPOS_SEQ.filter(t => !POOL[t] || POOL[t].prox > POOL[t].fim).map(t => reserva(t)));
  return true;
}
/* ---------- gravação: nunca manda a cópia inteira por cima da dos outros ----------
   Cada gravação relê o registro, aplica nele só o que mudou aqui e grava. O que ainda não subiu fica pendente
   e é tentado de novo quando a internet volta. */
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, c) => (o[c] = x[c], o), {}) : x);
const copia = v => JSON.parse(JSON.stringify(v));
const igual = (a, b) => canon(a) === canon(b);
const semRede = e => !!e && (e.name === 'AuthRetryableFetchError' || /failed to fetch|networkerror|load failed|fetch failed|network request/i.test(e.message || String(e)));
const LISTAS = ['propostas', 'empreendimentos'];
let _rev = 0, _ultimoErro = '';
/* base = como foi lido; meu = como está aqui; deles = como está no banco agora */
function junta(base, meu, deles) {
  const r = { ...deles };
  new Set([...Object.keys(base), ...Object.keys(meu)]).forEach(k => {
    if (igual(base[k], meu[k])) return;
    if (k === 'historico') { const ja = (deles.historico || []).map(canon); r.historico = (deles.historico || []).concat((meu.historico || []).slice((base.historico || []).length).filter(x => !ja.includes(canon(x)))); }
    else if (meu[k] === undefined) delete r[k]; else r[k] = meu[k];
  });
  return r;
}
function juntaLista(k, base, meu, deles, recusas = []) {
  const r = deles.map(x => ({ ...x }));
  meu.forEach(m => {
    const b = base.find(x => x.id === m.id), i = r.findIndex(x => x.id === m.id);
    if (!b) { if (i < 0) r.push(m); return; }
    if (i < 0 || igual(b, m)) return;
    if (k !== 'empreendimentos') { r[i] = junta(b, m, r[i]); return; }
    const us = { ...r[i].unidades };
    Object.keys(m.unidades).forEach(c => {
      if (igual(b.unidades[c], m.unidades[c]) || igual(us[c], m.unidades[c])) return;
      if (igual(us[c], b.unidades[c])) us[c] = m.unidades[c]; else recusas.push('a unidade ' + c + ' acabou de ser alterada por outra pessoa');
    });
    r[i] = { ...r[i], unidades: us };
  });
  return r;
}
/* troca o conteúdo sem trocar o objeto: quem está com a tela ou o formulário aberto continua com o registro certo */
function repoe(o, novo, manter = []) { Object.keys(o).forEach(k => { if (!(k in novo) && !manter.includes(k)) delete o[k]; }); Object.assign(o, copia(novo)); }
function repoeLista(l, nova) { const f = nova.map(n => { const o = l.find(x => x.id === n.id); if (!o) return copia(n); if (!igual(o, n)) repoe(o, n); return o; }); l.splice(0, l.length, ...f); }
const doProc = r => ({ ...r.dados, id: +r.id, corretor: r.corretor, liberadoPara: r.liberado_para });
const doImv = r => ({ ...r.dados, id: +r.id, corretor: r.corretor });
const juntaLinha = (b, m, d) => ({ ...junta({ ...b, dados: 0 }, { ...m, dados: 0 }, { ...d, dados: 0 }), dados: junta(b.dados, m.dados, d.dados) });
const novasOfertas = () => DB.processos.concat(DB.oport).flatMap(p => (p.interesses || []).filter(i => !i._sid).map(i => [p, i]));
function pendente() {
  if (!SESS) return false;
  return DB.processos.some(p => SNAP.p[p.id] !== canon(linhaProc(p))) || DB.imoveis.some(m => SNAP.i[m.id] !== canon(linhaImv(m)))
    || Object.keys(SNAP.i).some(id => !DB.imoveis.some(m => String(m.id) === id)) || LISTAS.some(k => SNAP.c[k] && SNAP.c[k] !== canon(DB[k])) || novasOfertas().length > 0;
}
function save() { if (!SESS) return; _rev++; clearTimeout(_sync); _sync = setTimeout(salvaAgora, 300); }
/* devolve true (gravou), false (o servidor recusou e a alteração foi desfeita) ou null (sem internet, fica pendente) */
function salvaAgora() {
  clearTimeout(_sync); _sync = null;
  return (_salvando = _salvando.then(sincroniza).catch(e => { if (semRede(e)) { avisoRede(true); return null; } toast('Erro ao salvar: ' + e.message); return false; }));
}
const falha = (m, sess) => Object.assign(new Error(m), { recusa: true, sess });
const checa = r => { if (r.error) throw semRede(r.error) ? r.error : falha(r.error.message, /jwt|permission denied/i.test(r.error.message)); return r.data; };
/* relê a linha, junta e grava; "atualizado" garante que ninguém gravou entre a leitura e a gravação */
async function gravaLinha(tab, id, base, linha, aplica) {
  for (let n = 0; n < 4; n++) {
    const meu = copia(linha()), lido = checa(await SB.from(tab).select('*').eq('id', id).maybeSingle());
    if (!lido) throw falha('esse registro não está mais disponível para você', true);
    const deles = { id, corretor: lido.corretor || '', dados: lido.dados }; if (tab === 'processos') deles.liberado_para = lido.liberado_para || '';
    const final = juntaLinha(base, meu, deles), carga = { ...final }; delete carga.id;
    if (tab === 'processos') carga.atualizado = new Date().toISOString();
    let q = SB.from(tab).update(carga).eq('id', id);
    if (tab === 'processos') q = lido.atualizado ? q.eq('atualizado', lido.atualizado) : q.is('atualizado', null);
    if (checa(await q.select('id')).length) return aplica(meu, final);
  }
  throw falha('não foi possível gravar agora, tente de novo', true);
}
async function sincroniza() {
  if (!SESS) return true;
  const recusas = []; let rede = false, sess = false;
  const tenta = async (fn, desfaz) => {
    try { await fn(); } catch (e) { if (semRede(e)) { rede = true; return; } if (!e.recusa) throw e; recusas.push(e.message); sess = sess || e.sess; desfaz(); }
  };
  for (const [lista, tab, linha, volta, sn, manter] of [[DB.processos, 'processos', linhaProc, doProc, SNAP.p, ['interesses']], [DB.imoveis, 'imoveis', linhaImv, doImv, SNAP.i, []]]) {
    for (const o of lista.slice()) {
      if (sn[o.id] === canon(linha(o))) continue;
      const base = sn[o.id] && JSON.parse(sn[o.id]);
      await tenta(async () => {
        if (!base) { const r = copia(linha(o)); checa(await SB.from(tab).upsert(tab === 'processos' ? { ...r, atualizado: new Date().toISOString() } : r)); sn[o.id] = canon(r); return; }
        await gravaLinha(tab, o.id, base, () => linha(o), (meu, final) => { const agora = juntaLinha(meu, copia(linha(o)), final); repoe(o, volta(agora), manter); sn[o.id] = canon(final); });
      }, () => { if (base) repoe(o, volta(base), manter); else { const i = lista.indexOf(o); if (i >= 0) lista.splice(i, 1); } });
    }
  }
  for (const id of Object.keys(SNAP.i)) if (!DB.imoveis.some(m => String(m.id) === id)) {
    await tenta(async () => { if (!checa(await SB.from('imoveis').delete().eq('id', +id).select('id')).length) throw falha('o imóvel não pôde ser excluído', true); delete SNAP.i[id]; },
      () => DB.imoveis.push(doImv(JSON.parse(SNAP.i[id]))));
  }
  for (const k of LISTAS) {
    if (!SNAP.c[k] || SNAP.c[k] === canon(DB[k])) continue;
    const base = JSON.parse(SNAP.c[k]);
    await tenta(async () => {
      const lido = checa(await SB.from('colecoes').select('dados').eq('chave', k).maybeSingle());
      if (!lido) throw falha('sem acesso a ' + k, true);
      const meu = copia(DB[k]), final = juntaLista(k, base, meu, lido.dados, recusas);
      if (!igual(final, lido.dados) && !checa(await SB.from('colecoes').update({ dados: final }).eq('chave', k).select('chave')).length) throw falha('sem permissão para gravar ' + k, true);
      const agora = juntaLista(k, meu, copia(DB[k]), final); repoeLista(DB[k], agora); SNAP.c[k] = canon(final);
    }, () => repoeLista(DB[k], base));
  }
  for (const [p, i] of novasOfertas()) {
    await tenta(async () => {
      const ja = checa(await SB.from('interesses').select('id').eq('processo_id', p.id).eq('corretor', i.corretor));
      if (ja.length) { i._sid = ja[0].id; return; }
      const { _sid, corretor, ...dados } = i;
      i._sid = checa(await SB.from('interesses').insert({ processo_id: p.id, corretor, dados }).select('id').single()).id;
    }, () => { p.interesses = p.interesses.filter(x => x !== i); });
  }
  avisoRede(rede);
  if (recusas.length) {
    if (sess && await sessaoAcabou()) return false;
    toast('Não foi gravado: ' + recusas[0]); if (!$('.modal-bg')) route(); return false;
  }
  return rede ? null : true;
}
function avisoRede(on) {
  let a = $('#semrede');
  if (!on) { if (a) a.remove(); return; }
  if (!a) { a = document.createElement('div'); a.id = 'semrede'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
  a.textContent = 'Sem internet. O que você fez ainda não foi salvo, não feche o app.';
}
/* ---------- fim de sessão ---------- */
const FIM = { 'sem sessão': 'Sua sessão terminou. Entre de novo.', desativado: 'Seu acesso está desativado. Fale com o administrador.', 'outro perfil': 'Este app é só para corretores.' };
async function sessaoAcabou() { try { await quemSou(); return false; } catch (e) { return FIM[e.message] ? (encerra(FIM[e.message]), true) : false; } }
function encerra(msg) {
  SB.auth.signOut({ scope: 'local' }).catch(() => { });
  try { localStorage.removeItem('imov365_corretor_auth'); } catch (e) { }
  clearTimeout(_sync); _sync = null; SESS = null; DB = baseVazia(); POOL = {}; SNAP = { p: {}, i: {}, c: {} };
  avisoRede(false); closeModal(); if (location.hash === '#/entrar') route(); else go('entrar');
  if (msg) toast(msg);
}
async function sair() {
  await salvaAgora();
  if (!SESS || (pendente() && !confirm('Há alterações que ainda não foram salvas por falta de internet. Sair mesmo assim e perder essas alterações?'))) return;
  encerra();
}
/* volta para a aba ou para a internet: primeiro grava o que está pendente, depois busca o que os outros mudaram */
let _atualizando = false;
async function atualiza() {
  if (document.hidden || !SESS || _atualizando) return;
  _atualizando = true;
  try {
    await salvaAgora();
    if (!SESS || $('.modal-bg') || pendente() || !await carrega(true)) return;
    const f = ['#fc', '#fb'].map(s => $(s) && $(s).value), chip = $('#fs .on') && $('#fs .on').dataset.st, y = window.scrollY;
    route();
    ['#fc', '#fb'].forEach((s, i) => { const el = $(s); if (el && f[i]) { el.value = f[i]; if (el.selectedIndex < 0) el.value = ''; el.onchange(); } });
    if (chip) { const c = $(`#fs [data-st="${chip}"]`); if (c) c.click(); }
    window.scrollTo(0, y);
  } catch (e) { if (FIM[e.message]) encerra(FIM[e.message]); }
  finally { _atualizando = false; }
}
document.addEventListener('visibilitychange', atualiza);
window.addEventListener('online', atualiza);
setInterval(() => { if ($('#semrede') && SESS) salvaAgora(); }, 15000);
window.addEventListener('beforeunload', e => { if (SESS && pendente()) { e.preventDefault(); e.returnValue = ''; } });
function aplicaMarca() { document.documentElement.style.setProperty('--accent', DB.config.cor || '#f07a28'); }

/* ---------- regras ---------- */
const prazo = p => addDias(p.entrouFase, FASES[p.fase].sla);
const atrasado = p => hoje() > prazo(p);
const pendencias = p => DOCS_PADRAO.filter(d => !p.docs[d]);
const proc = id => DB.processos.find(p => p.id === +id) || (DB.oport || []).find(p => p.id === +id);
function novoProcesso(v) {
  const id = ++DB.seq.processo; const docs = {}; DOCS_PADRAO.forEach(d => docs[d] = false);
  const p = {
    id, cliente: v.cliente, cpf: v.cpf || '', telefone: v.telefone || '', banco: v.banco || 'Caixa', modalidade: v.modalidade || 'MCMV Faixa 2',
    valorImovel: +v.valorImovel || 0, financiamento: +v.financiamento || 0, renda: +v.renda || 0, fase: 0, entrouFase: hoje(),
    responsavel: v.responsavel || RESPONSAVEIS[id % RESPONSAVEIS.length], corretor: v.corretor || '', imobiliaria: v.corretor === SESS.nome ? SESS.imobiliaria : '',
    empreendimento: v.empreendimento || '', unidade: v.unidade || '', cidade: v.cidade || '', bairro: v.bairro || '', docs, criado: hoje(),
    historico: [{ data: hoje(), txt: v.origem || 'Processo aberto', por: SESS.nome }]
  };
  DB.processos.push(p); save(); return p;
}
const precoUnidade = (e, cod) => {
  const andar = +cod.split('-')[1].slice(0, -2) || 1;
  const camp = DB.campanhas.find(c => c.empreendimento === e.id && c.status === 'Ativa' && c.desconto > 0);
  const base = e.precoBase * (1 + 0.008 * (andar - 1));
  return { cheio: base, final: camp ? base * (1 - camp.desconto / 100) : base, camp };
};

/* ---------- perfis ---------- */
const MENU = [['painel', 'Painel', 'chart'], ['mapa', 'Mapa de oportunidades', 'pin'], ['clientes', 'Meus clientes', 'users'], ['imoveis', 'Imóveis', 'home'], ['propostas', 'Propostas', 'doc'], ['empreendimentos', 'Empreendimentos', 'building'], ['reservas', 'Reservas', 'key']];
/* barra de baixo no celular: as telas mais usadas; o resto fica em "Mais" */
const BARRA = [['painel', 'Painel', 'chart'], ['mapa', 'Mapa', 'pin'], ['clientes', 'Clientes', 'users'], ['imoveis', 'Imóveis', 'home']];

/* ---------- modal e aviso ---------- */
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function closeModal() { $$('.modal-bg').forEach(m => m.remove()); }
function modal(titulo, corpo, botoes = [], wide = false) {
  closeModal();
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal ${wide ? 'wide' : ''}"><div class="mh"><h3>${h(titulo)}</h3><button aria-label="Fechar">×</button></div><div class="mb">${corpo}</div>${botoes.length ? '<div class="mf"></div>' : ''}</div>`;
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeModal(); });
  $('.mh button', bg).onclick = closeModal;
  const mf = $('.mf', bg);
  botoes.forEach(b => { const el = document.createElement('button'); el.className = 'btn ' + (b.cls || ''); el.innerHTML = b.t; el.onclick = () => b.fn(bg); mf.appendChild(el); });
  document.body.appendChild(bg);
  const f = $('input,select,textarea', bg); if (f) f.focus();
  return bg;
}
function campo(f) {
  const v = f.v ?? '';
  const req = f.req ? ' <span class="req">*</span>' : '';
  let inp;
  if (f.t === 'select') inp = `<select class="inp" id="f_${f.k}" name="${f.k}">${f.o.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${h(val)}" ${String(val) === String(v) ? 'selected' : ''}>${h(lab)}</option>`; }).join('')}</select>`;
  else if (f.t === 'textarea') inp = `<textarea class="inp" id="f_${f.k}" name="${f.k}">${h(v)}</textarea>`;
  else inp = `<input class="inp" id="f_${f.k}" name="${f.k}" type="${f.t || 'text'}" value="${h(v)}" ${f.ph ? `placeholder="${h(f.ph)}"` : ''} ${f.t === 'number' ? 'step="any" min="0"' : ''}>`;
  return `<div class="field"><label for="f_${f.k}">${h(f.l)}${req}</label>${inp}</div>`;
}
function formModal(titulo, campos, onSave, extra = []) {
  let html = '', buf = [];
  campos.forEach(f => { if (f.half) { buf.push(campo(f)); if (buf.length === 2) { html += `<div class="frow">${buf.join('')}</div>`; buf = []; } } else { if (buf.length) { html += `<div class="frow">${buf.join('')}</div>`; buf = []; } html += campo(f); } });
  if (buf.length) html += `<div class="frow">${buf.join('')}</div>`;
  html += '<div class="erro"></div>';
  return modal(titulo, html, [...extra, { t: 'Cancelar', cls: 'ghost', fn: closeModal }, { t: 'Salvar', fn: async bg => {
    const v = {}, er = $('.erro', bg), bt = $('.mf .btn:last-child', bg); campos.forEach(f => { const el = $(`[name="${f.k}"]`, bg); v[f.k] = f.t === 'number' ? (el.value === '' ? '' : +el.value) : el.value.trim(); });
    const falta = campos.find(f => f.req && (v[f.k] === '' || v[f.k] == null));
    if (falta) { er.textContent = 'Preencha: ' + falta.l; return; }
    er.textContent = ''; bt.disabled = true;
    try { if (await onSave(v) !== false) { if (bg.isConnected) closeModal(); } else if (!er.textContent) er.textContent = 'Não foi gravado. Confira e tente de novo.'; }
    catch (e) { er.textContent = e.message; }
    bt.disabled = false;
  } }]);
}

/* ---------- roteador ---------- */
const app = document.getElementById('root');
function go(r) { location.hash = '#/' + r; }
function route() {
  closeModal();
  const p = location.hash.replace(/^#\/?/, '').split('/');
  if (p[0] === 'app') return SESS ? telaApp(p[1] || 'painel', p[2]) : go('entrar');
  if (p[0] === 'cadastro') return telaCadastro();
  if (SESS) return go('app/painel');
  if (p[0] !== 'entrar') return go('entrar');
  telaEntrada();
}
window.addEventListener('hashchange', route);

/* ---------- entrada e pedido de acesso ---------- */
function telaEntrada() {
  document.title = 'Entrar | IMOV365 Corretor';
  app.innerHTML = `<div class="ent"><div class="ent-lado">${logo(40, true)}
      <div><h1>O cliente com crédito aprovado chega até você.</h1>
      <ul><li>${ic('pin')}Mapa de clientes perto dos seus imóveis</li><li>${ic('home')}Ofereça o seu imóvel e receba o contato</li><li>${ic('users')}Acompanhe o crédito de cada cliente</li></ul></div></div>
    <div class="ent-form"><div class="gate-box"><div class="kicker">Área do corretor</div><h2>Entrar</h2>
    <form id="fl" autocomplete="on">
      <div class="field"><label for="em">E-mail</label><input class="inp" id="em" name="email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="se">Senha</label><input class="inp" id="se" name="senha" type="password" autocomplete="current-password" required></div>
      <div class="erro" id="err" role="alert"></div>
      <button class="btn full accent">Entrar</button>
    </form>
    <p class="s-form-ja">Esqueceu a senha? Fale com o administrador.</p>
    <p class="s-form-ja">Ainda não tem acesso? <a href="#/cadastro">Peça o seu</a></p></div></div></div>`;
  $('#fl').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), em = String(f.get('email')).trim().toLowerCase(), se = String(f.get('senha'));
    const bt = $('#fl button'), err = $('#err'); bt.disabled = true; err.textContent = '';
    const desat = 'Seu acesso está desativado. Fale com o administrador.';
    const { error } = await SB.auth.signInWithPassword({ email: em, password: se });
    if (error) { bt.disabled = false; err.textContent = /banned/i.test(error.message) ? desat : /invalid/i.test(error.message) ? 'E-mail ou senha inválidos.' : 'Não foi possível entrar: ' + error.message; return; }
    try { await carrega(); } catch (x) {
      await SB.auth.signOut({ scope: 'local' }); SESS = null; bt.disabled = false;
      if (x.message === 'outro perfil') err.innerHTML = 'Este app é só para corretores. O seu acesso é pelo <a href="https://imov365.com.br/#/entrar">imov365.com.br</a>.';
      else err.textContent = x.message === 'desativado' ? desat : 'Não foi possível carregar seus dados: ' + x.message;
      return;
    }
    aplicaMarca(); go('app/painel');
  };
}
/* o pedido cai no HUB do IMOV365, onde o administrador aprova */
function telaCadastro() {
  document.title = 'Pedir acesso | IMOV365 Corretor';
  app.innerHTML = `<div class="site s-form-pg"><div class="s-wrap cad">
    <a href="#/entrar" class="s-voltar">${ic('back')} Voltar para a entrada</a>
    <div class="s-form-card" id="sfc"><h2>Peça o seu acesso de corretor</h2><p class="muted">A equipe do IMOV365 confere o pedido e envia o seu acesso por e-mail ou WhatsApp.</p>
      <form id="fcad" novalidate>
        <div class="field"><label for="c_nome">Nome completo <span class="req">*</span></label><input class="inp" id="c_nome" name="nome" autocomplete="name" maxlength="120"></div>
        <div class="frow"><div class="field"><label for="c_email">E-mail <span class="req">*</span></label><input class="inp" id="c_email" name="email" type="email" autocomplete="email" maxlength="160"></div>
          <div class="field"><label for="c_telefone">WhatsApp <span class="req">*</span></label><input class="inp" id="c_telefone" name="telefone" type="tel" autocomplete="tel" maxlength="30" placeholder="(67) 90000-0000"></div></div>
        <div class="frow"><div class="field"><label for="c_empresa">Imobiliária (se tiver)</label><input class="inp" id="c_empresa" name="empresa" autocomplete="organization" maxlength="160"></div>
          <div class="field"><label for="c_documento">CRECI</label><input class="inp" id="c_documento" name="documento" maxlength="40"></div></div>
        <div class="field"><label for="c_cidade">Cidade <span class="req">*</span></label><input class="inp" id="c_cidade" name="cidade" autocomplete="address-level2" maxlength="80" placeholder="Campo Grande, MS"></div>
        <div class="field"><label for="c_mensagem">Conte um pouco sobre você (opcional)</label><textarea class="inp" id="c_mensagem" name="mensagem" maxlength="1000" rows="3"></textarea></div>
        <input class="s-hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="s-ok"><input type="checkbox" name="lgpd"> Autorizo o IMOV365 a usar estes dados para analisar o meu cadastro e entrar em contato.</label>
        <div class="erro" id="cerr" role="alert"></div>
        <button class="s-btn s-btn-cor s-btn-lg full" id="cbt">Enviar pedido de acesso</button>
      </form></div></div></div>`;
  window.scrollTo(0, 0);
  $('#fcad').onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target)), err = $('#cerr'), bt = $('#cbt');
    const v = k => String(f[k] || '').trim();
    const falta = v('nome').length < 3 ? 'o nome completo' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email')) ? 'um e-mail válido' : v('telefone').replace(/\D/g, '').length < 10 ? 'o WhatsApp com DDD' : !v('cidade') ? 'a cidade' : !f.lgpd ? 'a autorização de contato' : '';
    if (falta) { err.textContent = 'Preencha ' + falta + '.'; return; }
    if (!v('site')) {
      bt.disabled = true; bt.textContent = 'Enviando…'; err.textContent = '';
      const { error } = await SB.from('pedidos_cadastro').insert({ perfil: 'imob', nome: v('nome'), email: v('email').toLowerCase(), telefone: v('telefone'), empresa: v('empresa'), documento: v('documento'), cidade: v('cidade'), mensagem: v('mensagem') });
      if (error) { bt.disabled = false; bt.textContent = 'Enviar pedido de acesso'; err.textContent = 'Não foi possível enviar agora. Tente de novo em instantes.'; return; }
    }
    $('#sfc').innerHTML = `<div class="s-feito"><div class="s-feito-ico">${ic('check')}</div><h2>Pedido enviado, ${h(v('nome').split(' ')[0])}!</h2>
      <p>Assim que for aprovado, você recebe o e-mail e a senha para entrar.</p><div class="s-feito-acts"><a class="s-btn s-btn-ghost" href="#/entrar">Voltar para a entrada</a></div></div>`;
    window.scrollTo(0, 0);
  };
}

/* ---------- casca do app ---------- */
function telaApp(view, arg) {
  const fn = VIEWS.imob[view] || VIEWS.comum[view];
  if (!fn) return go('app/painel');
  const r = fn(arg) || {};
  document.title = (r.t || 'Painel') + ' | IMOV365 Corretor';
  const ativo = { processo: 'clientes', espelho: 'empreendimentos', oferta: 'mapa' }[view] || view;
  const item = ([k, n, i]) => `<a href="#/app/${k}" class="${k === ativo ? 'on' : ''}">${ic(i)}<span>${n}</span></a>`;
  app.innerHTML = `<div class="app">
    <aside class="side" id="side"><div class="brand">${logo(30, true)}<div class="who">Corretor</div></div>
      <nav>${MENU.map(item).join('')}</nav>
      <div class="foot"><b>${h(SESS.nome)}</b><span class="muted" style="color:#8fa5bb">${h(SESS.email)}</span><br><button id="sair">${ic('logout')} Sair</button></div></aside>
    <div class="main"><header class="top">
      <div><h1>${h(r.t || '')}</h1>${r.s ? `<div class="sub">${r.s}</div>` : ''}</div><div class="actions" id="acts">${r.a || ''}</div></header>
      <section class="view" id="view">${r.html || ''}</section></div>
    <nav class="barra">${BARRA.map(item).join('')}<button id="mais" class="${BARRA.some(b => b[0] === ativo) ? '' : 'on'}">${ic('menu')}<span>Mais</span></button></nav></div>`;
  $('#sair').onclick = () => sair();
  $('#mais').onclick = e => { e.stopPropagation(); $('#side').classList.toggle('open'); };
  $('.main').onclick = () => $('#side').classList.remove('open');
  $$('#side nav a').forEach(a => a.addEventListener('click', () => $('#side').classList.remove('open')));
  if (r.after) r.after($('#view'));
  divisorias();
  window.scrollTo(0, 0);
}
const rerender = () => route();

/* ---------- pedaços reaproveitados ---------- */
const kpi = (lab, val, foot, icn, alerta) => `<div class="card kpi ${alerta ? 'alert' : ''}"><div class="lab">${ic(icn)}${lab}</div><div class="val">${val}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
const tagFase = p => `<span class="tag ${p.fase >= 6 ? 'ok' : p.fase >= 3 ? 'info' : ''}">${FASES[p.fase].n}</span>`;
const barra = (pct, cor) => `<div class="track" style="height:8px;background:#eef1f5;border-radius:99px;overflow:hidden;min-width:90px"><div style="height:100%;width:${Math.max(0, Math.min(100, pct))}%;background:${cor || 'var(--navy2)'};border-radius:99px"></div></div>`;
const progresso = p => Math.round((p.fase + 1) / FASES.length * 100);
function steps(p) {
  return `<div class="steps">${FASES.map((f, i) => `<div class="step ${i < p.fase ? 'done' : i === p.fase ? 'now' : ''}"><div class="bar"></div>${f.n}</div>`).join('')}</div>`;
}
function kanbanDnD(root, onDrop) {
  $$('.kc', root).forEach(c => {
    c.draggable = true;
    c.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', c.dataset.id); c.classList.add('dragging'); });
    c.addEventListener('dragend', () => c.classList.remove('dragging'));
  });
  $$('.col', root).forEach(col => {
    col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
    col.addEventListener('dragleave', () => col.classList.remove('over'));
    col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('over'); const id = +e.dataTransfer.getData('text/plain'); if (id) onDrop(id, +col.dataset.col); });
  });
}
/* ---------- mapa de oportunidades ---------- */
const CIDADES_MS = { 'Campo Grande': [-20.4697, -54.6201], 'Dourados': [-22.2211, -54.8056], 'Três Lagoas': [-20.7849, -51.7007], 'Corumbá': [-19.0078, -57.6547], 'Ponta Porã': [-22.5361, -55.7256] };
/* coordenadas aproximadas do bairro (o pino marca a região desejada, nunca o endereço do cliente) */
const BAIRROS_MS = [
  ['Campo Grande', 'Centro', -20.4628, -54.6156], ['Campo Grande', 'Jardim dos Estados', -20.4590, -54.6010], ['Campo Grande', 'Tiradentes', -20.4750, -54.5660],
  ['Dourados', 'Centro', -22.2230, -54.8060], ['Campo Grande', 'Carandá', -20.4370, -54.5880], ['Três Lagoas', 'Centro', -20.7880, -51.7030],
  ['Campo Grande', 'Nova Lima', -20.3960, -54.6020], ['Corumbá', 'Centro', -19.0090, -57.6520], ['Campo Grande', 'Aero Rancho', -20.5180, -54.6570],
  ['Ponta Porã', 'Centro', -22.5360, -55.7250], ['Campo Grande', 'Coronel Antonino', -20.4240, -54.6200], ['Dourados', 'Jardim Água Boa', -22.2440, -54.8280],
  ['Três Lagoas', 'Vila Nova', -20.7700, -51.6900]
];
function localDe(p) {
  const j = n => (((p.id * n) % 9) - 4) * 0.0018;
  if (p.cidade && CIDADES_MS[p.cidade]) {
    const b = BAIRROS_MS.find(x => x[0] === p.cidade && x[1].toLowerCase() === String(p.bairro || '').trim().toLowerCase());
    const c = b ? [b[2], b[3]] : CIDADES_MS[p.cidade];
    return { cidade: p.cidade, bairro: (p.bairro || '').trim() || 'Bairro não informado', lat: c[0] + j(7), lng: c[1] + j(13) };
  }
  if (p.id > 1013) return { cidade: 'Local não informado', bairro: '', lat: null, lng: null };
  /* só os 13 clientes de exemplo (1001 a 1013) têm bairro ilustrativo */
  const b = BAIRROS_MS[p.id % BAIRROS_MS.length];
  return { cidade: b[0], bairro: b[1], lat: b[2] + j(7), lng: b[3] + j(13) };
}
const statusOp = p => p.fase >= 7 ? 'Contratado' : p.fase >= 3 ? 'Aprovado' : 'Em análise';
const milhar = v => v >= 1e6 ? 'R$ ' + (v / 1e6).toFixed(1).replace('.', ',') + ' mi' : 'R$ ' + Math.round(v / 1000) + ' mil';
let _leaflet;
function carregaLeaflet() {
  if (window.L) return Promise.resolve();
  return _leaflet || (_leaflet = new Promise((ok, ko) => {
    let n = 0; const um = () => { if (++n === 2) ok(); }, erro = () => { _leaflet = null; ko(); };
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; c.onload = um; c.onerror = erro; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = um; s.onerror = erro; document.head.appendChild(s);
  }));
}
const meusClientes = () => SESS.admin ? DB.processos.filter(p => p.corretor) : DB.processos.filter(p => liberadoPara(p, SESS.nome));
/* a lista de propostas é uma só no banco; cada corretor vê e mexe só nas dele */
const minhasPropostas = () => DB.propostas.filter(p => SESS.admin || p.corretor === SESS.nome);
function listaReservas(todas) {
  const rows = [];
  DB.empreendimentos.forEach(e => Object.entries(e.unidades).forEach(([cod, u]) => {
    if (u.status === 'reservado' && (todas || u.corretor === SESS.nome)) rows.push({ e, cod, u });
  }));
  rows.sort((a, b) => (a.u.ate || '').localeCompare(b.u.ate || ''));
  return rows;
}

/* =================================================================
   TELAS
   ================================================================= */
/* ---------- tela do mapa: completa (correspondente) ou anônima (corretor) ----------
   No modo corretor nunca vão para o HTML: nome, CPF, telefone, banco nem o link do processo,
   a não ser que o administrador tenha liberado o cliente para aquele corretor (ou que o cliente já seja dele). */
/* carteira do corretor: imóveis dele + os da imobiliária sem dono; vendido não entra */
const normTxt = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
/* imóveis do corretor que ele pode oferecer a um cliente: disponíveis e no MESMO bairro e cidade que o cliente procura */
const imoveisNoBairro = (nome, cidade, bairro) => carteiraDe(nome).filter(m => m.status === 'Disponível' && normTxt(m.cidade) === normTxt(cidade) && normTxt(m.bairro) === normTxt(bairro));
let preImovel = null; /* bairro e cidade para abrir o cadastro de imóvel já preenchido, vindo do mapa */
const carteiraDe = nome => DB.imoveis.filter(m => m.status !== 'Vendido' && (!m.corretor || m.corretor === nome));
const linkOferta = (p, i) => '#/app/oferta/' + p.id + '.' + i;
const resumoImovel = m => `${h(m.titulo)} · ${h(m.bairro || '')}${m.cidade ? ', ' + h(m.cidade) : ''} · ${brl(m.valor)}`;
const liberadoPara = (p, nome) => !!nome && (p.liberadoPara === nome || p.corretor === nome);
function corretoresConhecidos() {
  const n = new Set();
  DB.usuarios.filter(u => u.perfil === 'imob').forEach(u => n.add(u.nome));
  DB.processos.forEach(p => { if (p.corretor) n.add(p.corretor); (p.interesses || []).forEach(i => n.add(i.corretor)); });
  return [...n].sort();
}
function telaMapa(anonimo) {
  const eu = SESS.nome;
  const ps = DB.processos.concat(DB.oport || []).map(p => ({ p, ...localDe(p), st: statusOp(p) }));
  const cidades = [...new Set(ps.map(x => x.cidade))].sort();
  const sts = ['Em análise', 'Aprovado', 'Contratado'];
  const cls = st => st === 'Em análise' ? 'an' : st === 'Aprovado' ? 'ap' : 'ct';
  return {
    t: 'Mapa de oportunidades',
    s: anonimo ? 'Clientes com crédito em andamento perto de você. Nome e contato só aparecem depois que o administrador libera o cliente para você.'
      : 'Clientes no mapa com o valor do imóvel que podem comprar. O pino marca o bairro desejado, não o endereço.',
    html: `<div class="mapa-wrap"><div class="mapa-lado">
      <div class="mapa-filtros">
        <div class="field"><label for="fc">Cidade</label><select class="inp" id="fc"><option value="">Todas as cidades</option>${cidades.map(c => `<option>${h(c)}</option>`).join('')}</select></div>
        <div class="field"><label for="fb">Bairro</label><select class="inp" id="fb"></select></div>
        <div class="mchips" id="fs"><button class="mchip on" data-st="">Todos</button>${sts.map(x => `<button class="mchip" data-st="${x}">${x}</button>`).join('')}${anonimo ? '<button class="mchip" data-st="lib">Liberados para mim</button>' : ''}</div>
      </div>
      <div class="mapa-cont"><span>${anonimo ? 'Oportunidades anônimas' : 'Oportunidades'}</span><b id="fq">00</b></div><div class="msem" id="msem"></div>
      <div class="mapa-lista" id="fl2"></div></div>
      <div class="mapa-map"><div id="mapa"></div><div class="mapa-aviso" id="mav">Carregando o mapa…</div>
        <div class="mapa-leg">${sts.map(x => `<span><i class="st-${cls(x)}"></i>${x}</span>`).join('')}</div></div></div>`,
    after(v) {
      let map = null, camada = null, mks = {}, atual = [];
      const tg = st => `<span class="tag ${st === 'Aprovado' ? 'ok' : st === 'Contratado' ? 'info' : 'warn'}">${st}</span>`;
      const pino = x => `<div class="mpin st-${cls(x.st)}${anonimo && liberadoPara(x.p, eu) ? ' lib' : ''}"><b>${milhar(x.p.valorImovel)}</b><small>${x.st}</small></div>`;
      const pediu = p => (p.interesses || []).some(i => i.corretor === eu);
      /* bloco de ação/identificação de cada cliente, igual na lista e no balão do mapa */
      const quem = x => {
        const p = x.p;
        if (!anonimo) {
          const ofs = p.interesses || [];
          return `<div class="mquem"><b>${h(p.cliente)}</b> · ${h(p.telefone || 'sem telefone')} · ${h(p.banco)}</div>
            ${ofs.map((o, i) => `<div class="mint">${ic('home')}<span><b>${h(o.corretor)}</b> ${o.imovel ? `ofereceu <a href="${linkOferta(p, i)}">${resumoImovel(o.imovel)}</a>` : 'pediu este cliente'}</span></div>`).join('')}
            ${p.liberadoPara ? `<div class="mlib">Liberado para <b>${h(p.liberadoPara)}</b>${SESS.admin ? ` <a href="#" data-lib="${p.id}">trocar</a> · <a href="#" data-tirar="${p.id}">tirar</a>` : ''}</div>`
              : SESS.admin ? `<button class="btn sm" data-lib="${p.id}">${ic('key')} Liberar para corretor</button>` : ''}`;
        }
        if (liberadoPara(p, eu)) {
          const tel = (p.telefone || '').replace(/\D/g, '');
          return `<div class="mlib">${p.corretor === eu ? 'Seu cliente' : 'Liberado para você'}</div>
            <div class="mquem"><b>${h(p.cliente)}</b> · ${h(p.telefone || 'sem telefone')}</div>
            ${tel ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/55${tel}">${ic('chat')} WhatsApp</a>` : ''}`;
        }
        const minha = (p.interesses || []).find(i => i.corretor === eu);
        return minha ? `<div class="mint"><span>${minha.imovel ? `Você ofereceu <b>${resumoImovel(minha.imovel)}</b>. ` : ''}Aguardando o administrador liberar.</span></div>`
          : x.lat === null ? '<div class="muted">Sem cidade informada, ainda não dá para oferecer imóvel.</div>'
          : `<button class="btn ghost sm" data-int="${p.id}">${ic('home')} Tenho imóvel para este cliente</button>`;
      };
      const lugar = x => x.lat === null ? 'Local não informado' : h(x.bairro) + ' · ' + h(x.cidade);
      const pop = x => `<div class="mpop">${anonimo ? `<b>${h(x.bairro)} · ${h(x.cidade)}</b>` : `<b>${h(x.p.cliente)}</b><div>${h(x.bairro)} · ${h(x.cidade)}</div>`}
        <div>Imóvel até <b>${brl(x.p.valorImovel)}</b></div><div>Crédito ${brl(x.p.financiamento)}${anonimo ? '' : ' · ' + h(x.p.banco)}</div><div>Situação: ${x.st}</div>
        <div class="mpop-a">${quem(x)}</div>${anonimo ? '' : `<a href="#/app/processo/${x.p.id}">Abrir processo →</a>`}</div>`;
      const filtra = () => {
        const c = $('#fc', v).value, b = $('#fb', v).value, st = $('#fs .on', v).dataset.st;
        return ps.filter(x => (!c || x.cidade === c) && (!b || x.bairro === b) && (!st || (st === 'lib' ? liberadoPara(x.p, eu) : x.st === st)));
      };
      const bairros = () => {
        const c = $('#fc', v).value;
        $('#fb', v).innerHTML = '<option value="">' + (c ? 'Todos os bairros' : 'Selecione uma cidade') + '</option>' + (c ? [...new Set(ps.filter(x => x.cidade === c).map(x => x.bairro))].sort().map(b => `<option>${h(b)}</option>`).join('') : '');
        $('#fb', v).disabled = !c;
      };
      const desenha = (manter) => {
        const l = filtra(); $('#fq', v).textContent = String(l.length).padStart(2, '0');
        const fora = l.filter(x => x.lat === null).length; $('#msem', v).textContent = fora ? fora + (fora === 1 ? ' cliente sem cidade informada, só na lista' : ' clientes sem cidade informada, só na lista') : '';
        $('#fl2', v).innerHTML = l.length ? l.map(x => `<div class="mitem" data-id="${x.p.id}"><div class="mtop"><b>${lugar(x)}</b>${tg(x.st)}</div>
          ${anonimo ? `<div class="muted">${h(x.p.modalidade)}</div>` : ''}
          <div class="mval">${milhar(x.p.valorImovel)} <small>imóvel · crédito ${brl(x.p.financiamento)}</small></div>
          <div class="mquem-w">${quem(x)}</div>
          <div class="macts">${x.lat === null ? '' : `<button class="btn ghost sm" data-ver="${x.p.id}">${ic('pin')} Ver no mapa</button>`}${anonimo ? '' : `<a class="btn ghost sm" href="#/app/processo/${x.p.id}">Abrir processo</a>`}</div></div>`).join('')
          : `<div class="empty">${$('#fs .on', v).dataset.st === 'lib' ? 'Nenhum cliente liberado para você ainda.' : 'Nenhum cliente com esse filtro.'}</div>`;
        atual = l.filter(x => x.lat !== null);
        if (!map) return;
        if (!manter && atual.length) map.fitBounds(L.latLngBounds(atual.map(x => [x.lat, x.lng])).pad(.08), { maxZoom: 13, animate: false, padding: innerWidth < 821 ? [24, 24] : [36, 36] });
        pinta();
      };
      /* pinos que se encostariam na tela viram um pino de grupo (quantidade e total); clicar aproxima */
      const pinta = () => {
        camada.clearLayers(); mks = {};
        const gs = [];
        atual.forEach(x => {
          const pt = map.latLngToLayerPoint([x.lat, x.lng]);
          const g = gs.find(g => Math.abs(g.pt.x - pt.x) < 180 && Math.abs(g.pt.y - pt.y) < 60);
          if (g) g.xs.push(x); else gs.push({ pt, xs: [x] });
        });
        gs.forEach(({ xs }) => {
          if (xs.length === 1) { const x = xs[0]; mks[x.p.id] = L.marker([x.lat, x.lng], { icon: L.divIcon({ className: 'mpin-w', html: pino(x), iconSize: [112, 48], iconAnchor: [56, 56] }) }).bindPopup(() => pop(x), { offset: [0, -50], minWidth: 220 }).addTo(camada); return; }
          const lat = xs.reduce((a, x) => a + x.lat, 0) / xs.length, lng = xs.reduce((a, x) => a + x.lng, 0) / xs.length;
          const tot = xs.reduce((a, x) => a + x.p.valorImovel, 0), cids = [...new Set(xs.map(x => x.cidade))];
          const onde = cids.length === 1 ? cids[0] : cids.length === 2 ? cids.join(' e ') : cids.length + ' cidades';
          L.marker([lat, lng], { icon: L.divIcon({ className: 'mpin-w', html: `<div class="mpin st-grp"><b>${xs.length} clientes · ${milhar(tot)}</b><small>${h(onde)}</small></div>`, iconSize: [176, 48], iconAnchor: [88, 56] }) })
            .on('click', () => map.fitBounds(L.latLngBounds(xs.map(x => [x.lat, x.lng])), { maxZoom: 16, padding: [90, 90] })).addTo(camada);
          xs.forEach(x => mks[x.p.id] = { getLatLng: () => L.latLng(x.lat, x.lng) });
        });
      };
      const depois = async (msg) => { save(); if (map) map.closePopup(); const ok = await salvaAgora(); if (document.body.contains(v)) desenha(true); if (ok) toast(msg); return ok; };
      v.addEventListener('click', e => {
        const t = e.target.closest('[data-ver],[data-int],[data-lib],[data-tirar]'); if (!t) return;
        e.preventDefault();
        if (t.dataset.ver) {
          const id = t.dataset.ver, m = mks[id]; if (!m || !map) return;
          if (innerWidth < 821) $('#mapa', v).scrollIntoView({ behavior: 'smooth', block: 'center' });
          map.once('moveend', () => { const k = mks[id]; if (k && k.openPopup) k.openPopup(); });
          map.flyTo(m.getLatLng(), 16, { duration: .6 });
        } else if (t.dataset.int) {
          const p = proc(+t.dataset.int); if (!p || pediu(p)) return;
          if (map) map.closePopup();
          const x = ps.find(y => y.p.id === p.id); if (!x || x.lat === null) return;
          const base = imoveisNoBairro(eu, x.cidade, x.bairro);
          if (!base.length) return modal('Nenhum imóvel seu neste bairro', `<p>Você não tem imóvel <b>disponível</b> em <b>${h(x.bairro)}, ${h(x.cidade)}</b>, que é onde este cliente procura.</p><p class="muted">Cadastre o imóvel desse bairro na sua carteira e depois volte ao mapa para oferecer.</p>`,
            [{ t: 'Cancelar', cls: 'ghost', fn: closeModal }, { t: 'Cadastrar imóvel em ' + h(x.bairro), fn: () => { closeModal(); preImovel = { bairro: x.bairro, cidade: x.cidade, status: 'Disponível', volta: true }; go('app/imoveis'); } }]);
          const ord = base.slice().sort((a, b) => (a.valor > p.valorImovel) - (b.valor > p.valorImovel) || Math.abs(a.valor - p.valorImovel) - Math.abs(b.valor - p.valorImovel));
          const lab = m => `${m.titulo} · ${brl(m.valor)}${m.valor > p.valorImovel ? ' (acima do valor do cliente)' : ''}`;
          formModal(`Qual imóvel você tem? Cliente de até ${brl(p.valorImovel)} em ${x.bairro}, ${x.cidade}`, [
            { k: 'imovel', l: 'Seus imóveis disponíveis em ' + x.bairro, t: 'select', o: ord.map(m => [m.id, lab(m)]), v: ord[0].id, req: true },
            { k: 'obs', l: 'Recado para o administrador (opcional)', t: 'textarea' }
          ], vals => {
            const m = DB.imoveis.find(i => i.id === +vals.imovel); if (!m) return false;
            (p.interesses = p.interesses || []).push({ corretor: eu, data: hoje(), imovelId: m.id, obs: vals.obs || '',
              imovel: { titulo: m.titulo, bairro: m.bairro || '', cidade: m.cidade || '', valor: +m.valor || 0, quartos: m.quartos || '', area: m.area || '', status: m.status || '' } });
            p.historico.push({ data: hoje(), txt: 'Corretor ' + eu + ' ofereceu o imóvel ' + m.titulo + ' (' + brl(m.valor) + ') pelo mapa', por: eu });
            return depois('Imóvel enviado ao administrador');
          });
        } else if (t.dataset.tirar && SESS.admin) {
          const p = proc(+t.dataset.tirar); p.historico.push({ data: hoje(), txt: 'Liberação retirada de ' + p.liberadoPara, por: eu }); p.liberadoPara = '';
          depois('Liberação retirada');
        } else if (t.dataset.lib && SESS.admin) {
          if (map) map.closePopup();
          const p = proc(+t.dataset.lib), ints = (p.interesses || []).map(i => i.corretor);
          const ops = [...new Set([...ints, ...corretoresConhecidos()])];
          formModal('Liberar ' + p.cliente + ' para corretor', [{ k: 'corretor', l: 'Corretor', t: 'select', o: ops, v: p.liberadoPara || ints[0] || ops[0], req: true }], vals => {
            p.liberadoPara = vals.corretor; p.historico.push({ data: hoje(), txt: 'Cliente liberado no mapa para o corretor ' + vals.corretor, por: eu });
            depois('Cliente liberado para ' + vals.corretor);
          });
        }
      });
      $('#fc', v).onchange = () => { bairros(); desenha(); };
      $('#fb', v).onchange = () => desenha();
      $$('#fs .mchip', v).forEach(b => b.onclick = () => { $$('#fs .mchip', v).forEach(x => x.classList.toggle('on', x === b)); desenha(); });
      bairros(); desenha();
      carregaLeaflet().then(() => {
        if (!document.body.contains(v) || !$('#mapa', v)) return;
        $('#mav', v).remove();
        map = L.map($('#mapa', v), { scrollWheelZoom: true }).setView([-20.8, -54.6], 6);
        L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors · tiles by OpenStreetMap France', subdomains: 'abc', maxZoom: 18 }).addTo(map);
        camada = L.layerGroup().addTo(map); map.invalidateSize(); map.on('zoomend', pinta); desenha();
      }).catch(() => { const a = $('#mav', v); if (a) a.textContent = 'Não foi possível carregar o mapa. Confira a internet e abra a tela de novo.'; });
    }
  };
}

const VIEWS = {
  /* ---------- telas comuns aos perfis ---------- */
  comum: {
    oferta(arg) {
      const [pid, n] = String(arg || '').split('.'), p = proc(+pid), o = p && (p.interesses || [])[+n];
      if (!o) return { t: 'Oferta não encontrada', html: `<div class="card"><div class="empty">Essa oferta não existe mais. <a href="#/app/mapa">Voltar ao mapa</a></div></div>` };
      const m = DB.imoveis.find(i => i.id === o.imovelId) || o.imovel || {}, loc = localDe(p), cabe = (+m.valor || 0) <= p.valorImovel;
      const verCliente = SESS.perfil !== 'imob' || liberadoPara(p, SESS.nome);
      const lib = p.liberadoPara === o.corretor;
      return {
        t: 'Imóvel oferecido por ' + o.corretor, s: 'Oferta feita pelo Mapa de oportunidades em ' + fdata(o.data),
        a: `<a class="btn ghost" href="#/app/mapa">${ic('back')} Voltar ao mapa</a>${SESS.admin && !lib ? ` <button class="btn accent" id="libo">${ic('key')} Liberar cliente para ${h(o.corretor)}</button>` : ''}`,
        html: `<div class="grid g2">
          <div class="card"><div class="head"><h3>${ic('home')} Imóvel</h3>${m.status ? `<span class="tag ${m.status === 'Disponível' ? 'ok' : m.status === 'Vendido' ? 'bad' : 'warn'} r">${h(m.status)}</span>` : ''}</div>
            <div class="ofa-tit">${h(m.titulo || 'Imóvel removido da carteira')}</div>
            <div class="ofa-val">${brl(+m.valor || 0)}</div>
            <dl class="ofa-dl"><dt>Local</dt><dd>${h(m.bairro || '-')}, ${h(m.cidade || '-')}</dd><dt>Quartos</dt><dd>${h(String(m.quartos || '-'))}</dd><dt>Área</dt><dd>${m.area ? h(String(m.area)) + ' m²' : '-'}</dd><dt>Corretor</dt><dd>${h(o.corretor)}</dd></dl>
            ${o.obs ? `<div class="ofa-obs"><b>Recado do corretor</b><br>${h(o.obs)}</div>` : ''}</div>
          <div class="card"><div class="head"><h3>${ic('users')} Cliente</h3>${tagFase(p)}</div>
            ${verCliente ? `<div class="ofa-tit">${h(p.cliente)}</div>` : '<div class="muted">Cliente anônimo</div>'}
            <dl class="ofa-dl"><dt>Procura em</dt><dd>${h(loc.bairro)}, ${h(loc.cidade)}</dd><dt>Imóvel até</dt><dd>${brl(p.valorImovel)}</dd><dt>Crédito</dt><dd>${brl(p.financiamento)}</dd><dt>Situação</dt><dd>${statusOp(p)}</dd></dl>
            <div class="ofa-fit ${cabe ? 'ok' : 'bad'}">${cabe ? 'O imóvel cabe no valor do cliente' : 'O imóvel está ' + brl((+m.valor || 0) - p.valorImovel) + ' acima do valor do cliente'}</div>
            ${lib ? `<div class="mlib" style="margin-top:10px">Cliente já liberado para ${h(o.corretor)}</div>` : ''}
            ${SESS.perfil !== 'imob' ? `<a href="#/app/processo/${p.id}" style="display:inline-block;margin-top:10px">Abrir processo →</a>` : ''}</div></div>`,
        after() {
          const b = $('#libo'); if (!b) return;
          b.onclick = () => { p.liberadoPara = o.corretor; p.historico.push({ data: hoje(), txt: 'Cliente liberado para o corretor ' + o.corretor + ' pela oferta do imóvel ' + (m.titulo || ''), por: SESS.nome }); save(); toast('Cliente liberado para ' + o.corretor); rerender(); };
        }
      };
    },
    processo(id) {
      const p = proc(id); if (!p) return { t: 'Processo não encontrado', html: '<div class="empty">Processo não encontrado.</div>' };
      const pend = pendencias(p), late = atrasado(p), anota = SESS.admin || (p.corretor === SESS.nome && (!p.liberadoPara || p.liberadoPara === SESS.nome));
      return {
        t: p.cliente, s: `Processo #${p.id} · ${h(p.banco)} · ${h(p.modalidade)}`,
        a: `<a class="btn ghost" href="#/app/clientes">${ic('back')} Voltar</a>`,
        html: `<div class="card">${steps(p)}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${tagFase(p)}
            <span class="tag ${late ? 'bad' : 'ok'}">${ic('clock')} Prazo ${fdata(prazo(p))}${late ? ' · atrasado' : ''}</span>
            <span class="tag">Responsável: ${h(p.responsavel)}</span>${pend.length ? `<span class="tag warn">${pend.length} pendência(s)</span>` : '<span class="tag ok">Documentação completa</span>'}</div></div>
          <div class="grid g2 mt">
            <div class="card"><h3>Dados do processo</h3><dl class="dl">
              <dt>Cliente</dt><dd>${h(p.cliente)}</dd><dt>CPF</dt><dd>${h(p.cpf) || '—'}</dd><dt>Telefone</dt><dd>${h(p.telefone) || '—'}</dd>
              <dt>Banco</dt><dd>${h(p.banco)}</dd><dt>Modalidade</dt><dd>${h(p.modalidade)}</dd>
              <dt>Valor do imóvel</dt><dd>${brl(p.valorImovel)}</dd><dt>Financiamento</dt><dd>${brl(p.financiamento)}</dd>
              <dt>Entrada</dt><dd>${brl(p.valorImovel - p.financiamento)}</dd><dt>Renda familiar</dt><dd>${brl(p.renda)}</dd>
              <dt>Comprometimento</dt><dd>${p.renda ? Math.round(parcelaEstimada(p.financiamento) / p.renda * 100) + '% da renda' : '—'}</dd>
              <dt>Corretor</dt><dd>${h(p.corretor) || '—'} ${p.imobiliaria ? '<span class="muted">· ' + h(p.imobiliaria) + '</span>' : ''}</dd>
              <dt>Empreendimento</dt><dd>${h(p.empreendimento) || '—'} ${p.unidade ? '· ' + h(p.unidade) : ''}</dd>
            </dl></div>
            <div class="card"><div class="head"><h3>Documentos</h3><span class="r muted">${DOCS_PADRAO.length - pend.length}/${DOCS_PADRAO.length}</span></div>
              <div class="checklist">${DOCS_PADRAO.map(d => `<label><input type="checkbox" data-doc="${h(d)}" ${p.docs[d] ? 'checked' : ''} disabled> ${h(d)}</label>`).join('')}</div></div>
          </div>
          <div class="card mt"><div class="head"><h3>Histórico</h3>${anota ? `<button class="btn ghost sm r" id="nota">${ic('plus')} Observação</button>` : ''}</div>
            <ul class="hist">${p.historico.slice().reverse().map(x => `<li>${h(x.txt)}<small>${fdata(x.data)} · ${h(x.por)}</small></li>`).join('')}</ul></div>`,
        after(v) {
          const nt = $('#nota');
          if (nt) nt.onclick = () => formModal('Nova observação', [{ k: 'txt', l: 'Observação', t: 'textarea', req: true }], async vals => { p.historico.push({ data: hoje(), txt: vals.txt, por: SESS.nome }); save(); if (await salvaAgora() === false) return false; rerender(); });
        }
      };
    },
    espelho(id) {
      const e = DB.empreendimentos.find(x => x.id === +id); if (!e) return go('app/empreendimentos');
      const cont = { disponivel: 0, reservado: 0, vendido: 0, bloqueado: 0 };
      Object.values(e.unidades).forEach(u => cont[u.status]++);
      const camp = DB.campanhas.find(c => c.empreendimento === e.id && c.status === 'Ativa');
      const leg = [['disponivel', 'Disponível', 'var(--ok-soft)'], ['reservado', 'Reservado', 'var(--warn-soft)'], ['vendido', 'Vendido', '#e3e8ee'], ['bloqueado', 'Bloqueado', 'var(--bad-soft)']];
      return {
        t: e.nome, s: `${h(e.cidade)} · entrega ${h(e.entrega)} · ${Object.keys(e.unidades).length} unidades`,
        a: `<a class="btn ghost" href="#/app/empreendimentos">${ic('back')} Voltar</a>`,
        html: `${camp ? `<div class="card" style="border-color:var(--accent);background:var(--accent-soft);margin-bottom:16px;padding:12px 16px">${ic('tag')} <b>Campanha ativa:</b> ${h(camp.nome)}${camp.desconto ? ` · ${camp.desconto}% de desconto já aplicado nos preços` : ''} · até ${fdata(camp.fim)}</div>` : ''}
          <div class="legend">${leg.map(([k, n, c]) => `<span><i style="background:${c}"></i>${n} <b>${cont[k]}</b></span>`).join('')}</div>
          ${e.torres.map(t => `<div class="card tower"><h4>Torre ${h(t)}</h4><div class="floors" style="overflow-x:auto">${Array.from({ length: e.andares }, (_, i) => e.andares - i).map(a =>
            `<div class="floor"><span class="fl">${a}º andar</span>${Array.from({ length: e.porAndar }, (_, j) => { const cod = `${t}-${a}0${j + 1}`, u = e.unidades[cod]; return `<button class="un s-${u.status}" data-u="${cod}">${a}0${j + 1}<small>${u.status === 'disponivel' ? brl(precoUnidade(e, cod).final).replace('R$', '').trim() : u.status}</small></button>`; }).join('')}</div>`).join('')}</div></div>`).join('')}`,
        after(v) { $$('[data-u]', v).forEach(b => b.onclick = () => abrirUnidade(e, b.dataset.u)); }
      };
    }
  },

  imob: {
    mapa: () => telaMapa(true),
    painel() {
      const meus = meusClientes(), res = listaReservas(false);
      return {
        t: 'Painel', s: `Olá, ${h(SESS.nome.split(' ')[0])}. Acompanhe o crédito dos seus clientes em tempo real.`,
        a: `<button class="btn accent" id="ec">${ic('plus')} Enviar cliente ao correspondente</button>`,
        html: `<div class="grid g4">${kpi('Clientes em crédito', meus.length, 'processos com você', 'users')}${kpi('Crédito aprovado', meus.filter(p => p.fase >= 3).length, 'já passaram da análise', 'check')}${kpi('Propostas abertas', minhasPropostas().filter(p => p.status === 'Enviada').length, '', 'doc')}${kpi('Reservas ativas', res.length, 'unidades segurando', 'key')}</div>
          <div class="card mt"><div class="head"><h3>Andamento dos meus clientes</h3><a class="r" href="#/app/clientes" style="font-size:13px">Ver todos</a></div>
            <div class="tbl-wrap" style="border:0"><table><tbody>${meus.map(p => `<tr class="click" data-p="${p.id}"><td><b>${h(p.cliente)}</b><br><span class="muted" style="font-size:12px">${h(p.banco)} · ${brl(p.financiamento)}</span></td><td>${tagFase(p)}</td><td style="width:30%">${barra(progresso(p), p.fase >= 6 ? 'var(--ok)' : 'var(--navy2)')}</td><td class="num muted">${progresso(p)}%</td></tr>`).join('') || '<tr><td class="empty">Nenhum cliente ainda.</td></tr>'}</tbody></table></div></div>`,
        after(v) { $$('[data-p]', v).forEach(r => r.onclick = () => go('app/processo/' + r.dataset.p)); $('#ec').onclick = enviarCliente; }
      };
    },
    clientes() {
      const lista = meusClientes();
      return {
        t: 'Meus clientes', s: 'Fase do crédito de cada cliente seu, sem precisar ligar para o correspondente.',
        a: `<button class="btn accent" id="ec">${ic('plus')} Enviar cliente</button>`,
        html: `<div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th>Corretor</th><th>Banco</th><th>Fase</th><th>Andamento</th><th class="num">Pendências</th></tr></thead><tbody>
          ${lista.map(p => `<tr class="click" data-p="${p.id}"><td><b>${h(p.cliente)}</b><br><span class="muted" style="font-size:12px">#${p.id} · ${brl(p.financiamento)}</span></td><td>${h(p.corretor)}</td><td>${h(p.banco)}</td><td>${tagFase(p)}</td><td>${barra(progresso(p), p.fase >= 6 ? 'var(--ok)' : 'var(--navy2)')}</td><td class="num">${pendencias(p).length ? `<span class="tag warn">${pendencias(p).length}</span>` : '<span class="tag ok">ok</span>'}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Nenhum cliente ainda. Envie o primeiro pelo botão acima.</td></tr>'}</tbody></table></div>`,
        after(v) { $$('[data-p]', v).forEach(r => r.onclick = () => go('app/processo/' + r.dataset.p)); $('#ec').onclick = enviarCliente; }
      };
    },
    imoveis() {
      const campos = (m = {}) => [{ k: 'titulo', l: 'Título', req: true, v: m.titulo }, { k: 'bairro', l: 'Bairro', v: m.bairro, half: true }, { k: 'cidade', l: 'Cidade', v: m.cidade || 'Campo Grande', half: true }, { k: 'valor', l: 'Valor (R$)', t: 'number', req: true, v: m.valor, half: true }, { k: 'status', l: 'Situação', t: 'select', o: ['Disponível', 'Em proposta', 'Vendido'], v: m.status, half: true }, { k: 'quartos', l: 'Quartos', t: 'number', v: m.quartos, half: true }, { k: 'area', l: 'Área (m²)', t: 'number', v: m.area, half: true }];
      return {
        t: 'Imóveis', s: `${DB.imoveis.length} imóveis na carteira`,
        a: `<button class="btn accent" id="ni">${ic('plus')} Novo imóvel</button>`,
        html: `<div class="grid g3">${DB.imoveis.map(m => `<div class="card imv click" data-i="${m.id}" style="cursor:pointer"><div class="ph"><span class="tag ${m.status === 'Disponível' ? 'ok' : m.status === 'Vendido' ? '' : 'warn'}">${h(m.status)}</span></div>
          <div class="bd"><b>${h(m.titulo)}</b><div class="pr">${brl(m.valor)}</div><div class="muted" style="font-size:13px">${h(m.bairro)}, ${h(m.cidade)} · ${num(m.quartos)} quartos · ${num(m.area)} m²</div></div></div>`).join('')}</div>`,
        after(v) {
          const novo = (pre = {}) => formModal(pre.bairro ? 'Novo imóvel em ' + pre.bairro : 'Novo imóvel', campos(pre), vals => {
            DB.imoveis.push({ id: ++DB.seq.imovel, ...vals, corretor: SESS.perfil === 'imob' ? SESS.nome : '' }); save();
            if (pre.volta) { toast('Imóvel cadastrado. Agora ofereça o cliente no mapa.'); go('app/mapa'); } else rerender();
          });
          $('#ni').onclick = () => novo();
          if (preImovel) { const pre = preImovel; preImovel = null; novo(pre); }
          $$('[data-i]', v).forEach(c => c.onclick = () => { const m = DB.imoveis.find(x => x.id === +c.dataset.i); formModal('Editar imóvel', campos(m), vals => { Object.assign(m, vals); save(); rerender(); }, [{ t: 'Excluir', cls: 'danger', fn: () => { if (confirm('Excluir este imóvel?')) { DB.imoveis.splice(DB.imoveis.indexOf(m), 1); save(); closeModal(); rerender(); } } }]); });
        }
      };
    },
    empreendimentos: () => listaEmpreendimentos(false),
    propostas() {
      const cor = { Enviada: 'warn', Aceita: 'ok', Recusada: 'bad', 'No correspondente': 'info' };
      return {
        t: 'Propostas', s: 'Proposta aceita vai direto para o correspondente abrir o processo de crédito.',
        a: `<button class="btn accent" id="np">${ic('plus')} Nova proposta</button>`,
        html: `<div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th>Imóvel</th><th class="num">Valor</th><th>Pagamento</th><th>Data</th><th>Situação</th><th></th></tr></thead><tbody>
          ${minhasPropostas().reverse().map(p => `<tr><td><b>${h(p.cliente)}</b><br><span class="muted" style="font-size:12px">${h(p.corretor)}</span></td><td>${h(p.imovel)}</td><td class="num">${brl(p.valor)}</td><td>${h(p.pagamento)}</td><td>${fdata(p.data)}</td><td><span class="tag ${cor[p.status] || ''}">${h(p.status)}</span></td>
            <td class="num" style="white-space:nowrap">${p.status === 'Enviada' ? `<button class="btn ghost sm" data-ac="${p.id}">Aceita</button> <button class="btn ghost sm" data-rc="${p.id}">Recusada</button>` : p.status === 'Aceita' && /Financ/.test(p.pagamento) ? `<button class="btn sm" data-en="${p.id}">Enviar ao correspondente</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Nenhuma proposta ainda.</td></tr>'}</tbody></table></div>`,
        after(v) {
          const opImv = [...DB.imoveis.filter(m => m.status !== 'Vendido').map(m => m.titulo), ...listaReservas(false).map(r => r.e.nome + ' · ' + r.cod)];
          $('#np').onclick = () => formModal('Nova proposta', [{ k: 'cliente', l: 'Cliente', req: true }, { k: 'imovel', l: 'Imóvel', t: 'select', o: opImv }, { k: 'valor', l: 'Valor proposto (R$)', t: 'number', req: true, half: true }, { k: 'pagamento', l: 'Forma de pagamento', t: 'select', o: ['Financiamento MCMV', 'Financiamento SBPE', 'À vista', 'Consórcio'], half: true }], vals => { DB.propostas.push({ id: ++DB.seq.proposta, ...vals, status: 'Enviada', data: hoje(), corretor: SESS.nome }); save(); rerender(); });
          const get = id => DB.propostas.find(x => x.id === +id);
          $$('[data-ac]', v).forEach(b => b.onclick = () => { get(b.dataset.ac).status = 'Aceita'; save(); rerender(); });
          $$('[data-rc]', v).forEach(b => b.onclick = () => { get(b.dataset.rc).status = 'Recusada'; save(); rerender(); });
          $$('[data-en]', v).forEach(b => b.onclick = async () => {
            const pr = get(b.dataset.en); if (!pr || pr.status !== 'Aceita') return;
            b.disabled = true;
            try {
              const [emp, uni] = pr.imovel.split(' · '), im = DB.imoveis.find(m => m.titulo === pr.imovel) || {}, ed = uni && DB.empreendimentos.find(e => e.nome === emp);
              const cid = im.cidade || (ed && ed.cidade) || '';
              const p = novoProcesso({ cliente: pr.cliente, valorImovel: pr.valor, financiamento: Math.round(pr.valor * .8), modalidade: /MCMV/.test(pr.pagamento) ? 'MCMV Faixa 2' : 'SBPE', corretor: pr.corretor, empreendimento: uni ? emp : '', unidade: uni || '', cidade: cid.split(/[,/]/)[0].trim(), bairro: im.bairro || '', origem: 'Enviado pela imobiliária (proposta aceita)' });
              const ok = await salvaAgora();
              if (!DB.processos.includes(p)) return; /* o servidor recusou: a proposta continua como estava */
              pr.status = 'No correspondente'; save(); const ok2 = await salvaAgora();
              if (ok && ok2) toast('Processo #' + p.id + ' aberto no correspondente'); rerender();
            } catch (e) { toast(e.message); b.disabled = false; }
          });
        }
      };
    },
    reservas: () => telaReservas(false)
  }
};

/* ---------- telas compartilhadas por imobiliária e construtora ---------- */
function listaEmpreendimentos(ehConstrutora) {
  return {
    t: ehConstrutora ? 'Espelho de vendas' : 'Empreendimentos', s: ehConstrutora ? 'Escolha o empreendimento para ver o espelho em tempo real.' : 'Reserve unidades direto no espelho da construtora.',
    a: ehConstrutora ? `<button class="btn accent" id="ne">${ic('plus')} Novo empreendimento</button>` : '',
    html: `<div class="grid g2">${DB.empreendimentos.map(e => { const us = Object.values(e.unidades), d = us.filter(u => u.status === 'disponivel').length, v = us.filter(u => u.status === 'vendido').length; return `<a class="card imv" href="#/app/espelho/${e.id}" style="text-decoration:none;color:inherit"><div class="ph"><span class="tag ok">${d} disponíveis</span></div>
      <div class="bd"><b style="font-size:16px">${h(e.nome)}</b><div class="muted" style="font-size:13px;margin:4px 0 10px">${h(e.cidade)} · ${e.torres.length} torre(s) · ${us.length} unidades · entrega ${h(e.entrega)}</div>
      ${barra(v / us.length * 100, 'var(--accent)')}<div class="muted" style="font-size:12px;margin-top:6px">${Math.round(v / us.length * 100)}% vendido · a partir de ${brl(precoUnidade(e, e.torres[0] + '-101').final)}</div></div></a>`; }).join('')}</div>`,
    after() {
      const ne = $('#ne'); if (!ne) return;
      ne.onclick = () => formModal('Novo empreendimento', [{ k: 'nome', l: 'Nome', req: true }, { k: 'cidade', l: 'Cidade', v: 'Campo Grande', half: true }, { k: 'entrega', l: 'Entrega', ph: 'Dez/2028', half: true }, { k: 'torres', l: 'Torres (separadas por vírgula)', v: 'A, B' }, { k: 'andares', l: 'Andares', t: 'number', v: 5, half: true }, { k: 'porAndar', l: 'Unidades por andar', t: 'number', v: 4, half: true }, { k: 'precoBase', l: 'Preço base (R$)', t: 'number', v: 250000, req: true }], vals => {
        const torres = vals.torres.split(',').map(s => s.trim().toUpperCase()).filter(Boolean); const an = Math.min(30, Math.max(1, +vals.andares || 1)), pa = Math.min(9, Math.max(1, +vals.porAndar || 1));
        if (!torres.length) return false;
        const unidades = {}; torres.forEach(t => { for (let a = 1; a <= an; a++) for (let u = 1; u <= pa; u++) unidades[`${t}-${a}0${u}`] = { status: 'disponivel', cliente: '', corretor: '' }; });
        const id = Math.max(0, ...DB.empreendimentos.map(e => e.id)) + 1;
        DB.empreendimentos.push({ id, nome: vals.nome, cidade: vals.cidade, entrega: vals.entrega || '—', torres, andares: an, porAndar: pa, precoBase: +vals.precoBase, unidades }); save(); go('app/espelho/' + id);
      });
    }
  };
}
function abrirUnidade(e, cod) {
  const u = e.unidades[cod], pr = precoUnidade(e, cod), cons = SESS.perfil === 'const';
  const nomes = { disponivel: 'Disponível', reservado: 'Reservado', vendido: 'Vendido', bloqueado: 'Bloqueado' };
  const corpo = `<dl class="dl"><dt>Empreendimento</dt><dd>${h(e.nome)}</dd><dt>Unidade</dt><dd>${h(cod)}</dd><dt>Situação</dt><dd><span class="un s-${u.status}" style="display:inline-flex;width:auto;height:auto;padding:2px 10px">${nomes[u.status]}</span></dd>
    <dt>Preço</dt><dd>${pr.camp && pr.camp.desconto ? `<s class="muted">${brl(pr.cheio)}</s> ` : ''}<b>${brl(pr.final)}</b>${pr.camp && pr.camp.desconto ? ` <span class="tag acc">${pr.camp.desconto}% ${h(pr.camp.nome)}</span>` : ''}</dd>
    ${u.cliente && (SESS.admin || u.corretor === SESS.nome) ? `<dt>Cliente</dt><dd>${h(u.cliente)}</dd>` : ''}${u.corretor ? `<dt>Corretor</dt><dd>${h(u.corretor)}</dd>` : ''}${u.ate ? `<dt>Reserva até</dt><dd>${fdata(u.ate)}</dd>` : ''}</dl>`;
  const set = async (st, extra = {}) => { e.unidades[cod] = { status: st, cliente: '', corretor: '', ate: '', ...extra }; save(); closeModal(); const ok = await salvaAgora(); if (SESS) rerender(); return ok; };
  const reservar = () => formModal('Reservar ' + cod, [{ k: 'cliente', l: 'Cliente', req: true }, { k: 'dias', l: 'Prazo da reserva (dias)', t: 'number', v: 2 }], async vals => { if (await set('reservado', { cliente: vals.cliente, corretor: SESS.nome, ate: addDias(hoje(), +vals.dias || 2) })) toast('Unidade ' + cod + ' reservada'); });
  const bts = [];
  if (u.status === 'disponivel') bts.push({ t: ic('key') + ' Reservar', cls: 'accent', fn: reservar });
  if (cons) {
    if (u.status === 'reservado') bts.push({ t: 'Confirmar venda', fn: () => set('vendido', { cliente: u.cliente, corretor: u.corretor }) });
    if (u.status === 'disponivel') bts.push({ t: 'Bloquear', cls: 'ghost', fn: () => set('bloqueado') });
    if (u.status !== 'disponivel') bts.push({ t: 'Liberar', cls: 'danger', fn: () => { if (confirm('Liberar a unidade ' + cod + '?')) set('disponivel'); } });
  } else if (u.status === 'reservado' && u.corretor === SESS.nome) bts.push({ t: 'Cancelar reserva', cls: 'danger', fn: () => set('disponivel') });
  bts.push({ t: 'Fechar', cls: 'ghost', fn: closeModal });
  modal('Unidade ' + cod, corpo, bts);
}
function telaReservas(todas) {
  const rows = listaReservas(todas);
  return {
    t: 'Reservas', s: todas ? 'Todas as reservas em aberto nos empreendimentos.' : 'Suas reservas. Elas vencem no prazo e a unidade volta para a venda.',
    html: `<div class="tbl-wrap"><table><thead><tr><th>Empreendimento</th><th>Unidade</th><th>Cliente</th><th>Corretor</th><th>Vence</th><th></th></tr></thead><tbody>
      ${rows.map(({ e, cod, u }) => { const d = u.ate ? diasEntre(hoje(), u.ate) : 0; return `<tr><td>${h(e.nome)}</td><td><b>${h(cod)}</b></td><td>${h(u.cliente)}</td><td>${h(u.corretor)}</td><td><span class="tag ${d < 0 ? 'bad' : d <= 1 ? 'warn' : 'ok'}">${fdata(u.ate)}${d < 0 ? ' · vencida' : ''}</span></td><td class="num"><button class="btn ghost sm" data-e="${e.id}" data-u="${h(cod)}">Abrir</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Nenhuma reserva em aberto.</td></tr>'}</tbody></table></div>`,
    after(v) { $$('[data-u]', v).forEach(b => b.onclick = () => abrirUnidade(DB.empreendimentos.find(x => x.id === +b.dataset.e), b.dataset.u)); }
  };
}
function enviarCliente() {
  formModal('Enviar cliente ao correspondente', [{ k: 'cliente', l: 'Cliente', req: true }, { k: 'cpf', l: 'CPF', half: true }, { k: 'telefone', l: 'Telefone', half: true }, { k: 'cidade', l: 'Cidade onde quer comprar', t: 'select', o: [['', 'Escolha'], ...Object.keys(CIDADES_MS)], req: true, half: true }, { k: 'bairro', l: 'Bairro desejado', req: true, half: true }, { k: 'valorImovel', l: 'Valor do imóvel (R$)', t: 'number', half: true }, { k: 'renda', l: 'Renda familiar (R$)', t: 'number', half: true }, { k: 'modalidade', l: 'Modalidade', t: 'select', o: ['MCMV Faixa 1', 'MCMV Faixa 2', 'MCMV Faixa 3', 'Pró-Cotista', 'SBPE'] }], async vals => {
    const p = novoProcesso({ ...vals, financiamento: Math.round((+vals.valorImovel || 0) * .8), corretor: SESS.nome, origem: 'Enviado pelo corretor ' + SESS.nome });
    const ok = await salvaAgora(); if (!DB.processos.includes(p)) return false;
    if (ok) toast('Cliente enviado. Processo #' + p.id); go('app/processo/' + p.id);
  });
}
function parcelaEstimada(pv, taxa = 9.5, n = 360) { const i = Math.pow(1 + taxa / 100, 1 / 12) - 1; return pv * i / (1 - Math.pow(1 + i, -n)); }

/* ---------- início ---------- */
async function inicia() {
  app.innerHTML = `<div class="gate dots"><div class="gate-box entrada"><div class="logo-grande">${logo(84)}</div><p class="muted" style="text-align:center">Carregando...</p></div></div>`;
  try { const { data } = await SB.auth.getSession(); if (data.session) await carrega(); }
  catch (e) {
    if (FIM[e.message]) { encerra(FIM[e.message]); return; }
    SESS = null;
    app.innerHTML = `<div class="gate dots"><div class="gate-box entrada"><div class="logo-grande">${logo(84)}</div><p style="text-align:center">Não consegui carregar seus dados. Confira a internet e tente de novo.</p><button class="btn full accent" id="denovo">Tentar de novo</button></div></div>`;
    $('#denovo').onclick = inicia; return;
  }
  aplicaMarca(); route();
}
/* divisória arrastável entre as duas colunas (mapa, apurador e telas em 2 colunas) */
function divisorias() {
  const v = document.getElementById('view'); if (!v) return;
  const alvos = [...v.querySelectorAll('.mapa-wrap, .ap-grid')];
  [...v.children].forEach(el => { if (el.matches('.grid.g2') && !alvos.includes(el) && el.children.length === 2) alvos.push(el); });
  alvos.forEach((box, n) => {
    if (box.querySelector(':scope > .divisoria')) return;
    const chave = 'imov365_split_' + (location.hash.split('/')[2] || 'x') + '_' + n;
    const a = box.children[0];
    const d = document.createElement('div'); d.className = 'divisoria'; d.title = 'Arraste para ajustar a largura';
    a.after(d); box.classList.add('com-div');
    const aplica = w => {
      const tot = box.getBoundingClientRect().width, min = 220;
      w = Math.max(min, Math.min(tot - min - 12, w));
      box.style.setProperty('--col1', w + 'px');
      window.dispatchEvent(new Event('resize'));
    };
    let salvo = 0; try { salvo = +localStorage.getItem(chave) || 0; } catch (e) {}
    if (salvo) requestAnimationFrame(() => aplica(salvo));
    d.addEventListener('pointerdown', e => {
      e.preventDefault(); d.setPointerCapture(e.pointerId); box.classList.add('arrastando');
      const x0 = box.getBoundingClientRect().left;
      const move = ev => aplica(ev.clientX - x0);
      const fim = () => {
        d.removeEventListener('pointermove', move); d.removeEventListener('pointerup', fim); d.removeEventListener('pointercancel', fim);
        box.classList.remove('arrastando');
        try { localStorage.setItem(chave, parseInt(getComputedStyle(box).getPropertyValue('--col1')) || ''); } catch (e) {}
      };
      d.addEventListener('pointermove', move); d.addEventListener('pointerup', fim); d.addEventListener('pointercancel', fim);
    });
    d.addEventListener('dblclick', () => { box.style.removeProperty('--col1'); try { localStorage.removeItem(chave); } catch (e) {} window.dispatchEvent(new Event('resize')); });
  });
}
inicia();
