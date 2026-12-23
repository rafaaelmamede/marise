/* Site da Marise: pacientes, vacinas, retornos, agenda, finanças e vida pessoal.
 * Os dados ficam neste navegador (localStorage) e, se ela ligar a sincronização, também em sinc.js. */
(() => {
'use strict';
const CHAVE = 'marise:v1';
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const tela = $('#tela'), folha = $('#folha');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- datas e dinheiro ---------- */
const dois = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const dt = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const hoje = () => iso(new Date());
const agora = () => { const d = new Date(); return `${dois(d.getHours())}:${dois(d.getMinutes())}`; };
const mais = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const maisMeses = (s, n) => { const d = dt(s), dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
const faltam = (s) => Math.round((dt(s) - dt(hoje())) / 864e5);
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const curta = (s) => { const [a, m, d] = s.split('-'); return a === hoje().slice(0, 4) ? `${d}/${m}` : `${d}/${m}/${a}`; };
const nomeMes = (m) => { const [a, n] = m.split('-').map(Number); return MESES[n - 1] + (a === new Date().getFullYear() ? '' : ' ' + a); };
const diaLongo = (s) => dt(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const quando = (s) => { const n = faltam(s); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n < 0 ? `há ${-n} dias` : n < 8 ? `em ${n} dias` : curta(s); };
const R$ = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const lerValor = (s) => { s = String(s ?? '').replace(/[^\d,.-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = parseFloat(s); return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0; };
const num = (v) => (v ? String(v).replace('.', ',') : '');
const soma = (l) => l.reduce((t, x) => t + x.valor, 0);
function idade(n) { if (!n) return ''; const a = dt(n), b = new Date(); let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0); if (m < 1) return 'menos de 1 mês'; if (m < 24) return m === 1 ? '1 mês' : `${m} meses`; return `${Math.floor(m / 12)} anos`; }

/* ---------- ícones ---------- */
const D = {
  casa: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  agenda: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  pata: '<ellipse cx="6" cy="11" rx="1.7" ry="2.2"/><ellipse cx="10" cy="7" rx="1.7" ry="2.3"/><ellipse cx="14.6" cy="7" rx="1.7" ry="2.3"/><ellipse cx="18.4" cy="11" rx="1.7" ry="2.2"/><path d="M12.2 12c3 0 5 3 5 5s-1.800 2.600-3 2.200c-1.300-.4-2.700-.4-4 0-1.200.4-3-.2-3-2.200s2-5 5-5z"/>',
  moeda: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9c-.6-1-1.600-1.300-2.800-1.300-1.500 0-2.700.7-2.700 2 0 3 5.600 1.400 5.600 4.400 0 1.400-1.300 2.200-2.900 2.200-1.400 0-2.500-.5-3-1.600M12 6v12"/>',
  varinha: '<path d="M4 20L15 9M17 3v4M15 5h4M20 11v3M18.500 12.500h3M9 4v2M8 5h2"/>',
  seringa: '<path d="M18 3l3 3M19.500 4.500L16 8M12.500 6.500l5 5M14 8l-8 8v2h2l8-8M6 18l-3 3M9.500 12.500l2 2"/>',
  coruja: '<path d="M5 4c1.500 1.500 3.500 2 7 2s5.500-.5 7-2v9a7 7 0 0 1-14 0z"/><circle cx="9" cy="10.500" r="1.600"/><circle cx="15" cy="10.500" r="1.600"/><path d="M12 12.500v1.500"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', fecha: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  esq: '<path d="M14.500 6l-6 6 6 6"/>', dir: '<path d="M9.500 6l6 6-6 6"/>', lupa: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1 1M17.400 17.400l1 1M5.600 18.400l1-1M17.400 6.600l1-1"/>',
  lua: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
  ajuste: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  vaivem: '<path d="M4 9h14l-4-4M20 15H6l4 4"/>',
  lapis: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', nota: '<path d="M6 4h12v11l-5 5H6zM18 15h-5v5"/>', conta: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5"/>'
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${D[n]}</svg>`;
const RAIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2L5 13.500h5.500L8.500 22 19 9.500h-6.500z"/></svg>';
const ESTRELA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c1 5.500 3.500 8 9 9.500-5.500 1.500-8 4-9 9.500-1-5.500-3.500-8-9-9.500 5.500-1.500 8-4 9-9.500z"/></svg>';
const CORACAO = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.500 1 12 1 7a6 6 0 0 1 11-3.300A6 6 0 0 1 23 7c0 5-4 8.500-11 14z"/></svg>';
/* título com coração no pingo do i, como na letra de referência */
const letras = (t) => `<span class="oculto">${esc(t)}</span><span aria-hidden="true">${esc(t).split(' ').map((p) => (/i/.test(p) && !p.includes('&') ? `<span style="white-space:nowrap">${p.replace(/i/g, `<span class="pi">ı${CORACAO}</span>`)}</span>` : p)).join(' ')}</span>`;

/* ---------- dados ---------- */
const VAZIO = { pacientes: [], consultas: [], vacinas: [], compromissos: [], tarefas: [], habitos: [], notas: [], lancs: [], fixas: [], perfil: {}, exemplo: false };
let perdeu = false; // os dados sumiram ou não puderam ser lidos
let db = carregar();
function limpar(o) { const r = structuredClone(VAZIO); for (const k in VAZIO) if (Array.isArray(VAZIO[k])) { if (Array.isArray(o?.[k])) r[k] = o[k].filter((x) => x && typeof x === 'object'); } else if (k === 'perfil') { if (o?.perfil && typeof o.perfil === 'object' && !Array.isArray(o.perfil)) r.perfil = o.perfil; } else r[k] = !!o?.[k]; return r; }
function carregar() { try { const t = localStorage.getItem(CHAVE), o = JSON.parse(t); perdeu = !o; return limpar(o); } catch { perdeu = true; return structuredClone(VAZIO); } }
function gravar(daSinc) { try { localStorage.setItem(CHAVE, JSON.stringify(db)); perdeu = false; if (!daSinc) Sinc.mudou(); return true; } catch { avisar('Sem espaço para salvar. Baixe uma cópia em Ajustes.'); return false; } }
function mudar(fn, msg, magia) {
  const antes = JSON.stringify(db); fn();
  if (!gravar()) { db = JSON.parse(antes); return; }
  desenhar(true);
  if (msg) avisar(msg, () => { db = JSON.parse(antes); gravar(); desenhar(true); });
  if (magia) window.Bichos3D?.feitico();
}
addEventListener('storage', (e) => { if (e.key === CHAVE) { db = carregar(); if (!folha.open) desenhar(true); } });
const semDados = () => Object.values(db).every((l) => !Array.isArray(l) || !l.length);
const pac = (id) => db.pacientes.find((p) => p.id === id);
const nomePac = (id) => pac(id)?.nome || 'Paciente removido';

const ESPECIES = [['cachorro', 'Cachorro'], ['gato', 'Gato'], ['coelho', 'Coelho'], ['ave', 'Ave'], ['roedor', 'Roedor'], ['reptil', 'Réptil'], ['cavalo', 'Cavalo'], ['vaca', 'Boi ou vaca']];
const nomeEsp = (e) => ESPECIES.find((x) => x[0] === e)?.[1] || '';
const CORES = ['#f3ebe2', '#e3c18f', '#c98545', '#8a4f2c', '#4a2c20', '#8d8784', '#2b2426', '#e7c348', '#6f8250', '#5b93b8'];
const TIPOS = ['Consulta', 'Retorno', 'Exame', 'Cirurgia'];
const CAT = { e: ['Atendimentos', 'Salário', 'Plantão', 'Outros'], s: ['Material', 'Aluguel', 'Casa', 'Mercado', 'Transporte', 'Saúde', 'Estudo', 'Lazer', 'Outros'] };

let F = {}; // retratos já feitos
function foto(e, c) { const k = e + c; if (!F[k] && window.Bichos3D) { try { F[k] = window.Bichos3D.foto(e, c); } catch { F[k] = ''; } } return F[k] || ''; }
const retrato = (p) => { const f = foto(p.especie, p.cor); return `<span class="retrato">${f ? `<img src="${f}" alt="">` : `<span class="letra">${esc(p.nome[0] || '')}</span>`}</span>`; };

/* ---------- perfil ---------- */
const AREAS = ['Clínica geral', 'Cirurgia', 'Felinos', 'Silvestres', 'Equinos', 'Grandes animais', 'Dermatologia', 'Cardiologia', 'Oncologia', 'Odontologia', 'Anestesiologia', 'Comportamento', 'Nutrição animal', 'Saúde pública'];
const fotoPerfil = () => (/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(db.perfil.foto || '') ? db.perfil.foto : '');
const retratoPerfil = () => { const f = fotoPerfil(), c = f || foto('coruja', '#f4ebe0'); return c ? `<img class="${f ? '' : 'mascote'}" src="${c}" alt="">` : ic('coruja'); };
/* só aceita links conhecidos e monta o endereço do tocador a partir do código da música */
function tocador(l) {
  let u; try { u = new URL(/^https?:/i.test(l) ? l : 'https://' + l); } catch { return null; }
  const h = u.hostname.replace(/^(www|m|music)\./, ''); let m;
  if (h === 'open.spotify.com' && (m = u.pathname.match(/^\/(?:intl-[\w-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/))) return { onde: 'Spotify', src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, alt: m[1] === 'track' ? 152 : 352 };
  if (h === 'youtu.be' || h === 'youtube.com') { const id = h === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.match(/^\/shorts\/([\w-]+)/)?.[1]; if (/^[\w-]{11}$/.test(id || '')) return { onde: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${id}`, alt: 0 }; }
  if (h === 'deezer.com' && (m = u.pathname.match(/^\/(?:[a-z]{2}\/)?(track|album|playlist)\/(\d+)/))) return { onde: 'Deezer', src: `https://widget.deezer.com/widget/auto/${m[1]}/${m[2]}`, alt: m[1] === 'track' ? 150 : 300 };
  return null;
}

/* ---------- itens da agenda ---------- */
function itens(d) {
  const l = [];
  for (const c of db.consultas) if (c.data === d) l.push({ k: 'consulta', id: c.id, hora: c.hora, t: nomePac(c.pac), s: [c.tipo, c.motivo].filter(Boolean).join(': '), tipo: c.tipo, cls: c.feita ? 'feito' : '', feito: c.feita });
  for (const v of db.vacinas) if (!v.aplicada && v.data === d) l.push({ k: 'vacina', id: v.id, hora: '', t: nomePac(v.pac), s: v.nome, tipo: 'Vacina', cls: '' });
  for (const c of db.compromissos) if (c.data === d) l.push({ k: 'compromisso', id: c.id, hora: c.hora, t: c.titulo, s: c.local, tipo: 'Pessoal', cls: 'pessoal' });
  for (const f of db.fixas) if (contaNoDia(f, d)) { const pg = db.lancs.some((x) => x.fixa === f.id && x.mes === d.slice(0, 7)); l.push({ k: 'fixa', id: f.id, mes: d.slice(0, 7), hora: '', t: f.nome, s: R$(f.valor), tipo: pg ? 'Paga' : 'Conta', cls: pg ? 'feito' : 'conta', feito: pg }); }
  return l.sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
}
const venc = (f, mes) => { const [a, m] = mes.split('-').map(Number); return `${mes}-${dois(Math.min(f.dia, new Date(a, m, 0).getDate()))}`; };
const contaNoDia = (f, d) => d.slice(0, 7) >= f.desde && venc(f, d.slice(0, 7)) === d;
/* cartas do correio-coruja: vacinas e retornos que pedem aviso ao tutor */
function cartas(limVac = 14, limRet = 7) {
  const l = [];
  for (const v of db.vacinas) if (!v.aplicada && faltam(v.data) <= limVac) l.push({ k: 'vacina', o: v, oque: v.nome, data: v.data });
  for (const c of db.consultas) if (c.tipo === 'Retorno' && !c.feita && faltam(c.data) <= limRet) l.push({ k: 'consulta', o: c, oque: 'Retorno', data: c.data });
  return l.filter((x) => pac(x.o.pac)).sort((a, b) => a.data.localeCompare(b.data));
}
function linkAviso(c) {
  const p = pac(c.o.pac); let f = (p.fone || '').replace(/\D/g, ''); if (!f) return '';
  if (f.length <= 11) f = '55' + f;
  const dia = dt(c.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), atrasou = faltam(c.data) < 0;
  const nome = (p.tutor || '').split(' ')[0];
  const item = c.k === 'vacina' ? `A vacina ${c.oque} de ${p.nome} ${atrasou ? 'venceu' : 'está prevista para'} ${atrasou ? 'em ' : ''}${dia}. Vamos marcar?`
    : `O retorno de ${p.nome} ${atrasou ? 'era' : 'está marcado para'} ${dia}${c.o.hora && !atrasou ? ' às ' + c.o.hora : ''}. ${atrasou ? 'Vamos remarcar?' : 'Posso confirmar?'}`;
  return `https://wa.me/${f}?text=${encodeURIComponent(`Oi${nome ? ', ' + nome : ''}! Aqui é a Marise, médica veterinária. ${item}`)}`;
}

/* ---------- pedaços de tela ---------- */
const vazio = (t, b = '') => `<div class="vazio"><p>${t}</p>${b}</div>`;
const bt = (ac, t, cls = '', extra = '') => `<button type="button" class="bt ${cls}" data-ac="${ac}" ${extra}>${t}</button>`;
function linhaItem(i, d) {
  const passou = !i.feito && d === hoje() && i.hora && i.hora < agora();
  const ac = i.k === 'consulta' && !i.feito ? bt('concluir', 'Atender', 'm', `data-id="${i.id}"`) : i.k === 'vacina' ? bt('aplicar', 'Aplicar', 'm', `data-id="${i.id}"`) : i.k === 'fixa' && !i.feito ? bt('pagar', 'Pagar', 'm', `data-id="${i.id}" data-mes="${i.mes}"`) : '';
  return `<li class="${passou ? 'passou' : ''}"><span class="hora num">${i.hora || ''}</span><div><button type="button" class="quem" data-ac="editar" data-k="${i.k}" data-id="${i.id}">${esc(i.t)}</button><span class="sub">${esc(i.s || '')}</span></div><div class="linha-ac">${ac || `<span class="tipo ${i.cls}">${i.feito && i.k === 'consulta' ? 'Atendido' : i.tipo}</span>`}</div></li>`;
}
function cartaHtml(c) {
  const p = pac(c.o.pac), n = faltam(c.data), link = linkAviso(c), av = c.o.avisado;
  return `<li class="carta ${av ? 'enviada' : ''}"><span class="lacre">${av ? ic('check') : RAIO}</span><div><a class="quem" href="#paciente/${p.id}">${esc(p.nome)}</a><span class="sub">${esc(c.oque)}, <span class="${n < 0 ? 'atraso' : ''}">${n < 0 ? 'atrasou ' : ''}${quando(c.data)}</span>${av ? `, avisado ${quando(av)}` : ''}</span></div>${link ? `<a class="bt m ${av ? 'fio' : 'p'}" href="${esc(link)}" target="_blank" rel="noopener" data-ac="avisado" data-k="${c.k}" data-id="${c.o.id}">${av ? 'Avisar de novo' : 'Avisar tutor'}</a>` : bt('editar', 'Pôr telefone', 'm fio', `data-k="paciente" data-id="${p.id}"`)}</li>`;
}
const linhaTarefa = (t) => `<li><button type="button" class="marcar" data-ac="tarefa" data-id="${t.id}" aria-pressed="${!!t.feita}" aria-label="Concluir ${esc(t.titulo)}">${ic('check')}</button><button type="button" class="quem ${t.feita ? 'riscado' : ''}" data-ac="editar" data-k="tarefa" data-id="${t.id}">${esc(t.titulo)}</button><span class="sub ${t.data && !t.feita && t.data < hoje() ? 'atraso' : ''}">${t.data && !t.feita ? quando(t.data) : ''}</span></li>`;

/* ---------- telas ---------- */
const MENU = [['hoje', 'Hoje', 'casa'], ['agenda', 'Agenda', 'agenda'], ['pacientes', 'Pacientes', 'pata'], ['financas', 'Finanças', 'moeda'], ['pessoal', 'Pessoal', 'varinha']];
const est = { dia: hoje(), mes: hoje().slice(0, 7), fmes: hoje().slice(0, 7), area: '', busca: '' };

function resumoDia() {
  const l = itens(hoje()).filter((i) => i.k === 'consulta'), ab = l.filter((i) => !i.feito);
  if (!l.length) return 'Nenhum atendimento marcado para hoje.';
  if (!ab.length) return 'Todos os atendimentos de hoje foram feitos.';
  const prox = ab.find((i) => i.hora && i.hora >= agora());
  return `${ab.length === 1 ? 'Falta 1 atendimento' : `Faltam ${ab.length} atendimentos`} hoje.${prox ? ` O próximo é ${esc(prox.t)}, às ${prox.hora}.` : ''}`;
}
function ceu() {
  const p = [[31, 9, 9], [45, 26, 15], [58, 8, 8], [71, 17, 11], [88, 10, 14], [96, 38, 9], [39, 58, 8]];
  return `<svg class="ceu" width="100%" height="100%" aria-hidden="true">${p.map(([x, y, s]) => `<svg x="${x}%" y="${y}%" width="${s}" height="${s}" viewBox="0 0 24 24" opacity=".75"><path d="M12 0c1 7 4 11 12 12-8 1-11 5-12 12-1-7-4-11-12-12 8-1 11-5 12-12z"/></svg>`).join('')}</svg>`;
}
const T = {
  hoje() {
    const h = new Date().getHours(), oi = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const novo = semDados();
    const l = itens(hoje()), c = cartas(), tar = db.tarefas.filter((t) => !t.feita && t.data && t.data <= hoje());
    return `<section class="palco">${ceu()}<div class="palco-in"><div class="palco-txt"><h1>${letras(`${oi}, Marise`)}</h1><p>${novo ? 'Cadastre o primeiro paciente para começar.' : resumoDia()}</p><div class="acoes">${novo ? bt('novo-paciente', 'Novo paciente', 'p') + (Sinc.ativo() ? '' : bt('exemplos', 'Ver com exemplos', 'fio')) : bt('novo-consulta', 'Novo atendimento', 'p') + bt('novo', ic('mais') + 'Anotar', 'fio')}</div></div><canvas id="palco3d" role="img" aria-label="Cachorro com chapéu de bruxo, gato de óculos e cachecol e coruja com uma carta"></canvas></div></section>
    ${novo ? '' : `<div class="pagina"><div class="duas"><section><div class="bloco-t"><h2>${letras('Seu dia')}</h2><a class="link" href="#agenda">Agenda</a></div>${l.length || tar.length ? `<ul class="linhas">${l.map((i) => linhaItem(i, hoje())).join('')}</ul>${tar.length ? `<ul class="linhas tarefas">${tar.map(linhaTarefa).join('')}</ul>` : ''}` : vazio('Dia livre.')}</section>
    <section><div class="bloco-t"><h2>${letras('Correio-coruja')}</h2>${c.length > 4 ? `<a class="link" href="#pacientes/vacinas">Ver tudo</a>` : ''}</div>${c.length ? `<ul class="cartas">${c.slice(0, 4).map(cartaHtml).join('')}</ul>` : vazio('Nenhuma vacina ou retorno para avisar.')}</section></div></div>`}`;
  },

  agenda() {
    const [a, m] = est.mes.split('-').map(Number), pri = new Date(a, m - 1, 1), ini = new Date(a, m - 1, 1 - pri.getDay());
    const n = Math.ceil((pri.getDay() + new Date(a, m, 0).getDate()) / 7) * 7; let dias = '';
    for (let i = 0; i < n; i++) {
      const d = iso(new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i)), l = itens(d);
      dias += `<button type="button" class="dia ${d.slice(0, 7) !== est.mes ? 'fora' : ''} ${d === hoje() ? 'hoje' : ''}" data-ac="dia" data-d="${d}" aria-pressed="${d === est.dia}" aria-label="${diaLongo(d)}, ${l.length === 1 ? '1 item' : l.length + ' itens'}"><b>${+d.slice(8)}</b><span class="pts">${l.slice(0, 2).map((x) => `<span class="mini ${x.cls}">${x.hora ? x.hora + ' ' : ''}${esc(x.t)}</span>`).join('')}</span>${l.length > 2 ? `<span class="mais">+${l.length - 2}</span>` : ''}</button>`;
    }
    const l = itens(est.dia), tar = db.tarefas.filter((t) => t.data === est.dia);
    return `<div class="pagina"><div class="cabeca"><h1>${letras('Agenda')}</h1>${mesNav('mes', est.mes)}${est.mes !== hoje().slice(0, 7) ? bt('voltar-hoje', 'Hoje', 'm') : ''}</div>
    <div class="agenda"><div class="cal">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map((s) => `<span class="sem">${s}</span>`).join('')}${dias}</div>
    <section><div class="bloco-t"><h2>${letras(est.dia === hoje() ? 'Hoje' : dt(est.dia).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''))}</h2></div>
    ${l.length || tar.length ? `<ul class="linhas">${l.map((i) => linhaItem(i, est.dia)).join('')}</ul><ul class="linhas tarefas">${tar.map(linhaTarefa).join('')}</ul>` : vazio('Nada marcado.')}
    <div class="linha-ac" style="justify-content:flex-start;margin-top:14px">${bt('novo-consulta', 'Atendimento', 'm p', `data-d="${est.dia}"`)}${bt('novo-compromisso', 'Compromisso', 'm', `data-d="${est.dia}"`)}</div></section></div></div>`;
  },

  pacientes(aba) {
    const abas = [['', 'Todos'], ['vacinas', 'Vacinas'], ['retornos', 'Retornos']];
    const topo = `<div class="cabeca"><h1>${letras('Pacientes')}</h1>${aba === 'vacinas' ? bt('novo-vacina', ic('mais') + 'Vacina', 'p') : aba === 'retornos' ? bt('novo-retorno', ic('mais') + 'Retorno', 'p') : bt('novo-paciente', ic('mais') + 'Paciente', 'p')}</div>
      <div class="barra"><nav class="abas" aria-label="Pacientes">${abas.map(([k, t]) => `<a href="#pacientes${k ? '/' + k : ''}" ${k === (aba || '') ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><label class="busca">${ic('lupa')}<span class="oculto">Buscar</span><input id="busca" type="search" placeholder="Paciente ou tutor" value="${esc(est.busca)}"></label></div>`;
    return `<div class="pagina">${topo}<div id="lista">${listaPac(aba)}</div></div>`;
  },

  paciente(id) {
    const p = pac(id); if (!p) return `<div class="pagina">${vazio('Este paciente não existe mais.', '<a class="bt" href="#pacientes">Ver pacientes</a>')}</div>`;
    const co = db.consultas.filter((c) => c.pac === id), ab = co.filter((c) => !c.feita).sort((a, b) => a.data.localeCompare(b.data)), ft = co.filter((c) => c.feita).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
    const va = db.vacinas.filter((v) => v.pac === id).sort((a, b) => !!a.aplicada - !!b.aplicada || (a.aplicada ? b.aplicada.localeCompare(a.aplicada) : a.data.localeCompare(b.data)));
    const ps = [...(p.pesos || [])].sort((a, b) => a.d.localeCompare(b.d)), ult = ps.at(-1);
    const dado = (t, v) => (v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : '');
    const fone = (p.fone || '').replace(/\D/g, '');
    return `<div class="pagina"><a class="volta" href="#pacientes">${ic('esq')}Pacientes</a><div class="prontuario"><aside class="lado">${retrato(p)}<h1>${letras(p.nome)}</h1><p class="sub">${esc([p.raca || nomeEsp(p.especie), p.sexo, idade(p.nasc)].filter(Boolean).join(', '))}</p>
      ${p.alergias ? `<p class="alerta">Alergia: ${esc(p.alergias)}</p>` : ''}
      <dl class="dados">${dado('Tutor', esc(p.tutor))}${dado('Telefone', fone ? `<a href="tel:${fone}">${esc(p.fone)}</a>` : '')}${dado('Peso', ult ? `${num(ult.kg)} kg` : '')}${dado('Notas', esc(p.obs))}</dl>
      <div class="linha-ac" style="justify-content:flex-start">${bt('editar', ic('lapis') + 'Editar', 'm', `data-k="paciente" data-id="${id}"`)}${bt('novo-peso', 'Pesar', 'm', `data-p="${id}"`)}</div></aside>
      <div><section class="secao"><div class="bloco-t"><h2>${letras('Atendimentos')}</h2>${bt('novo-consulta', ic('mais') + 'Atendimento', 'm p', `data-p="${id}"`)}</div>${co.length ? `<ul class="hist">${ab.map((c) => `<li><span class="hora num">${curta(c.data)}</span><div><button type="button" class="quem" data-ac="editar" data-k="consulta" data-id="${c.id}">${c.tipo}${c.hora ? ' às ' + c.hora : ''}</button><p class="sub">${esc(c.motivo || '')}</p></div>${bt('concluir', 'Atender', 'm', `data-id="${c.id}"`)}</li>`).join('')}${ft.map((c) => `<li><span class="hora num">${curta(c.data)}</span><div><button type="button" class="quem" data-ac="editar" data-k="consulta" data-id="${c.id}">${esc([c.tipo, c.motivo].filter(Boolean).join(': '))}</button><p class="sub">${esc(c.conduta || '')}</p></div><span class="tipo feito">Atendido</span></li>`).join('')}</ul>` : vazio('Nenhum atendimento ainda.')}</section>
      <section class="secao"><div class="bloco-t"><h2>${letras('Vacinas')}</h2>${bt('novo-vacina', ic('mais') + 'Vacina', 'm', `data-p="${id}"`)}</div>${va.length ? `<ul class="hist">${va.map(linhaVac).join('')}</ul>` : vazio('Nenhuma vacina registrada.')}</section>
      ${ps.length > 1 ? `<section class="secao"><div class="bloco-t"><h2>${letras('Peso')}</h2></div>${grafPeso(ps)}</section>` : ''}</div></div></div>`;
  },

  financas(aba) {
    const abas = [['', 'Movimento'], ['contas', 'Contas fixas']], mes = est.fmes;
    const topo = `<div class="cabeca"><h1>${letras('Finanças')}</h1>${mesNav('fmes', mes)}${aba === 'contas' ? bt('novo-fixa', ic('mais') + 'Conta fixa', 'p') : bt('novo-gasto', 'Gastei', '') + bt('novo-recebi', 'Recebi', 'p')}</div>
    <div class="barra"><nav class="abas" aria-label="Finanças">${abas.map(([k, t]) => `<a href="#financas${k ? '/' + k : ''}" ${k === (aba || '') ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><div class="abas" role="group" aria-label="Filtrar" style="margin-left:auto">${[['', 'Tudo'], ['clinica', 'Clínica'], ['pessoal', 'Pessoal']].map(([k, t]) => `<button type="button" data-ac="area" data-v="${k}" aria-pressed="${est.area === k}">${t}</button>`).join('')}</div></div>`;
    const naArea = (x) => !est.area || x.area === est.area;
    if (aba === 'contas') {
      const fx = db.fixas.filter((f) => naArea(f) && f.desde <= mes).sort((a, b) => a.dia - b.dia);
      const aberto = fx.filter((f) => !db.lancs.some((l) => l.fixa === f.id && l.mes === mes));
      return `<div class="pagina">${topo}${fx.length ? `<div class="saldo" style="margin-bottom:22px"><p class="gordo num">${R$(soma(aberto))}</p><p class="sub">${aberto.length ? `a pagar em ${nomeMes(mes)}` : `Tudo pago em ${nomeMes(mes)}`}</p></div><ul class="linhas lancs">${fx.map((f) => { const pg = !aberto.includes(f), d = venc(f, mes); return `<li><span class="hora num">${d.slice(8)}/${d.slice(5, 7)}</span><div><button type="button" class="quem" data-ac="editar" data-k="fixa" data-id="${f.id}">${esc(f.nome)}</button><span class="sub ${!pg && d < hoje() ? 'atraso' : ''}">${pg ? 'Paga' : d < hoje() ? 'Atrasada' : 'Em aberto'}</span></div><div class="linha-ac"><span class="valor num">${R$(f.valor)}</span>${pg ? '' : bt('pagar', 'Pagar', 'm', `data-id="${f.id}" data-mes="${mes}"`)}</div></li>`; }).join('')}</ul>` : vazio('Aluguel, internet, conselho: cadastre uma vez e marque como paga todo mês.', bt('novo-fixa', 'Cadastrar conta', 'p'))}</div>`;
    }
    const ls = db.lancs.filter(naArea), doMes = ls.filter((l) => l.data.slice(0, 7) === mes), pagos = doMes.filter((l) => l.pago);
    const en = soma(pagos.filter((l) => l.tipo === 'e')), sa = soma(pagos.filter((l) => l.tipo === 's'));
    const receber = ls.filter((l) => l.tipo === 'e' && !l.pago).sort((a, b) => a.data.localeCompare(b.data));
    const cats = {}; pagos.filter((l) => l.tipo === 's').forEach((l) => { cats[l.cat] = (cats[l.cat] || 0) + l.valor; });
    const cl = Object.entries(cats).sort((a, b) => b[1] - a[1]), mx = cl[0]?.[1] || 1;
    const serie = []; for (let i = 5; i >= 0; i--) { const k = maisMeses(mes + '-01', -i).slice(0, 7), x = ls.filter((l) => l.pago && l.data.slice(0, 7) === k); serie.push({ k, e: soma(x.filter((l) => l.tipo === 'e')), s: soma(x.filter((l) => l.tipo === 's')) }); }
    const linha = (l) => `<li><span class="hora num">${l.data.slice(8)}/${l.data.slice(5, 7)}</span><div><button type="button" class="quem" data-ac="editar" data-k="lanc" data-id="${l.id}">${esc(l.desc || l.cat)}</button><span class="sub">${esc(l.cat)}</span></div><div class="linha-ac"><span class="valor num ${l.tipo === 'e' ? 'entra' : ''}">${l.tipo === 'e' ? '+' : '−'} ${R$(l.valor)}</span>${l.pago ? '' : bt('recebido', 'Recebi', 'm', `data-id="${l.id}"`)}</div></li>`;
    return `<div class="pagina">${topo}<div class="fin"><div><section class="saldo secao"><p class="sub">${en >= sa ? 'Sobrou' : 'Faltou'} em ${nomeMes(mes)}</p><p class="gordo num">${R$(Math.abs(en - sa))}</p><dl><div><dt><i style="--c:var(--g-entra)"></i>Entrou</dt><dd class="num">${R$(en)}</dd></div><div><dt><i style="--c:var(--g-sai)"></i>Saiu</dt><dd class="num">${R$(sa)}</dd></div></dl></section>
      ${cl.length ? `<section class="secao"><div class="bloco-t"><h2>${letras('Gastos')}</h2></div><ul class="cats">${cl.map(([c, v]) => `<li><span>${esc(c)}</span><span class="valor num">${R$(v)}</span><span class="t"><i style="width:${(v / mx) * 100}%"></i></span></li>`).join('')}</ul></section>` : ''}</div>
      <div><section class="secao">${grafMeses(serie)}</section>
      ${receber.length ? `<section class="secao"><div class="bloco-t"><h2>${letras('A receber')}</h2><span class="valor num">${R$(soma(receber))}</span></div><ul class="linhas lancs">${receber.map(linha).join('')}</ul></section>` : ''}
      <section><div class="bloco-t"><h2>${letras('Lançamentos')}</h2></div>${pagos.length ? `<ul class="linhas lancs">${pagos.sort((a, b) => b.data.localeCompare(a.data)).map(linha).join('')}</ul>` : vazio(`Nada lançado em ${nomeMes(mes)}.`)}</section></div></div></div>`;
  },

  pessoal() {
    const ab = db.tarefas.filter((t) => !t.feita).sort((a, b) => (a.data || '9').localeCompare(b.data || '9')), ft = db.tarefas.filter((t) => t.feita).sort((a, b) => b.feita.localeCompare(a.feita));
    const cp = db.compromissos.filter((c) => c.data >= hoje()).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 5);
    const sem = [...Array(7)].map((_, i) => mais(hoje(), i - 6));
    return `<div class="pagina"><div class="cabeca"><h1>${letras('Pessoal')}</h1></div><div class="duas"><div><section class="secao"><div class="bloco-t"><h2>${letras('Tarefas')}</h2></div><form class="rapida" data-rapida="tarefa"><label class="oculto" for="rt">Nova tarefa</label><input id="rt" name="t" placeholder="Nova tarefa" autocomplete="off" maxlength="120"><button class="bt p">Adicionar</button></form>${ab.length ? `<ul class="linhas tarefas">${ab.map(linhaTarefa).join('')}</ul>` : vazio('Nada pendente.')}${ft.length ? `<details class="op"><summary>Concluídas (${ft.length})</summary><ul class="linhas tarefas">${ft.slice(0, 30).map(linhaTarefa).join('')}</ul></details>` : ''}</section>
      <section class="secao"><div class="bloco-t"><h2>${letras('Compromissos')}</h2>${bt('novo-compromisso', ic('mais') + 'Compromisso', 'm')}</div>${cp.length ? `<ul class="hist">${cp.map((c) => `<li><span class="hora num">${curta(c.data)}</span><div><button type="button" class="quem" data-ac="editar" data-k="compromisso" data-id="${c.id}">${esc(c.titulo)}</button><p class="sub">${esc([c.hora, c.local].filter(Boolean).join(', '))}</p></div></li>`).join('')}</ul>` : vazio('Nenhum compromisso à frente.')}</section></div>
      <div><section class="secao"><div class="bloco-t"><h2>${letras('Hábitos')}</h2>${bt('novo-habito', ic('mais') + 'Hábito', 'm')}</div>${db.habitos.length ? `<table class="habitos"><thead><tr><th scope="col"><span class="oculto">Hábito</span></th>${sem.map((d) => `<th scope="col">${d === hoje() ? 'hoje' : dt(d).toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3)}</th>`).join('')}</tr></thead><tbody>${db.habitos.map((h) => `<tr><th scope="row"><button type="button" class="quem" data-ac="editar" data-k="habito" data-id="${h.id}">${esc(h.nome)}</button></th>${sem.map((d) => `<td><button type="button" class="estrela" data-ac="habito" data-id="${h.id}" data-d="${d}" aria-pressed="${h.dias.includes(d)}" aria-label="${esc(h.nome)}, ${curta(d)}">${ESTRELA}</button></td>`).join('')}</tr>`).join('')}</tbody></table>` : vazio('Água, treino, leitura: marque um por dia.')}</section>
      <section class="secao"><div class="bloco-t"><h2>${letras('Anotações')}</h2>${bt('novo-nota', ic('mais') + 'Anotação', 'm')}</div>${db.notas.length ? `<div class="notas">${[...db.notas].reverse().map((n) => `<button type="button" class="nota" data-ac="editar" data-k="nota" data-id="${n.id}">${esc(n.texto)}</button>`).join('')}</div>` : vazio('Nenhuma anotação.')}</section></div></div></div>`;
  }
};
T.perfil = () => {
  const p = db.perfil, tem = p.bio || p.areas?.length || p.musica || p.foto, m = p.musica && tocador(p.musica);
  return `<section class="palco faixa"><div class="faixa-in"><span class="foto">${retratoPerfil()}</span><div><h1>${letras(p.nome || 'Marise')}</h1><p>${esc(p.titulo || 'Médica veterinária')}</p>${bt('perfil', tem ? ic('lapis') + 'Editar perfil' : 'Montar perfil', tem ? 'm fio' : 'p')}</div></div></section>
    ${tem ? `<div class="pagina"><div class="duas"><div>${p.bio ? `<section class="secao"><div class="bloco-t"><h2>${letras('Sobre mim')}</h2></div><p class="bio">${esc(p.bio)}</p></section>` : ''}
    ${p.areas?.length ? `<section class="secao"><div class="bloco-t"><h2>${letras('Áreas que gosto')}</h2></div><ul class="areas">${p.areas.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></section>` : ''}</div>
    <div>${m ? `<section class="secao"><div class="bloco-t"><h2>${letras('Minha música')}</h2></div><iframe class="tocador" src="${m.src}" title="Tocador do ${m.onde}" ${m.alt ? `style="height:${m.alt}px"` : 'style="aspect-ratio:16/9"'} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></section>` : ''}</div></div></div>` : ''}`;
};
const mesNav = (k, m) => `<div class="mes"><button type="button" class="redondo" data-ac="mes" data-k="${k}" data-n="-1" aria-label="Mês anterior">${ic('esq')}</button><span class="gordo" aria-live="polite">${nomeMes(m)}</span><button type="button" class="redondo" data-ac="mes" data-k="${k}" data-n="1" aria-label="Próximo mês">${ic('dir')}</button></div>`;
const linhaVac = (v) => { const n = v.aplicada ? 0 : faltam(v.data); return `<li><span class="hora num">${curta(v.aplicada || v.data)}</span><div><button type="button" class="quem" data-ac="editar" data-k="vacina" data-id="${v.id}">${esc(v.nome)}</button><p class="sub ${n < 0 ? 'atraso' : ''}">${v.aplicada ? esc(v.lote ? 'Lote ' + v.lote : '') : n < 0 ? 'atrasou ' + quando(v.data) : n < 8 ? quando(v.data) : ''}</p></div>${v.aplicada ? '<span class="tipo feito">Aplicada</span>' : bt('aplicar', 'Aplicar', 'm', `data-id="${v.id}"`)}</li>`; };
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function listaPac(aba) {
  const q = semAcento(est.busca), bate = (p) => p && (!q || semAcento([p.nome, p.tutor, p.raca].join(' ')).includes(q));
  if (aba) {
    const l = cartas(1e5, 1e5).filter((c) => (aba === 'vacinas') === (c.k === 'vacina') && bate(pac(c.o.pac)));
    return l.length ? `<ul class="cartas" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:18px">${l.map((c) => cartaHtml(c).replace('</li>', `<div class="linha-ac" style="grid-column:1/-1;justify-content:flex-start;margin-top:8px">${c.k === 'vacina' ? bt('aplicar', 'Aplicar', 'm', `data-id="${c.o.id}"`) : bt('concluir', 'Atender', 'm', `data-id="${c.o.id}"`)}${bt('editar', 'Remarcar', 'm fio', `data-k="${c.k}" data-id="${c.o.id}"`)}</div></li>`)).join('')}</ul>` : vazio(q ? 'Nada encontrado.' : aba === 'vacinas' ? 'Nenhuma vacina prevista.' : 'Nenhum retorno marcado.');
  }
  const l = db.pacientes.filter(bate).sort((a, b) => a.nome.localeCompare(b.nome));
  return l.length ? `<ul class="fichas">${l.map((p) => `<li><a class="ficha" href="#paciente/${p.id}">${retrato(p)}<p class="gordo">${esc(p.nome)}</p><p class="sub">${esc(p.tutor || nomeEsp(p.especie))}</p></a></li>`).join('')}</ul>` : vazio(q ? 'Nada encontrado.' : 'Nenhum paciente cadastrado.', q ? '' : bt('novo-paciente', 'Cadastrar paciente', 'p'));
}

/* ---------- gráficos ---------- */
function teto(v) { if (v <= 0) return 100; const p = 10 ** Math.floor(Math.log10(v)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((x) => x * p).find((x) => x >= v); }
const compacto = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : Math.round(v).toLocaleString('pt-BR'));
function grafMeses(s) {
  const W = 560, H = 230, x0 = 46, b = 200, topo = 14, mx = teto(Math.max(...s.map((x) => Math.max(x.e, x.s)))), y = (v) => b - (v / mx) * (b - topo), pw = (W - x0) / 6;
  const barra = (x, v, c) => { if (!v) return ''; const h = Math.max(3, b - y(v)), r = Math.min(4, h); return `<path d="M${x} ${b}v${-(h - r)}q0 ${-r} ${r} ${-r}h${22 - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="var(${c})"/>`; };
  return `<figure><svg class="graf" viewBox="0 0 ${W} ${H}" role="group" aria-label="Entradas e saídas dos últimos seis meses">${[0, mx / 2, mx].map((v) => `<line x1="${x0}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--linha)"/><text x="${x0 - 8}" y="${y(v) + 4}" text-anchor="end">${compacto(v)}</text>`).join('')}${s.map((m, i) => { const cx = x0 + pw * i + pw / 2; return `<g class="col" tabindex="0" role="img" data-dica="${nomeMes(m.k)}\nEntrou ${R$(m.e)}\nSaiu ${R$(m.s)}" aria-label="${nomeMes(m.k)}: entrou ${R$(m.e)}, saiu ${R$(m.s)}"><rect class="alvo" x="${cx - pw / 2 + 2}" y="0" width="${pw - 4}" height="${H}" rx="8"/>${barra(cx - 23, m.e, '--g-entra')}${barra(cx + 1, m.s, '--g-sai')}<text x="${cx}" y="${b + 21}" text-anchor="middle" class="${i === 5 ? 'forte' : ''}">${MESES[+m.k.slice(5) - 1].slice(0, 3)}</text></g>`; }).join('')}</svg></figure>`;
}
function grafPeso(ps) {
  const W = 560, H = 190, x0 = 14, x1 = W - 70, t0 = +dt(ps[0].d), t1 = +dt(ps.at(-1).d) || 1, v = ps.map((p) => p.kg), lo = Math.min(...v), hi = Math.max(...v), f = (hi - lo) * 0.25 || hi * 0.1 || 1;
  const x = (d) => x0 + ((+dt(d) - t0) / (t1 - t0 || 1)) * (x1 - x0), y = (k) => 150 - ((k - lo + f) / (hi - lo + 2 * f)) * 130;
  return `<figure><svg class="graf" viewBox="0 0 ${W} ${H}" role="group" aria-label="Peso ao longo do tempo"><path d="${ps.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)} ${y(p.kg).toFixed(1)}`).join('')}" fill="none" stroke="var(--g-sai)" stroke-width="2.500" stroke-linejoin="round"/>${ps.map((p) => `<g class="col" tabindex="0" role="img" data-dica="${curta(p.d)}\n${num(p.kg)} kg" aria-label="${curta(p.d)}: ${num(p.kg)} kg"><circle cx="${x(p.d)}" cy="${y(p.kg)}" r="17" fill="transparent"/><circle cx="${x(p.d)}" cy="${y(p.kg)}" r="5" fill="var(--g-sai)" stroke="var(--fundo)" stroke-width="2"/></g>`).join('')}<text class="forte" x="${x1 + 13}" y="${y(ps.at(-1).kg) + 4}">${num(ps.at(-1).kg)} kg</text><text x="${x0}" y="180">${curta(ps[0].d)}</text><text x="${x1}" y="180" text-anchor="end">${curta(ps.at(-1).d)}</text></svg></figure>`;
}
const dica = $('#dica');
function mostraDica(g) { dica.textContent = g.dataset.dica; const r = g.getBoundingClientRect(), d = dica.getBoundingClientRect(); dica.style.transform = `translate(${Math.max(8, Math.min(innerWidth - d.width - 8, r.left + r.width / 2 - d.width / 2))}px,${Math.max(8, r.top - d.height - 6)}px)`; dica.style.opacity = 1; }
for (const ev of ['pointerover', 'focusin']) document.addEventListener(ev, (e) => { const g = e.target.closest?.('[data-dica]'); if (g) mostraDica(g); else dica.style.opacity = 0; });

/* ---------- formulários ---------- */
function campo(c, v) {
  const val = v[c.n] ?? c.v ?? '', id = 'f-' + c.n, req = c.req ? 'required' : '';
  if (c.t === 'par') return `<div class="par">${c.c.map((x) => campo(x, v)).join('')}</div>`;
  if (c.t === 'cheque') return `<label class="cheque"><input type="checkbox" name="${c.n}" ${val ? 'checked' : ''}>${c.l}</label>`;
  if (c.t === 'especie') return `<fieldset class="campo" style="border:0;padding:0;margin:0"><legend class="oculto">Espécie</legend><div class="especies">${ESPECIES.map(([k, t]) => { const f = foto(k, window.Bichos3D?.PADRAO[k]); return `<label><input type="radio" name="especie" value="${k}" ${val === k ? 'checked' : ''}>${f ? `<img src="${f}" alt="">` : ''}${t}</label>`; }).join('')}</div></fieldset>`;
  if (c.t === 'cor') return `<fieldset class="campo" style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:.94rem;margin-bottom:8px">Cor</legend><div class="cores">${CORES.map((k, i) => `<label style="--c:${k}"><input type="radio" name="cor" value="${k}" ${val === k ? 'checked' : ''} aria-label="Cor ${i + 1}"></label>`).join('')}</div></fieldset>`;
  if (c.t === 'texto') return `<p>${c.l}</p>`;
  if (c.t === 'foto') return `<div class="escolhe-foto"><span class="foto">${retratoPerfil()}</span><button type="button" class="bt m" data-foto>Escolher foto</button><button type="button" class="bt m perigo" data-tira ${val ? '' : 'hidden'}>Tirar</button><input type="hidden" name="${c.n}" value="${esc(val)}"><input type="file" accept="image/*" hidden></div>`;
  if (c.t === 'fichas') return `<fieldset class="campo" style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:.94rem;margin-bottom:8px">${c.l}</legend><div class="areas">${[...new Set([...c.op, ...(val || [])])].map((o) => `<label><input type="checkbox" name="${c.n}" value="${esc(o)}" ${val?.includes?.(o) ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div></fieldset>`;
  let i;
  if (c.t === 'select') i = `<select id="${id}" name="${c.n}" ${req}>${c.op.map((o) => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}" ${String(val) === String(k) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
  else if (c.t === 'area') i = `<textarea id="${id}" name="${c.n}" ${req} maxlength="4000">${esc(val)}</textarea>`;
  else i = `<input id="${id}" name="${c.n}" type="${c.t === 'valor' ? 'text' : c.t || 'text'}" ${c.t === 'valor' ? 'inputmode="decimal"' : ''} value="${esc(c.t === 'valor' ? num(val) : val)}" ${req} ${c.at || ''} maxlength="160" autocomplete="off">`;
  return `<label class="campo"><span>${c.l}</span>${i}</label>`;
}
function abrir(html) { folha.innerHTML = html; if (!folha.open) folha.showModal(); folha.scrollTop = 0; }
const tituloJ = (t) => `<div class="form-t"><h2>${letras(t)}</h2><button type="button" class="redondo" data-ac="fechar" aria-label="Fechar">${ic('fecha')}</button></div>`;
function form({ t, campos, op, v = {}, ok = 'Salvar', salvar, apagar }) {
  abrir(`<form class="form" method="dialog">${tituloJ(t)}${campos.map((c) => campo(c, v)).join('')}${op ? `<details class="op"><summary>Mais opções</summary><div>${op.map((c) => campo(c, v)).join('')}</div></details>` : ''}<div class="form-f">${apagar ? '<button type="button" class="bt perigo" data-apagar>Apagar</button>' : ''}<button class="bt p">${ok}</button></div></form>`);
  const f = $('form', folha), tds = [...campos, ...(op || [])].flatMap((c) => (c.t === 'par' ? c.c : [c])).filter((c) => c.n);
  const primeiro = $('input:not([type=radio],[type=checkbox]),select,textarea', f); if (primeiro && matchMedia('(pointer:fine)').matches) primeiro.focus();
  f.addEventListener('submit', (e) => {
    e.preventDefault(); const r = {};
    for (const c of tds) { const el = f.elements[c.n]; r[c.n] = c.t === 'fichas' ? $$(`[name=${c.n}]:checked`, f).map((x) => x.value) : c.t === 'cheque' ? el.checked : c.t === 'valor' ? lerValor(el.value) : String(el.value ?? '').trim(); }
    for (const c of tds) if (c.req && !r[c.n]) { const el = f.elements[c.n]; el.setCustomValidity?.(c.t === 'valor' ? 'Digite um valor maior que zero.' : 'Preencha este campo.'); el.reportValidity?.(); el.addEventListener('input', () => el.setCustomValidity(''), { once: true }); return; }
    for (const c of tds) { const erro = r[c.n] && c.vale?.(r[c.n]); if (erro) { const el = f.elements[c.n]; el.setCustomValidity(erro); el.reportValidity(); el.addEventListener('input', () => el.setCustomValidity(''), { once: true }); return; } }
    folha.close(); salvar(r);
  });
  $('[data-apagar]', f)?.addEventListener('click', () => { folha.close(); apagar(); });
  return f;
}
const opPac = () => [...db.pacientes].sort((a, b) => a.nome.localeCompare(b.nome)).map((p) => [p.id, p.tutor ? `${p.nome} (${p.tutor})` : p.nome]);
function precisaPac(fn) { if (db.pacientes.length) return fn(); E.paciente(null, {}, (id) => fn(id)); }
const guarda = (lista, o, r) => { if (o) Object.assign(o, r); else { o = { id: uid(), ...r }; db[lista].push(o); } return o; };
const tira = (lista, id, msg) => mudar(() => { db[lista] = db[lista].filter((x) => x.id !== id); }, msg);
const acha = (lista, id) => db[lista].find((x) => x.id === id);

const E = {
  paciente(o, _p, depois) {
    form({ t: o ? 'Editar paciente' : 'Novo paciente', v: o || { especie: 'cachorro', cor: '#c98545' },
      campos: [{ t: 'especie', n: 'especie' }, { t: 'cor', n: 'cor' }, { n: 'nome', l: 'Nome', req: 1 }, { t: 'par', c: [{ n: 'tutor', l: 'Tutor' }, { n: 'fone', l: 'WhatsApp', t: 'tel' }] }],
      op: [{ t: 'par', c: [{ n: 'raca', l: 'Raça' }, { n: 'sexo', l: 'Sexo', t: 'select', op: [['', ''], 'fêmea', 'macho', 'fêmea castrada', 'macho castrado'] }] }, { t: 'par', c: [{ n: 'nasc', l: 'Nascimento', t: 'date', at: `max="${hoje()}"` }, ...(o ? [] : [{ n: 'peso', l: 'Peso (kg)', t: 'valor' }])] }, { n: 'alergias', l: 'Alergias' }, { n: 'obs', l: 'Notas', t: 'area' }],
      salvar(r) { let id; const { peso, ...d } = r; mudar(() => { const x = guarda('pacientes', o, d); x.pesos ||= []; if (peso) x.pesos.push({ d: hoje(), kg: peso }); id = x.id; }, 'Paciente salvo'); if (depois) depois(id); else location.hash = '#paciente/' + id; },
      apagar: o && (() => { location.hash = '#pacientes'; mudar(() => { db.pacientes = db.pacientes.filter((x) => x !== o); db.consultas = db.consultas.filter((x) => x.pac !== o.id); db.vacinas = db.vacinas.filter((x) => x.pac !== o.id); }, `${o.nome} e o histórico foram apagados`); }) });
    const f = $('form', folha);
    if (!o) $$('[name=especie]', f).forEach((r) => r.addEventListener('change', () => { const c = window.Bichos3D?.PADRAO[r.value], q = $(`[name=cor][value="${c}"]`, f); if (q) { q.checked = true; pinta(); } }));
    const pinta = () => { const c = f.elements.cor.value; $$('.especies label', f).forEach((l) => { const i = $('input', l), im = $('img', l); if (im) im.src = foto(i.value, i.checked && c ? c : window.Bichos3D.PADRAO[i.value]); }); };
    f.addEventListener('change', (e) => { if (['cor', 'especie'].includes(e.target.name)) pinta(); }); pinta();
  },
  consulta(o, p = {}) {
    precisaPac((novo) => form({ t: o ? 'Atendimento' : p.tipo === 'Retorno' ? 'Novo retorno' : 'Novo atendimento', v: o || { pac: novo || p.pac, data: p.data || hoje(), tipo: p.tipo || 'Consulta' },
      campos: [{ n: 'pac', l: 'Paciente', t: 'select', op: opPac(), req: 1 }, { t: 'par', c: [{ n: 'data', l: 'Dia', t: 'date', req: 1 }, { n: 'hora', l: 'Hora', t: 'time' }] }, { n: 'tipo', l: 'Tipo', t: 'select', op: TIPOS }, { n: 'motivo', l: 'Motivo' }, ...(o?.feita ? [{ n: 'conduta', l: 'Conduta', t: 'area' }] : [])],
      salvar: (r) => mudar(() => { if (o && o.data !== r.data) o.avisado = ''; guarda('consultas', o, r); }, 'Atendimento salvo'), apagar: o && (() => tira('consultas', o.id, 'Atendimento apagado')) }));
  },
  vacina(o, p = {}) {
    precisaPac((novo) => form({ t: o ? 'Vacina' : 'Nova vacina', v: o || { pac: novo || p.pac, data: p.data || hoje() },
      campos: [{ n: 'pac', l: 'Paciente', t: 'select', op: opPac(), req: 1 }, { n: 'nome', l: 'Vacina', req: 1, at: 'list="vacs"' }, o?.aplicada ? { t: 'par', c: [{ n: 'aplicada', l: 'Aplicada em', t: 'date', req: 1 }, { n: 'lote', l: 'Lote' }] } : { n: 'data', l: 'Data prevista', t: 'date', req: 1 }],
      salvar: (r) => mudar(() => { if (o && r.data && o.data !== r.data) o.avisado = ''; guarda('vacinas', o, r); }, 'Vacina salva'), apagar: o && (() => tira('vacinas', o.id, 'Vacina apagada')) }));
    const f = $('form', folha); if (f?.elements.nome && !f.elements.especie) f.insertAdjacentHTML('beforeend', `<datalist id="vacs">${[...new Set(['Antirrábica', 'V8', 'V10', 'Gripe canina', 'Giárdia', 'V3', 'V4', 'V5', ...db.vacinas.map((v) => v.nome)])].map((x) => `<option value="${esc(x)}">`).join('')}</datalist>`);
  },
  compromisso(o, p = {}) {
    form({ t: o ? 'Compromisso' : 'Novo compromisso', v: o || { data: p.data || hoje() }, campos: [{ n: 'titulo', l: 'O quê', req: 1 }, { t: 'par', c: [{ n: 'data', l: 'Dia', t: 'date', req: 1 }, { n: 'hora', l: 'Hora', t: 'time' }] }, { n: 'local', l: 'Onde' }],
      salvar: (r) => mudar(() => guarda('compromissos', o, r), 'Compromisso salvo'), apagar: o && (() => tira('compromissos', o.id, 'Compromisso apagado')) });
  },
  tarefa(o) {
    form({ t: o ? 'Tarefa' : 'Nova tarefa', v: o || {}, campos: [{ n: 'titulo', l: 'O quê', req: 1 }, { n: 'data', l: 'Para quando', t: 'date' }], salvar: (r) => mudar(() => guarda('tarefas', o, r), 'Tarefa salva'), apagar: o && (() => tira('tarefas', o.id, 'Tarefa apagada')) });
  },
  habito(o) {
    form({ t: o ? 'Hábito' : 'Novo hábito', v: o || {}, campos: [{ n: 'nome', l: 'Nome', req: 1 }], salvar: (r) => mudar(() => { const h = guarda('habitos', o, r); h.dias ||= []; }, 'Hábito salvo'), apagar: o && (() => tira('habitos', o.id, 'Hábito apagado')) });
  },
  nota(o) {
    form({ t: o ? 'Anotação' : 'Nova anotação', v: o || {}, campos: [{ n: 'texto', l: 'Texto', t: 'area', req: 1 }], salvar: (r) => mudar(() => guarda('notas', o, r), 'Anotação salva'), apagar: o && (() => tira('notas', o.id, 'Anotação apagada')) });
  },
  lanc(o, p = {}) {
    const tipo = o?.tipo || p.tipo, cats = [...new Set([...CAT[tipo], ...(o ? [o.cat] : [])])];
    form({ t: tipo === 'e' ? 'Recebi' : 'Gastei', v: o || { data: hoje(), area: est.area || (tipo === 'e' ? 'clinica' : 'pessoal'), cat: tipo === 's' ? 'Mercado' : cats[0], pago: true },
      campos: [{ n: 'valor', l: 'Valor', t: 'valor', req: 1 }, { n: 'desc', l: 'Descrição' }, { t: 'par', c: [{ n: 'cat', l: 'Categoria', t: 'select', op: cats }, { n: 'area', l: 'De onde', t: 'select', op: [['clinica', 'Clínica'], ['pessoal', 'Pessoal']] }] }, { n: 'data', l: 'Dia', t: 'date', req: 1 }, ...(tipo === 'e' ? [{ n: 'pago', l: 'Já recebi', t: 'cheque' }] : [])],
      salvar: (r) => mudar(() => { guarda('lancs', o, { pago: true, ...r, tipo }); }, tipo === 'e' ? 'Recebimento salvo' : 'Gasto salvo'), apagar: o && (() => tira('lancs', o.id, 'Lançamento apagado')) });
  },
  fixa(o) {
    form({ t: o ? 'Conta fixa' : 'Nova conta fixa', v: o || { dia: 5, area: est.area || 'pessoal', cat: 'Casa' }, campos: [{ n: 'nome', l: 'Nome', req: 1 }, { t: 'par', c: [{ n: 'valor', l: 'Valor', t: 'valor', req: 1 }, { n: 'dia', l: 'Vence no dia', t: 'number', at: 'min="1" max="31"', req: 1 }] }, { t: 'par', c: [{ n: 'cat', l: 'Categoria', t: 'select', op: CAT.s }, { n: 'area', l: 'De onde', t: 'select', op: [['clinica', 'Clínica'], ['pessoal', 'Pessoal']] }] }],
      salvar: (r) => mudar(() => { r.dia = Math.min(31, Math.max(1, Math.round(+r.dia) || 1)); const f = guarda('fixas', o, r); f.desde ||= hoje().slice(0, 7); }, 'Conta salva'), apagar: o && (() => tira('fixas', o.id, 'Conta apagada')) });
  }
};
function editarPerfil() {
  form({ t: 'Seu perfil', v: { nome: 'Marise', titulo: 'Médica veterinária', ...db.perfil },
    campos: [{ n: 'foto', t: 'foto' }, { t: 'par', c: [{ n: 'nome', l: 'Nome', req: 1 }, { n: 'titulo', l: 'Profissão' }] }, { n: 'bio', l: 'Biografia', t: 'area' }, { n: 'areas', l: 'Áreas que gosto', t: 'fichas', op: AREAS }, { n: 'outra', l: 'Outra área' },
      { n: 'musica', l: 'Música (link do Spotify, YouTube ou Deezer)', at: 'inputmode="url"', vale: (x) => (tocador(x) ? '' : 'Cole o link completo da música, copiado do Spotify, YouTube ou Deezer.') }],
    salvar(r) { const { outra, ...p } = r; p.areas = [...new Set([...p.areas, ...outra.split(',').map((x) => x.trim()).filter(Boolean)])]; mudar(() => { db.perfil = p; }, 'Perfil salvo'); } });
  const f = $('form', folha), arq = $('[type=file]', f), tira = $('[data-tira]', f), quadro = $('.escolhe-foto .foto', f);
  $('[data-foto]', f).onclick = () => arq.click();
  arq.onchange = async () => {
    if (!arq.files[0]) return;
    try { // corta em quadrado e reduz, para caber no aparelho e sincronizar rápido
      const b = await createImageBitmap(arq.files[0]), l = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = 400;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 400, 400); x.drawImage(b, (b.width - l) / 2, (b.height - l) / 2, l, l, 0, 0, 400, 400);
      f.elements.foto.value = c.toDataURL('image/jpeg', 0.84); quadro.innerHTML = `<img src="${f.elements.foto.value}" alt="">`; tira.hidden = false;
    } catch { avisar('Não consegui abrir esta imagem. Tente uma foto em JPG ou PNG.'); }
    arq.value = '';
  };
  tira.onclick = () => { f.elements.foto.value = ''; quadro.innerHTML = `<img class="mascote" src="${foto('coruja', '#f4ebe0')}" alt="">`; tira.hidden = true; };
}
const LISTA = { paciente: 'pacientes', consulta: 'consultas', vacina: 'vacinas', compromisso: 'compromissos', tarefa: 'tarefas', habito: 'habitos', nota: 'notas', lanc: 'lancs', fixa: 'fixas' };

/* ---------- ações ---------- */
const A = {
  perfil: () => editarPerfil(),
  fechar: () => folha.close(),
  tema() { const n = temaAtual() === 'escuro' ? 'claro' : 'escuro'; document.documentElement.dataset.tema = n; try { localStorage.setItem('marise:tema', n); } catch {} botaoTema(); },
  novo() { abrir(`<div class="form">${tituloJ('Anotar')}<div class="menu-novo">${[['novo-paciente', 'pata', 'Paciente'], ['novo-vacina', 'seringa', 'Vacina'], ['novo-compromisso', 'agenda', 'Compromisso'], ['novo-tarefa', 'check', 'Tarefa'], ['novo-gasto', 'moeda', 'Gastei'], ['novo-recebi', 'moeda', 'Recebi'], ['novo-nota', 'nota', 'Anotação']].map(([a, i, t]) => `<button type="button" data-ac="${a}">${ic(i)}${t}</button>`).join('')}</div></div>`); },
  editar(b) { const o = acha(LISTA[b.dataset.k], b.dataset.id); if (o) E[b.dataset.k](o); },
  'novo-paciente': () => E.paciente(), 'novo-tarefa': () => E.tarefa(), 'novo-habito': () => E.habito(), 'novo-nota': () => E.nota(), 'novo-fixa': () => E.fixa(),
  'novo-consulta': (b) => E.consulta(null, { pac: b.dataset.p, data: b.dataset.d }), 'novo-retorno': () => E.consulta(null, { tipo: 'Retorno' }),
  'novo-vacina': (b) => E.vacina(null, { pac: b.dataset.p }), 'novo-compromisso': (b) => E.compromisso(null, { data: b.dataset.d }),
  'novo-gasto': () => E.lanc(null, { tipo: 's' }), 'novo-recebi': () => E.lanc(null, { tipo: 'e' }),
  'novo-peso'(b) { const p = pac(b.dataset.p); form({ t: `Peso de ${p.nome}`, v: { d: hoje() }, campos: [{ t: 'par', c: [{ n: 'kg', l: 'Peso (kg)', t: 'valor', req: 1 }, { n: 'd', l: 'Dia', t: 'date', req: 1 }] }], salvar: (r) => mudar(() => { p.pesos = (p.pesos || []).filter((x) => x.d !== r.d); p.pesos.push(r); }, 'Peso salvo') }); },
  concluir(b) {
    const c = acha('consultas', b.dataset.id), p = pac(c.pac);
    form({ t: `Atender ${p?.nome || ''}`, ok: 'Concluir', v: { retorno: '', pago: true, conduta: c.conduta }, campos: [{ n: 'conduta', l: 'Conduta', t: 'area' }, { t: 'par', c: [{ n: 'valor', l: 'Valor', t: 'valor' }, { n: 'peso', l: 'Peso (kg)', t: 'valor' }] }, { n: 'pago', l: 'Já recebi', t: 'cheque' }, { n: 'retorno', l: 'Retorno', t: 'select', op: [['', 'Sem retorno'], [7, 'Em 7 dias'], [10, 'Em 10 dias'], [15, 'Em 15 dias'], [30, 'Em 30 dias']] }],
      salvar: (r) => mudar(() => {
        c.feita = true; c.conduta = r.conduta;
        if (r.peso && p) { p.pesos = (p.pesos || []).filter((x) => x.d !== hoje()); p.pesos.push({ d: hoje(), kg: r.peso }); }
        if (r.valor) db.lancs.push({ id: uid(), tipo: 'e', valor: r.valor, desc: `${c.tipo}: ${p?.nome || ''}`, cat: 'Atendimentos', data: hoje(), pago: r.pago, area: 'clinica' });
        if (r.retorno) db.consultas.push({ id: uid(), pac: c.pac, data: mais(hoje(), +r.retorno), hora: '', tipo: 'Retorno', motivo: c.motivo });
      }, r.retorno ? `Atendido. Retorno em ${curta(mais(hoje(), +r.retorno))}` : 'Malfeito, feito.', true) });
  },
  aplicar(b) {
    const v = acha('vacinas', b.dataset.id);
    form({ t: `${v.nome}: ${nomePac(v.pac)}`, ok: 'Aplicar', v: { d: hoje(), prox: '' }, campos: [{ t: 'par', c: [{ n: 'd', l: 'Aplicada em', t: 'date', req: 1 }, { n: 'lote', l: 'Lote' }] }, { n: 'prox', l: 'Próxima dose', t: 'select', op: [['', 'Não marcar'], ['21d', 'Em 21 dias'], ['30d', 'Em 30 dias'], ['6m', 'Em 6 meses'], ['12m', 'Em 1 ano']] }],
      salvar: (r) => mudar(() => { v.aplicada = r.d; v.lote = r.lote; if (r.prox) db.vacinas.push({ id: uid(), pac: v.pac, nome: v.nome, data: r.prox.endsWith('d') ? mais(r.d, parseInt(r.prox)) : maisMeses(r.d, parseInt(r.prox)) }); }, 'Vacina aplicada', true) });
  },
  avisado(b) { const o = acha(LISTA[b.dataset.k], b.dataset.id); setTimeout(() => mudar(() => { o.avisado = hoje(); }, 'Marcado como avisado')); return true; },
  tarefa(b) { const t = acha('tarefas', b.dataset.id), v = !t.feita; mudar(() => { t.feita = v ? hoje() : ''; }, v ? 'Malfeito, feito.' : '', v); },
  habito(b) { const h = acha('habitos', b.dataset.id), d = b.dataset.d; mudar(() => { h.dias = h.dias.includes(d) ? h.dias.filter((x) => x !== d) : [...h.dias, d]; }); },
  pagar(b) { const f = acha('fixas', b.dataset.id), mes = b.dataset.mes; mudar(() => { const d = mes === hoje().slice(0, 7) ? hoje() : venc(f, mes); db.lancs.push({ id: uid(), tipo: 's', valor: f.valor, desc: f.nome, cat: f.cat, area: f.area, data: d, pago: true, fixa: f.id, mes }); }, `${f.nome} paga`, true); },
  recebido(b) { const l = acha('lancs', b.dataset.id); mudar(() => { l.pago = true; l.data = hoje(); }, 'Recebimento salvo'); },
  dia(b) { est.dia = b.dataset.d; est.mes = est.dia.slice(0, 7); desenhar(true); },
  mes(b) { est[b.dataset.k] = maisMeses(est[b.dataset.k] + '-01', +b.dataset.n).slice(0, 7); desenhar(true); },
  'voltar-hoje'() { est.dia = hoje(); est.mes = hoje().slice(0, 7); desenhar(true); },
  area(b) { est.area = b.dataset.v; desenhar(true); },
  exemplos() { mudar(() => { const p = db.perfil; db = exemplos(); db.perfil = p; }); avisar('Dados fictícios. Apague em Ajustes.'); },
  ajustes() {
    abrir(`<div class="form">${tituloJ('Ajustes')}<p>${Sinc.ativo() ? esc(Sinc.situacao()) : 'Os dados ficam só neste navegador. Baixe uma cópia de vez em quando.'}</p><div class="menu-novo">${Sinc.ligavel() ? `<button type="button" data-ac="sinc">${ic('vaivem')}Sincronizar aparelhos</button>` : ''}<button type="button" data-ac="baixar">${ic('nota')}Baixar cópia</button><button type="button" data-ac="restaurar">${ic('ajuste')}Restaurar cópia</button><button type="button" data-ac="zerar">${ic('fecha')}${db.exemplo ? 'Apagar exemplos e começar' : 'Apagar todos os dados'}</button></div><input type="file" id="arq" accept="application/json,.json" hidden></div>`);
    $('#arq').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (!Array.isArray(o.pacientes)) throw 0; folha.close(); mudar(() => { db = limpar(o); }, 'Cópia restaurada'); } catch { avisar('Este arquivo não é uma cópia do site.'); } });
  },
  sinc() {
    const on = Sinc.ativo();
    abrir(`<div class="form">${tituloJ('Sincronizar aparelhos')}${on ? `<p class="sub">${esc(Sinc.situacao())}</p><p>Copie o link e abra no outro aparelho, ou digite lá, em Ajustes, este código:</p><p class="codigo">${Sinc.codigo()}</p><p class="sub">Guarde o código. Quem tiver ele vê todos os dados.</p><div class="form-f">${bt('sinc-sair', 'Desligar aqui', 'perigo')}${bt('sinc-link', 'Copiar link', 'p')}</div>`
      : `<p>Celular e computador com os mesmos dados. Eles são criptografados antes de sair do aparelho.</p><p id="passo" class="atraso" role="status"></p><div class="form-f" style="flex-wrap:wrap">${bt('sinc-codigo', 'Já tenho um código')}${db.exemplo ? '' : bt('sinc-ligar', 'Ligar neste aparelho', 'p')}</div>`}</div>`);
  },
  async 'sinc-ligar'(b) { b.disabled = true; try { await Sinc.criar(); if (b.isConnected && folha.open) A.sinc(); } catch { b.disabled = false; if (b.isConnected) $('#passo').textContent = 'Não consegui ligar agora. Confira a internet e tente de novo.'; } },
  async 'sinc-link'() { const l = `${location.origin}${location.pathname}#sincronizar/${Sinc.codigo()}`; try { await navigator.clipboard.writeText(l); folha.close(); avisar('Link copiado'); } catch { $('.codigo').textContent = l; } },
  'sinc-sair'() { Sinc.sair(); folha.close(); avisar('Sincronização desligada. Os dados continuam aqui.'); },
  'sinc-codigo': () => entrarSinc(),
  baixar() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db)], { type: 'application/json' })); a.download = `marise-${hoje()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  restaurar: () => $('#arq').click(),
  zerar() {
    if (db.exemplo) { folha.close(); location.hash = '#hoje'; mudar(() => { const p = db.perfil; db = structuredClone(VAZIO); db.perfil = p; }, 'Exemplos apagados'); return; }
    abrir(`<div class="form">${tituloJ('Apagar tudo?')}<p>Pacientes, agenda, finanças, anotações e perfil saem deste navegador. ${Sinc.ativo() ? 'A sincronização é desligada aqui, e os outros aparelhos continuam com os dados.' : 'Sem uma cópia baixada, não dá para recuperar.'}</p><div class="form-f">${bt('baixar', 'Baixar cópia')}${bt('zerar-ja', 'Apagar tudo', 'p')}</div></div>`);
  },
  'zerar-ja'() { Sinc.sair(); folha.close(); location.hash = '#hoje'; mudar(() => { db = structuredClone(VAZIO); }, 'Dados apagados'); }
};
document.addEventListener('click', (e) => {
  if (e.target === folha) { const r = folha.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) folha.close(); return; }
  const b = e.target.closest('[data-ac]'); if (b && A[b.dataset.ac]) { if (!A[b.dataset.ac](b) && b.tagName === 'A') e.preventDefault(); }
});
document.addEventListener('submit', (e) => { const f = e.target.closest('[data-rapida]'); if (!f) return; e.preventDefault(); const t = f.t.value.trim(); if (!t) return; mudar(() => db.tarefas.push({ id: uid(), titulo: t, data: '', feita: '' })); $('#rt')?.focus(); });
document.addEventListener('input', (e) => { if (e.target.id === 'busca') { est.busca = e.target.value; $('#lista').innerHTML = listaPac(rota()[1]); } });

function entrarSinc(cod = '') {
  if (!Sinc.ligavel()) return avisar('Este navegador não permite sincronizar.');
  form({ t: 'Entrar com código', ok: 'Sincronizar', v: { cod }, campos: [...(db.exemplo || semDados() ? [] : [{ t: 'texto', l: 'Os dados daqui serão juntados aos do outro aparelho.' }]), { n: 'cod', l: 'Código', req: 1 }],
    async salvar(r) {
      avisar('Buscando os dados…');
      try { if (await Sinc.entrar(r.cod)) avisar('Aparelhos sincronizados'); else { entrarSinc(r.cod); avisar('Código não encontrado. Confira as letras.'); } }
      catch { entrarSinc(r.cod); avisar('Não consegui buscar agora. Confira a internet.'); }
    } });
}

let tA;
function avisar(msg, desfaz) {
  const a = $('#aviso'); a.innerHTML = `<span>${esc(msg)}</span>${desfaz ? '<button type="button">Desfazer</button>' : ''}`; a.classList.add('on');
  if (desfaz) $('button', a).onclick = () => { a.classList.remove('on'); desfaz(); };
  clearTimeout(tA); tA = setTimeout(() => a.classList.remove('on'), 6000);
}

/* ---------- exemplos (tudo fictício) ---------- */
function exemplos() {
  const h = hoje(), o = structuredClone(VAZIO); o.exemplo = true;
  const P = (id, nome, especie, cor, tutor, raca, sexo, meses, x = {}) => o.pacientes.push({ id, nome, especie, cor, tutor, fone: '(00) 00000-0000', raca, sexo, nasc: maisMeses(h, -meses), alergias: '', obs: '', pesos: [], ...x });
  P('p1', 'Paçoca', 'cachorro', '#c98545', 'Lívia Prado', 'Sem raça definida', 'macho', 40, { alergias: 'dipirona', pesos: [[-300, 11.2], [-200, 12.4], [-95, 13.1], [-12, 12.6]].map(([d, kg]) => ({ d: mais(h, d), kg })) });
  P('p2', 'Nina', 'gato', '#2b2426', 'Otávio Reis', 'Pelo curto', 'fêmea castrada', 62, { pesos: [{ d: mais(h, -40), kg: 4.3 }] });
  P('p3', 'Algodão', 'coelho', '#f3ebe2', 'Bianca Melo', 'Mini lop', 'macho', 14);
  P('p4', 'Kiwi', 'ave', '#e7c348', 'Samuel Dias', 'Calopsita', 'fêmea', 20);
  P('p5', 'Tito', 'reptil', '#6f8250', 'Regina Alves', 'Jabuti', 'macho', 130);
  P('p6', 'Amora', 'cachorro', '#4a2c20', 'Caio Luz', 'Dachshund', 'fêmea', 9);
  P('p7', 'Farofa', 'roedor', '#e3c18f', 'Helô Nunes', 'Hamster sírio', 'macho', 8);
  P('p8', 'Estrela', 'cavalo', '#8a4f2c', 'Sítio Bela Vista', 'Mangalarga', 'fêmea', 84);
  const C = (pac, d, hora, tipo, motivo, x = {}) => o.consultas.push({ id: uid(), pac, data: mais(h, d), hora, tipo, motivo, ...x });
  C('p2', 0, '08:30', 'Consulta', 'Coceira na orelha', { feita: true, conduta: 'Limpeza e solução otológica por 7 dias.' });
  C('p1', 0, '14:30', 'Retorno', 'Peso e pele'); C('p6', 0, '16:00', 'Consulta', 'Primeira avaliação'); C('p3', 1, '09:00', 'Consulta', 'Dentes'); C('p8', 4, '07:30', 'Exame', 'Exame de rotina'); C('p4', 6, '10:00', 'Retorno', 'Muda de penas'); C('p5', -2, '', 'Retorno', 'Casco');
  C('p1', -12, '15:00', 'Consulta', 'Pele', { feita: true, conduta: 'Banho terapêutico semanal. Reavaliar em 12 dias.' });
  const V = (pac, nome, d, ap) => o.vacinas.push({ id: uid(), pac, nome, data: mais(h, d), ...(ap ? { aplicada: mais(h, d) } : {}) });
  V('p6', 'V10', -3); V('p1', 'Antirrábica', 5); V('p2', 'V4', 11); V('p1', 'V10', 160); V('p1', 'V10', -205, 1); V('p1', 'Antirrábica', -360, 1); V('p2', 'Antirrábica', -90, 1);
  o.compromissos.push({ id: uid(), titulo: 'Jantar com as amigas', data: h, hora: '20:00', local: '' }, { id: uid(), titulo: 'Dentista', data: mais(h, 3), hora: '11:00', local: 'Centro' });
  o.tarefas.push({ id: uid(), titulo: 'Comprar seringas', data: h, feita: '' }, { id: uid(), titulo: 'Renovar o seguro do carro', data: mais(h, 5), feita: '' }, { id: uid(), titulo: 'Reler o terceiro livro', data: '', feita: '' });
  o.habitos.push({ id: uid(), nome: 'Treino', dias: [-1, -3, -5].map((d) => mais(h, d)) }, { id: uid(), nome: 'Leitura', dias: [0, -1, -2, -4].map((d) => mais(h, d)) }, { id: uid(), nome: 'Água', dias: [-1, -2, -3, -6].map((d) => mais(h, d)) });
  o.notas.push({ id: uid(), texto: 'Congresso em março: ver passagem e inscrição.' }, { id: uid(), texto: 'Presente da mãe\n- vela\n- livro de receitas' });
  const L = (tipo, valor, desc, cat, data, area, pago = true) => { if (pago && data > h) data = h; o.lancs.push({ id: uid(), tipo, valor, desc, cat, data, area, pago }); };
  [[4200, 2650], [4650, 3100], [3900, 3350], [5100, 2900], [4800, 3050]].forEach(([e, s], i) => { const m = maisMeses(h.slice(0, 7) + '-10', i - 5); L('e', e, 'Atendimentos do mês', 'Atendimentos', m, 'clinica'); L('s', s * 0.4, 'Material', 'Material', m, 'clinica'); L('s', s * 0.6, 'Casa', 'Casa', m, 'pessoal'); });
  const m = h.slice(0, 7) + '-';
  L('e', 3200, 'Plantão', 'Plantão', m + '05', 'clinica'); L('e', 180, 'Consulta: Paçoca', 'Atendimentos', m + '11', 'clinica'); L('e', 1450, 'Atendimentos da semana', 'Atendimentos', m + '08', 'clinica'); L('e', 220, 'Consulta: Nina', 'Atendimentos', h, 'clinica', false);
  L('s', 640, 'Vacinas e seringas', 'Material', m + '04', 'clinica'); L('s', 712.4, 'Feira e mercado', 'Mercado', m + '07', 'pessoal'); L('s', 260, 'Combustível', 'Transporte', m + '06', 'pessoal'); L('s', 148.9, 'Cinema e lanche', 'Lazer', m + '09', 'pessoal');
  o.fixas.push({ id: 'f1', nome: 'Aluguel', valor: 1100, dia: 5, cat: 'Casa', area: 'pessoal', desde: h.slice(0, 7) }, { id: 'f2', nome: 'Internet', valor: 99.9, dia: 28, cat: 'Casa', area: 'pessoal', desde: h.slice(0, 7) });
  o.lancs.push({ id: uid(), tipo: 's', valor: 1100, desc: 'Aluguel', cat: 'Casa', area: 'pessoal', data: m + '05' > h ? h : m + '05', pago: true, fixa: 'f1', mes: h.slice(0, 7) });
  return o;
}

/* ---------- navegação ---------- */
const rota = () => { const [t, a] = location.hash.slice(1).split('/'); return [T[t] ? t : 'hoje', a]; };
const temaAtual = () => document.documentElement.dataset.tema || 'claro';
function botaoTema() { const e = temaAtual() === 'escuro', b = $('.tema'); b.innerHTML = ic(e ? 'sol' : 'lua') + (e ? 'Lumos' : 'Nox'); b.setAttribute('aria-label', e ? 'Lumos: usar tema claro' : 'Nox: usar tema escuro'); b.title = e ? 'Tema claro' : 'Tema escuro'; }
let cena = false, ultimo = '';
function montaCena() { const c = $('#palco3d'); if (c && window.Bichos3D && !cena) { try { window.Bichos3D.palco(c); cena = true; } catch { c.remove(); } } }
function desenhar(fica) {
  const [t, a] = rota(), html = T[t](a);
  $('.eu').innerHTML = retratoPerfil(); if (t === 'perfil') $('.eu').setAttribute('aria-current', 'page'); else $('.eu').removeAttribute('aria-current');
  if (fica && html === ultimo && tela.firstChild) { montaCena(); return; } // nada mudou: não interrompe a música nem a cena
  ultimo = html;
  const y = scrollY, velho = fica && t === 'hoje' ? $('#palco3d') : null;
  const foco = fica && document.activeElement?.dataset?.ac ? { ...document.activeElement.dataset } : null;
  if (!velho) { window.Bichos3D?.parar(); cena = false; }
  tela.innerHTML = html;
  // a cena 3D continua a mesma quando só os dados mudam
  if (velho) $('#palco3d')?.replaceWith(velho);
  montaCena();
  $('.menu').innerHTML = MENU.map(([k, n, i]) => `<a href="#${k}" ${k === t || (k === 'pacientes' && t === 'paciente') ? 'aria-current="page"' : ''}>${ic(i)}${n}</a>`).join('');
  document.title = t === 'hoje' ? 'Marise' : `${t === 'paciente' ? pac(a)?.nome || 'Paciente' : t === 'perfil' ? 'Perfil' : MENU.find((m) => m[0] === t)[1]} | Marise`;
  if (fica) { scrollTo(0, y); if (foco) { const e = $$('[data-ac]', tela).find((b) => Object.keys(foco).every((k) => b.dataset[k] === foco[k])); e?.focus({ preventScroll: true }); } }
  else scrollTo(0, 0);
}
/* link de sincronização: o código sai do endereço assim que é lido */
function linkSinc() { const [t, c] = location.hash.slice(1).split('/'); if (t !== 'sincronizar') return false; history.replaceState(null, '', location.pathname + location.search + '#hoje'); desenhar(); if (c) entrarSinc(c); return true; }
addEventListener('hashchange', () => { if (folha.open) folha.close(); if (linkSinc()) return; desenhar(); tela.focus({ preventScroll: true }); });
addEventListener('bichos3d', () => { if (rota()[0] === 'hoje') montaCena(); else desenhar(true); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !folha.open && !tela.contains(document.activeElement)) desenhar(true); });

$('.marca').innerHTML = letras('Marise'); $('.topo-fim .redondo').innerHTML = ic('ajuste');
botaoTema(); if (!linkSinc()) desenhar();
Sinc.iniciar({
  limpar, ler: () => db, perdeu: () => perdeu,
  ocupado: () => folha.open || (document.activeElement?.matches('#tela input') && !!document.activeElement.value),
  trocar(d) { const antes = db; db = d; if (!gravar(true)) { db = antes; return false; } $('#aviso').classList.remove('on'); desenhar(true); return true; }
});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
