'use strict';
/* Sincronização entre aparelhos, sem conta e sem senha (no molde da Carteirinha da Helen).
 * Um código sorteado (cerca de 104 bits) gera, no próprio aparelho, o endereço da cópia e a chave que a embaralha (AES-GCM).
 * O servidor só guarda o texto embaralhado: quem não tem o código não lê nada.
 * Cada aparelho compara o que mudou aqui, o que mudou lá e a última versão em comum, e junta os dois lados. */
const Sinc = (() => {
  const CH = 'marise:sinc', LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789', TAM = 21;
  let est = null, chaves = null, rodando = false, denovo = false, espera = 0, situacao = '', app = null;
  const lerEst = () => { try { return JSON.parse(localStorage.getItem(CH)); } catch { return null; } };
  est = lerEst();
  const lembrar = () => { try { if (est) localStorage.setItem(CH, JSON.stringify(est)); else localStorage.removeItem(CH); } catch { /* sem espaço: tenta na próxima */ } };
  const ligavel = () => !!(CONFIG.url && CONFIG.chave && globalThis.crypto?.subtle);

  /* ---------- código e chaves ---------- */
  function sorteia() {
    let r = '';
    while (r.length < TAM) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 248 && r.length < TAM) r += LETRAS[b % LETRAS.length];
    return r;
  }
  const limpa = (t) => String(t).split('/').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
  const certo = (c) => c.length === TAM && [...c].every((x) => LETRAS.includes(x));
  const bonito = (c) => c.match(/.{1,7}/g).join('-');
  async function deriva(codigo) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(codigo), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const p = (info) => ({ name: 'HKDF', hash: 'SHA-256', salt: e.encode('marise'), info: e.encode(info) });
    const id = [...new Uint8Array(await crypto.subtle.deriveBits(p('endereco'), k, 256))].map((b) => b.toString(16).padStart(2, '0')).join('');
    return { codigo, id, k: await crypto.subtle.deriveKey(p('conteudo'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
  }
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  async function fecha(c, d) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, c.k, new TextEncoder().encode(JSON.stringify(d))));
    const j = new Uint8Array(12 + x.length); j.set(iv); j.set(x, 12);
    return b64(j);
  }
  async function abre(c, t) {
    const u = Uint8Array.from(atob(t), (x) => x.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, c.k, u.subarray(12))));
    if (!Array.isArray(d?.pacientes)) throw new Error('cópia inválida');
    return app.limpar(d);
  }
  async function rpc(nome, corpo) {
    const r = await fetch(`${CONFIG.url}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: CONFIG.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw Object.assign(new Error('servidor ' + r.status), { recusou: r.status < 500 });
    return r.json();
  }

  /* ---------- junção ---------- */
  const fixo = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v));
  const igual = (a, b) => fixo(a) === fixo(b);
  const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const chave = (x) => (obj(x) ? x.id || x.d || fixo(x) : x); // fichas têm id; pesos, a data; hábitos são só datas
  /** b = última versão em comum, l = daqui, r = de lá. Se os dois mudaram o mesmo campo, vale o daqui. */
  function junta(b, l, r) {
    if (igual(l, r) || igual(b, r)) return l;
    if (igual(b, l)) return r;
    if (Array.isArray(l) && Array.isArray(r)) {
      const mapa = (a) => new Map((Array.isArray(a) ? a : []).map((x) => [chave(x), x])), B = mapa(b), L = mapa(l), R = mapa(r), sai = [];
      for (const id of new Set([...R.keys(), ...L.keys()])) {
        if (L.has(id) && R.has(id)) sai.push(junta(B.get(id), L.get(id), R.get(id)));
        else { const x = L.has(id) ? L.get(id) : R.get(id); if (!B.has(id) || !igual(B.get(id), x)) sai.push(x); } // novo, ou mexido de um lado e apagado do outro: fica
      }
      return sai;
    }
    if (obj(l) && obj(r)) {
      const s = {};
      for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = junta(obj(b) ? b[k] : undefined, l[k], r[k]); if (v !== undefined) s[k] = v; }
      return s;
    }
    return l === undefined ? r : l;
  }
  function juntaTudo(b, l, r) {
    const d = copia(junta(b, l, r));
    // perfil vazio quer dizer "nunca preenchido" (ou versão antiga do site), e não "apagado"
    const cheio = [l.perfil, r.perfil].filter((p) => p && Object.keys(p).length); if (cheio.length === 1) d.perfil = copia(cheio[0]);
    // a mesma conta fixa paga nos dois aparelhos vira um pagamento só
    const v = new Set(); d.lancs = d.lancs.filter((x) => { if (!x.fixa) return true; const k = x.fixa + x.mes; return v.has(k) ? false : v.add(k); });
    // paciente apagado aqui, mas com atendimento novo lá (ou o contrário): a ficha volta
    for (const x of [...d.consultas, ...d.vacinas]) if (!d.pacientes.some((p) => p.id === x.pac)) { const p = [l, r, b].map((f) => f?.pacientes?.find((q) => q.id === x.pac)).find(Boolean); if (p) d.pacientes.push(copia(p)); }
    return d;
  }

  /* ---------- vai e vem ---------- */
  const copia = (d) => JSON.parse(JSON.stringify(d));
  async function roda() {
    if (!est || !app || !ligavel() || app.ler().exemplo) return;
    if (rodando) { denovo = true; return; }
    rodando = true; clearTimeout(espera);
    try {
      for (let i = 0; i < 5 && est; i++) {
        const meu = est;
        if (chaves?.codigo !== meu.codigo) chaves = await deriva(meu.codigo);
        const c = chaves, r = await rpc('marise_ler', { p_id: c.id, p_versao: meu.versao });
        const la = !r ? null : r.dados ? await abre(c, r.dados) : meu.base;
        if (est !== meu) break;
        if (app.ocupado()) { espera = setTimeout(roda, 4000); break; } // janela aberta ou alguém digitando
        // se os dados daqui se perderam, vale a cópia de lá: vazio por falha não é "apagou tudo"
        const novo = !la ? copia(app.perdeu() ? meu.base : app.ler()) : app.perdeu() ? copia(la) : juntaTudo(meu.base, app.ler(), la);
        if (!igual(novo, app.ler()) && !app.trocar(copia(novo))) throw new Error('sem espaço no aparelho');
        let versao = r?.versao || 0;
        if (!la || !igual(novo, la)) {
          versao = await rpc('marise_gravar', { p_id: c.id, p_dados: await fecha(c, novo), p_versao: versao });
          if (!versao) continue; // outro aparelho gravou antes: lê de novo e junta
        }
        if (est !== meu) break;
        est = { codigo: meu.codigo, versao, base: novo, em: Date.now() }; lembrar();
        situacao = '';
        break;
      }
    } catch (e) { console.warn('Sincronização:', e.message); situacao = e.recusou ? 'A nuvem recusou a cópia. Baixe uma cópia dos dados por segurança.' : 'Sem conexão. Tento de novo sozinho.'; }
    rodando = false;
    if (denovo) { denovo = false; mudou(); }
  }
  function mudou() { if (!est) return; clearTimeout(espera); espera = setTimeout(roda, 1200); }
  addEventListener('online', () => roda());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) roda(); });
  setInterval(() => { if (!document.hidden) roda(); }, 60000);
  addEventListener('storage', (e) => { if (e.key === CH) { est = lerEst(); if (!est) clearTimeout(espera); } }); // ligada ou desligada em outra aba

  return {
    ligavel, mudou, roda, juntaTudo,
    iniciar(a) { app = a; roda(); },
    ativo: () => !!est,
    codigo: () => (est ? bonito(est.codigo) : ''),
    situacao: () => situacao || (est?.em ? `Atualizado às ${new Date(est.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` : 'Enviando…'),
    async criar() {
      const c = await deriva(sorteia()), d = copia(app.ler()), versao = await rpc('marise_gravar', { p_id: c.id, p_dados: await fecha(c, d), p_versao: 0 });
      if (!versao) throw new Error('não gravou');
      chaves = c; est = { codigo: c.codigo, versao, base: d, em: Date.now() }; situacao = ''; lembrar(); mudou();
    },
    /** Entra com um código e junta os dados daqui com os de lá. Devolve false se o código não existir. */
    async entrar(txt) {
      const cod = limpa(txt); if (!certo(cod)) return false;
      const c = await deriva(cod), r = await rpc('marise_ler', { p_id: c.id, p_versao: 0 }); if (!r) return false;
      await abre(c, r.dados);
      if (app.ler().exemplo) app.trocar(app.limpar({ perfil: app.ler().perfil }));
      chaves = c; est = { codigo: cod, versao: 0, base: app.limpar({}), em: 0 }; situacao = ''; lembrar(); await roda();
      return true;
    },
    sair() { est = null; situacao = ''; clearTimeout(espera); lembrar(); }
  };
})();
