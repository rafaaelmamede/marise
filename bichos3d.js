/* Bichos em 3D, modelados em código com o three.js (sem baixar modelos).
 * - Bichos3D.foto(especie, cor): retrato do paciente, como imagem.
 * - Bichos3D.palco(canvas): cena do Início (gato, cachorro e coruja).
 */
import * as THREE from 'three';

const VINHO = '#8f1a2e', OURO = '#e8b04a', PETROLEO = '#1b6480', NOITE = '#1c1518';
const mats = new Map();
function mat(cor, extra) {
  const k = cor + JSON.stringify(extra || '');
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.82, ...extra }));
  return mats.get(k);
}
const ESFERA = new THREE.SphereGeometry(1, 40, 28);
function malha(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; }
function bola(pai, m, p, s, r) {
  const o = malha(ESFERA, m);
  o.position.set(...p); o.scale.set(...(Array.isArray(s) ? s : [s, s, s]));
  if (r) o.rotation.set(...r);
  pai.add(o); return o;
}
function capsula(pai, m, p, raio, alt, r) {
  const o = malha(new THREE.CapsuleGeometry(raio, alt, 8, 20), m);
  o.position.set(...p); if (r) o.rotation.set(...r);
  pai.add(o); return o;
}
function tubo(pai, m, pontos, raio) {
  const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)));
  const o = malha(new THREE.TubeGeometry(curva, 32, raio, 14), m);
  pai.add(o);
  bola(o, m, pontos[pontos.length - 1], raio);
  return o;
}
function mistura(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }
function brilho(cor) { const h = {}; new THREE.Color(cor).getHSL(h); return h.l; }

function olhos(cabeca, x, y, z, r, iris) {
  const lista = [];
  for (const l of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(x * l, y, z); cabeca.add(g);
    if (iris) {
      bola(g, mat(iris, { roughness: 0.3 }), [0, 0, 0], [r * 1.25, r * 1.25, r * 0.7]);
      bola(g, mat('#0d0809', { roughness: 0.15 }), [0, 0, r * 0.32], [r * 0.72, r * 1.02, r * 0.5]);
    } else bola(g, mat('#170d0c', { roughness: 0.15 }), [0, 0, 0], [r, r * 1.12, r * 0.7]);
    bola(g, mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), [r * 0.3, r * 0.42, r * 0.72], r * 0.24);
    lista.push(g);
  }
  return lista;
}

/* Mamífero sentado: o corpo é igual, e cada espécie muda orelhas, focinho e rabo. */
function mamifero(especie, cor) {
  const g = new THREE.Group(), corpo = new THREE.Group(), cabeca = new THREE.Group();
  g.add(corpo); corpo.add(cabeca);
  const escuro = brilho(cor) < 0.2;
  const pelo = mat(cor);
  const claro = mat(especie === 'gato' && escuro ? mistura(cor, '#ffffff', 0.1) : mistura(cor, '#fff4e6', escuro ? 0.75 : 0.62));
  const sombra = mat(mistura(cor, '#2a1210', escuro ? 0.3 : 0.32));
  const rosa = mat('#e9a09a');
  const cauda = new THREE.Group(); corpo.add(cauda);

  bola(corpo, pelo, [0, 0.62, -0.05], [0.5, 0.62, 0.48]);
  bola(corpo, claro, [0, 0.66, 0.17], [0.33, 0.45, 0.3]);
  for (const l of [-1, 1]) {
    bola(corpo, pelo, [0.38 * l, 0.3, 0.02], [0.24, 0.3, 0.36]);
    bola(corpo, especie === 'cavalo' || especie === 'vaca' ? sombra : claro, [0.4 * l, 0.1, 0.36], [0.15, 0.1, 0.2]);
    capsula(corpo, pelo, [0.17 * l, 0.36, 0.4], 0.115, 0.42, [-0.08, 0, 0.04 * l]);
    bola(corpo, especie === 'cavalo' || especie === 'vaca' ? sombra : claro, [0.17 * l, 0.1, 0.47], [0.14, 0.1, 0.17]);
  }

  cabeca.position.set(0, 1.42, 0.08);
  bola(cabeca, pelo, [0, 0, 0], [0.54, 0.48, 0.47]);
  let ol;

  if (especie === 'gato') {
    for (const l of [-1, 1]) {
      const o = malha(new THREE.ConeGeometry(0.21, 0.42, 28), pelo);
      o.position.set(0.33 * l, 0.47, -0.02); o.rotation.z = -0.32 * l; o.scale.z = 0.55; cabeca.add(o);
      const d = malha(new THREE.ConeGeometry(0.13, 0.28, 24), rosa);
      d.position.set(0.32 * l, 0.44, 0.075); d.rotation.z = -0.32 * l; d.scale.z = 0.4; cabeca.add(d);
      bola(cabeca, claro, [0.1 * l, -0.15, 0.42], [0.14, 0.11, 0.1]);
      for (const k of [-1, 0, 1]) capsula(cabeca, mat(escuro ? '#d9cfc8' : '#fffaf4'), [0.4 * l, -0.13 + k * 0.055, 0.4], 0.006, 0.3, [0, 0.35 * l, Math.PI / 2 + k * 0.16 * l]);
    }
    bola(cabeca, rosa, [0, -0.08, 0.51], [0.05, 0.036, 0.035]);
    ol = olhos(cabeca, 0.22, 0.05, 0.4, 0.095, escuro ? '#e9b93d' : '#7fae62');
    tubo(cauda, pelo, [[0.2, 0.2, -0.4], [0.62, 0.16, -0.4], [0.82, 0.5, -0.3], [0.72, 0.86, -0.25], [0.86, 1.08, -0.22]], 0.085);
  } else if (especie === 'coelho') {
    for (const l of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(0.2 * l, 0.36, -0.05); o.rotation.z = -0.16 * l; cabeca.add(o);
      bola(o, pelo, [0, 0.4, 0], [0.135, 0.48, 0.09]);
      bola(o, rosa, [0, 0.4, 0.055], [0.075, 0.36, 0.05]);
      bola(cabeca, claro, [0.11 * l, -0.17, 0.4], [0.15, 0.12, 0.11]);
    }
    bola(cabeca, rosa, [0, -0.09, 0.5], [0.05, 0.036, 0.035]);
    bola(cabeca, mat('#fffaf2'), [0, -0.27, 0.45], [0.05, 0.065, 0.03]);
    ol = olhos(cabeca, 0.25, 0.04, 0.38, 0.09);
    bola(cauda, claro, [0, 0.32, -0.55], 0.17);
  } else if (especie === 'roedor') {
    for (const l of [-1, 1]) {
      bola(cabeca, pelo, [0.38 * l, 0.36, -0.05], [0.17, 0.17, 0.08]);
      bola(cabeca, rosa, [0.38 * l, 0.36, 0.01], [0.11, 0.11, 0.05]);
      bola(cabeca, claro, [0.27 * l, -0.16, 0.24], [0.27, 0.23, 0.24]);
    }
    bola(cabeca, claro, [0, -0.14, 0.4], [0.15, 0.12, 0.12]);
    bola(cabeca, rosa, [0, -0.07, 0.52], [0.045, 0.034, 0.03]);
    ol = olhos(cabeca, 0.23, 0.07, 0.4, 0.085);
    bola(cauda, rosa, [0, 0.25, -0.53], 0.08);
  } else if (especie === 'cavalo') {
    bola(cabeca, pelo, [0, -0.16, 0.36], [0.3, 0.28, 0.38], [0.35, 0, 0]);
    bola(cabeca, claro, [0, -0.27, 0.58], [0.27, 0.21, 0.2]);
    const crina = mat(mistura(cor, '#1a0d0a', 0.65));
    for (const l of [-1, 1]) {
      bola(cabeca, pelo, [0.26 * l, 0.5, -0.06], [0.1, 0.24, 0.07], [0, 0, -0.18 * l]);
      bola(cabeca, sombra, [0.1 * l, -0.24, 0.76], [0.04, 0.05, 0.03]);
    }
    for (let i = 0; i < 7; i++) { const a = -0.55 + i * 0.36; bola(corpo, crina, [0.03 * (i % 2 ? 1 : -1), 1.44 + Math.cos(a) * 0.47, 0.08 - Math.sin(a) * 0.46], [0.13, 0.17, 0.17]); }
    bola(cabeca, crina, [0.02, 0.36, 0.33], [0.13, 0.17, 0.12], [0.5, 0, 0.2]);
    ol = olhos(cabeca, 0.36, 0.07, 0.31, 0.09);
    tubo(cauda, crina, [[0, 0.5, -0.45], [0.25, 0.55, -0.7], [0.5, 0.25, -0.66], [0.6, 0.12, -0.55]], 0.12);
  } else if (especie === 'vaca') {
    const mancha = mat(brilho(cor) > 0.6 ? '#3a2320' : '#f7eee4');
    bola(cabeca, mat('#eeb0a6'), [0, -0.2, 0.36], [0.34, 0.23, 0.24]);
    for (const l of [-1, 1]) {
      bola(cabeca, l > 0 ? mancha : pelo, [0.6 * l, 0.16, -0.05], [0.22, 0.11, 0.08], [0, 0, -0.25 * l]);
      const c = malha(new THREE.ConeGeometry(0.075, 0.26, 18), mat('#f2e2c4')); c.position.set(0.26 * l, 0.52, 0); c.rotation.z = -0.3 * l; cabeca.add(c);
      bola(cabeca, mat('#a75f58'), [0.12 * l, -0.17, 0.585], [0.04, 0.05, 0.025]);
    }
    bola(cabeca, mancha, [0.25, 0.12, 0.13], [0.27, 0.31, 0.345]);
    bola(corpo, mancha, [-0.32, 0.78, -0.02], [0.22, 0.27, 0.32]);
    ol = olhos(cabeca, 0.24, 0.08, 0.42, 0.085);
    tubo(cauda, pelo, [[0.1, 0.35, -0.46], [0.5, 0.25, -0.5], [0.72, 0.5, -0.42]], 0.05);
    bola(cauda, mancha, [0.74, 0.56, -0.41], [0.1, 0.14, 0.1]);
  } else { // cachorro
    const orelha = sombra;
    for (const l of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(0.42 * l, 0.27, 0); o.rotation.z = 0.24 * l; cabeca.add(o);
      bola(o, orelha, [0.05 * l, -0.2, 0.02], [0.12, 0.32, 0.18]);
    }
    bola(cabeca, claro, [0, -0.15, 0.38], [0.25, 0.19, 0.24]);
    bola(cabeca, claro, [0, 0.13, 0.335], [0.09, 0.24, 0.14]);
    bola(cabeca, mat('#1a0f0e', { roughness: 0.3 }), [0, -0.05, 0.6], [0.09, 0.065, 0.06]);
    bola(cabeca, mat('#dd6b70'), [0, -0.31, 0.5], [0.075, 0.12, 0.035], [0.3, 0, 0]);
    ol = olhos(cabeca, 0.22, 0.06, 0.4, 0.085);
    tubo(cauda, pelo, [[0, 0.3, -0.45], [0.3, 0.4, -0.68], [0.5, 0.72, -0.62], [0.42, 0.98, -0.52]], 0.085);
  }
  g.userData = { corpo, cabeca, cauda, olhos: ol };
  return g;
}

function ave(especie, cor) {
  const g = new THREE.Group(), corpo = new THREE.Group(), cabeca = new THREE.Group();
  g.add(corpo); corpo.add(cabeca);
  const pena = mat(cor), claro = mat(mistura(cor, '#fff6ea', 0.6)), sombra = mat(mistura(cor, '#3a2320', 0.3));
  const bico = mat('#e6a23a', { roughness: 0.5 });
  const coruja = especie === 'coruja';
  bola(corpo, pena, [0, 0.72, 0], [0.5, 0.64, 0.46]);
  bola(corpo, claro, [0, 0.68, 0.16], [0.37, 0.5, 0.34]);
  const asas = [];
  for (const l of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(0.42 * l, 1.02, -0.02); corpo.add(a); asas.push(a);
    bola(a, coruja ? sombra : pena, [0.08 * l, -0.34, 0], [0.13, 0.46, 0.3], [0, 0, 0.1 * l]);
    bola(a, sombra, [0.1 * l, -0.54, -0.1], [0.1, 0.34, 0.2], [0.25, 0, 0.06 * l]);
    for (const k of [-1, 0, 1]) bola(corpo, bico, [0.18 * l + k * 0.07, 0.07, 0.24], [0.045, 0.05, 0.11]);
  }
  if (coruja) for (let f = 0; f < 3; f++) for (let c = -f - 1; c <= f + 1; c += 2) bola(corpo, sombra, [c * 0.07, 0.94 - f * 0.17, 0.44 + (f === 1 ? 0.045 : f === 2 ? 0.03 : 0)], [0.035, 0.05, 0.025]);
  bola(corpo, sombra, [0, 0.28, -0.42], [0.2, 0.09, 0.32], [-0.5, 0, 0]);
  cabeca.position.set(0, 1.42, 0.04);
  bola(cabeca, pena, [0, 0, 0], coruja ? [0.55, 0.46, 0.46] : [0.42, 0.41, 0.41]);
  const cone = malha(new THREE.ConeGeometry(coruja ? 0.075 : 0.13, coruja ? 0.2 : 0.3, 20), bico);
  let ol;
  if (coruja) {
    for (const l of [-1, 1]) {
      bola(cabeca, claro, [0.21 * l, 0.02, 0.29], [0.25, 0.27, 0.19]);
      bola(cabeca, sombra, [0.35 * l, 0.4, 0], [0.1, 0.21, 0.09], [0, 0, -0.5 * l]);
    }
    cone.position.set(0, -0.1, 0.5); cone.rotation.x = Math.PI - 0.35;
    ol = olhos(cabeca, 0.2, 0.05, 0.45, 0.115, '#eeb12f');
  } else {
    cone.position.set(0, -0.05, 0.47); cone.rotation.x = Math.PI / 2 + 0.55;
    for (const l of [-1, 1]) bola(cabeca, mat('#e8834f'), [0.27 * l, -0.09, 0.26], [0.09, 0.09, 0.06]);
    for (let i = 0; i < 3; i++) bola(cabeca, claro, [0, 0.47 + i * 0.05, 0.05 - i * 0.13], [0.05, 0.2, 0.07], [-0.35 - i * 0.35, 0, 0]);
    ol = olhos(cabeca, 0.21, 0.07, 0.34, 0.075);
  }
  cabeca.add(cone);
  g.userData = { corpo, cabeca, asas, olhos: ol };
  return g;
}

function tartaruga(cor) {
  const g = new THREE.Group(), corpo = new THREE.Group(), cabeca = new THREE.Group();
  g.add(corpo); corpo.add(cabeca);
  const pele = mat(mistura(cor, '#d8d59a', 0.5)), casco = mat(cor), placa = mat(mistura(cor, '#2a1a10', 0.4)), borda = mat(mistura(cor, '#f4e2b4', 0.45));
  bola(corpo, casco, [0, 0.52, -0.12], [0.78, 0.66, 0.8]);
  bola(corpo, borda, [0, 0.36, -0.12], [0.86, 0.15, 0.88]);
  const R = [0.78, 0.66, 0.8];
  const poe = (az, el, t) => {
    const n = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const o = malha(new THREE.CylinderGeometry(t, t * 1.12, 0.06, 6), placa);
    o.position.set(n.x * R[0], 0.52 + n.y * R[1], -0.12 + n.z * R[2]);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); corpo.add(o);
  };
  poe(0, Math.PI / 2, 0.21);
  for (let i = 0; i < 6; i++) poe(i * Math.PI / 3 + 0.5, 0.72, 0.18);
  for (const x of [-1, 1]) for (const z of [-1, 1]) bola(corpo, pele, [0.55 * x, 0.18, -0.1 + 0.52 * z], [0.2, 0.2, 0.24]);
  bola(corpo, pele, [0, 0.52, 0.68], [0.19, 0.24, 0.24]);
  cabeca.position.set(0, 0.86, 0.86);
  bola(cabeca, pele, [0, 0, 0], [0.34, 0.31, 0.33]);
  g.userData = { corpo, cabeca, olhos: olhos(cabeca, 0.17, 0.07, 0.25, 0.07) };
  g.scale.setScalar(1.12);
  return g;
}

const PADRAO = { cachorro: '#c98545', gato: '#8d8784', coelho: '#e9ddcf', ave: '#e7c348', roedor: '#d59a5b', reptil: '#6f8250', cavalo: '#8a4f2c', vaca: '#f3ebe2' };
function criar(especie, cor) {
  const c = cor || PADRAO[especie] || PADRAO.cachorro;
  if (especie === 'ave' || especie === 'coruja') return ave(especie, c);
  if (especie === 'reptil') return tartaruga(c);
  return mamifero(especie, c);
}

/* ---------- acessórios de bruxo ---------- */
function oculos(cabeca, x, y, z) {
  const m = mat('#e8b04a', { roughness: 0.35, metalness: 0.5 });
  for (const l of [-1, 1]) {
    const a = malha(new THREE.TorusGeometry(0.165, 0.02, 12, 40), m); a.position.set(x * l, y, z); a.rotation.y = 0.2 * l; cabeca.add(a);
    capsula(cabeca, m, [0.45 * l, y + 0.03, z - 0.18], 0.015, 0.28, [Math.PI / 2, 0.32 * l, 0]);
  }
  capsula(cabeca, m, [0, y + 0.03, z + 0.035], 0.017, 0.07, [0, 0, Math.PI / 2]);
}
function cachecol(corpo) {
  const n = 18;
  for (let i = 0; i < n; i++) {
    const o = malha(new THREE.TorusGeometry(0.375, 0.115, 14, 6, (Math.PI * 2) / n + 0.01), mat(i % 3 === 0 ? OURO : VINHO));
    o.rotation.set(Math.PI / 2, 0, (i / n) * Math.PI * 2);
    const g = new THREE.Group(); g.position.set(0, 1.06, 0.03); g.scale.set(1, 0.9, 0.95); g.add(o); corpo.add(g);
  }
  for (let i = 0; i < 6; i++) {
    const o = malha(new THREE.BoxGeometry(0.2, 0.095, 0.07), mat(i % 2 ? OURO : VINHO));
    o.position.set(0.23, 0.95 - i * 0.094, 0.43 + Math.sin(i * 0.5) * 0.06); corpo.add(o);
  }
}
function chapeu(cabeca) {
  const g = new THREE.Group(), m = mat('#5b1020'); g.position.set(0.03, 0.4, -0.03); g.rotation.set(-0.12, 0, -0.14); cabeca.add(g);
  const aba = malha(new THREE.CylinderGeometry(0.6, 0.62, 0.045, 48), m); g.add(aba);
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(0.36 * (1 - t) ** 0.85 + 0.015, t * 0.9)); }
  const geo = new THREE.LatheGeometry(pts, 36), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 0.9; pos.setX(i, pos.getX(i) + 0.3 * y ** 2.6); pos.setY(i, pos.getY(i) - 0.14 * y ** 4); }
  geo.computeVertexNormals();
  g.add(malha(geo, mat('#5b1020', { side: THREE.DoubleSide })));
  const fita = malha(new THREE.CylinderGeometry(0.352, 0.375, 0.1, 40), mat(OURO)); fita.position.y = 0.065; g.add(fita);
}
function carta() {
  const g = new THREE.Group();
  g.add(malha(new THREE.BoxGeometry(0.5, 0.33, 0.035), mat('#fff0dc')));
  const f = new THREE.Shape(); f.moveTo(-0.25, 0.165); f.lineTo(0.25, 0.165); f.lineTo(0, -0.04); f.closePath();
  const aba = malha(new THREE.ShapeGeometry(f), mat('#ecd3b2', { side: THREE.DoubleSide })); aba.position.z = 0.02; g.add(aba);
  const s = malha(new THREE.CylinderGeometry(0.06, 0.065, 0.03, 24), mat(VINHO, { roughness: 0.4 })); s.rotation.x = Math.PI / 2; s.position.set(0, -0.02, 0.035); g.add(s);
  return g;
}
function livro(w, h, d, cor) {
  const g = new THREE.Group(), capa = mat(cor);
  const p = malha(new THREE.BoxGeometry(w - 0.06, h - 0.07, d - 0.05), mat('#f6e6cf')); g.add(p);
  for (const y of [-1, 1]) { const c = malha(new THREE.BoxGeometry(w, 0.035, d), capa); c.position.y = y * (h / 2 - 0.018); g.add(c); }
  const lombada = malha(new THREE.BoxGeometry(w, h, 0.04), capa); lombada.position.z = d / 2; g.add(lombada);
  for (const x of [-1, 1]) { const f = malha(new THREE.BoxGeometry(0.035, h + 0.004, 0.045), mat(OURO)); f.position.set(x * w * 0.36, 0, d / 2 + 0.002); g.add(f); }
  return g;
}
function vela(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.36, 18), mat('#fff0dc', { emissive: '#d98a3c', emissiveIntensity: 0.28 })); g.add(c);
  const f = new THREE.Mesh(ESFERA, new THREE.MeshBasicMaterial({ color: '#ffd77a' })); f.scale.set(0.035, 0.085, 0.035); f.position.y = 0.27; g.add(f);
  g.userData = { y, chama: f, fase: x * 3 + y }; return g;
}

function luzes(cena, sombra) {
  cena.add(new THREE.HemisphereLight('#fff3e4', '#8a4a4a', 1.7));
  const s = new THREE.DirectionalLight('#fff0da', 2.5); s.position.set(-2.6, 5, 5);
  if (sombra) {
    s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.radius = 6; s.shadow.normalBias = 0.03;
    Object.assign(s.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 0.5, far: 16 });
  }
  cena.add(s);
  const c = new THREE.DirectionalLight('#ffb27a', 1.3); c.position.set(4, 2.5, -3); cena.add(c);
}

/* ---------- retratos dos pacientes ---------- */
let fot = null; const fotos = new Map();
function foto(especie, cor) {
  const k = especie + (cor || '');
  if (fotos.has(k)) return fotos.get(k);
  if (!fot) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(320, 320, false);
    const cena = new THREE.Scene(); luzes(cena, false);
    const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
    fot = { r, cena, cam };
  }
  const b = criar(especie, cor); b.rotation.y = -0.3; fot.cena.add(b);
  const cx = new THREE.Box3().setFromObject(b), c = cx.getCenter(new THREE.Vector3()), t = cx.getSize(new THREE.Vector3());
  const d = Math.max(t.x, t.y) / 2 / Math.tan((13 * Math.PI) / 180) * 1.05 + t.z / 2;
  fot.cam.position.set(0, c.y + 0.35, d); fot.cam.lookAt(c.x, c.y, 0);
  fot.r.render(fot.cena, fot.cam);
  const url = fot.r.domElement.toDataURL('image/png');
  fot.cena.remove(b); fotos.set(k, url);
  return url;
}

/* ---------- cena do Início ---------- */
let atual = null;
function palco(canvas) {
  if (atual) atual.parar();
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(); luzes(cena, true);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.ShadowMaterial({ opacity: 0.34 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

  const gato = criar('gato', NOITE); gato.position.set(0.02, 0, 0.5); gato.rotation.y = -0.06; oculos(gato.userData.cabeca, 0.22, 0.05, 0.5); cachecol(gato.userData.corpo);
  const cao = criar('cachorro', '#c67f3f'); cao.position.set(-1.55, 0, 0); cao.rotation.y = 0.22; cao.scale.setScalar(1.12); chapeu(cao.userData.cabeca);
  const coruja = criar('coruja', '#f4ebe0'); coruja.position.set(1.55, 0.72, 0); coruja.rotation.y = -0.24; coruja.scale.setScalar(0.9);
  const ca = carta(); ca.position.set(0, 0.3, 0.62); ca.rotation.set(-0.12, 0, 0.1); coruja.userData.corpo.add(ca);
  let y = 0;
  [[1.5, 0.27, 1.0, PETROLEO, 0.1], [1.3, 0.22, 0.92, '#c08a2c', -0.12], [1.36, 0.23, 0.95, '#7a1426', 0.05]].forEach(([w, h, d, c, g]) => {
    const l = livro(w, h, d, c); l.position.set(1.55, y + h / 2, 0); l.rotation.y = -0.2 + g; cena.add(l); y += h;
  });
  const bichos = [cao, gato, coruja]; bichos.forEach((b) => { b.userData.base = b.position.clone(); b.userData.giro = b.rotation.y; b.userData.t = -9; cena.add(b); });
  const velas = [[-2.55, 2.7, -0.9], [-0.62, 2.75, -1.1], [0.62, 2.95, -0.9], [2.6, 3.0, -1]].map((p) => { const v = vela(...p); cena.add(v); return v; });

  // faíscas do feitiço
  const N = 70, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3).fill(-99), vel = [];
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const faiscas = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd77a', size: 0.07, transparent: true, depthWrite: false })); faiscas.frustumCulled = false; cena.add(faiscas);
  let tF = -9;
  function feitico(p) {
    for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.9; pos.set([p.x, p.y, p.z], i * 3); vel[i] = [Math.cos(a) * e, 0.8 + Math.random() * 2, Math.sin(a) * e * 0.5 + 0.4]; }
    tF = t;
  }

  let t = 0, ant = 0, visivel = true, raf = 0, vivo = true;
  const mira = { x: 0, y: 0 }, olhar = { x: 0, y: 0 };
  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h;
    const tan = Math.tan((12 * Math.PI) / 180);
    const d = Math.max(5.7 / 2 / tan / cam.aspect, 3.55 / 2 / tan) + 0.8;
    cam.position.set(0, 2.1, d); cam.lookAt(0, 1.52, 0); cam.updateProjectionMatrix();
    desenha();
  }
  function desenha() { r.render(cena, cam); }
  function quadro(agora) {
    raf = 0; if (!vivo || !visivel) return;
    const dt = Math.min(0.05, Math.max(0, (agora - ant) / 1000)); ant = agora; t += dt;
    olhar.x += (mira.x - olhar.x) * dt * 5; olhar.y += (mira.y - olhar.y) * dt * 5;
    bichos.forEach((b, i) => {
      const u = b.userData, q = t - u.t;
      u.corpo.scale.y = 1 + Math.sin(t * 1.9 + i * 2) * 0.012;
      u.cabeca.rotation.y = olhar.x * 0.42 - u.giro * 0.4; u.cabeca.rotation.x = -olhar.y * 0.2; u.cabeca.rotation.z = Math.sin(t * 0.8 + i * 1.7) * 0.05;
      const pisca = (t + i * 1.3) % 4.2 < 0.13 ? 0.1 : 1; u.olhos.forEach((o) => { o.scale.y = pisca; });
      if (u.cauda) u.cauda.rotation.y = Math.sin(t * (b === cao ? (q < 2 ? 16 : 6) : 1.3)) * (b === cao ? 0.22 : 0.09);
      b.position.copy(u.base); b.rotation.y = u.giro;
      if (b === coruja) {
        const voo = q < 2.6 ? Math.sin((q / 2.6) * Math.PI) : 0;
        b.position.y += voo * 0.62; b.position.x -= voo * 0.25; b.rotation.y += Math.sin(q * 2.4) * voo * 0.3;
        u.asas.forEach((a, k) => { a.rotation.z = (k ? 1 : -1) * (voo * (1.35 + Math.sin(t * 17) * 0.6) + 0.02); });
      } else if (q < 0.9) {
        b.position.y += Math.abs(Math.sin((q / 0.9) * Math.PI * 2)) * 0.32 * (1 - q / 1.3);
        if (b === cao) b.rotation.y += (q / 0.9) * Math.PI * 2;
      }
    });
    velas.forEach((v) => { v.position.y = v.userData.y + Math.sin(t * 0.9 + v.userData.fase) * 0.07; v.userData.chama.scale.y = 0.085 + Math.sin(t * 11 + v.userData.fase * 5) * 0.009; });
    const f = t - tF;
    if (f < 1.6) {
      for (let i = 0; i < N; i++) { const v = vel[i]; v[1] -= 2.6 * dt; for (let k = 0; k < 3; k++) pos[i * 3 + k] += v[k] * dt; }
      geo.attributes.position.needsUpdate = true; faiscas.material.opacity = 1 - f / 1.6;
    } else faiscas.material.opacity = 0;
    desenha(); raf = requestAnimationFrame(quadro);
  }
  function anda() { if (!parado && vivo && visivel && !raf) { ant = performance.now(); raf = requestAnimationFrame(quadro); } }

  const raio = new THREE.Raycaster(), pt = new THREE.Vector2();
  function qual(e) {
    const q = canvas.getBoundingClientRect(); pt.set(((e.clientX - q.left) / q.width) * 2 - 1, -((e.clientY - q.top) / q.height) * 2 + 1);
    raio.setFromCamera(pt, cam);
    return bichos.find((b) => raio.intersectObject(b, true).length);
  }
  function reage(b) { b.userData.t = t; const p = b.position.clone(); p.y += 1.9; feitico(p); }
  const move = (e) => { const q = canvas.getBoundingClientRect(); mira.x = Math.max(-1, Math.min(1, ((e.clientX - q.left) / q.width) * 2 - 1)); mira.y = Math.max(-1, Math.min(1, -((e.clientY - q.top) / q.height) * 2 + 1)); if (e.target === canvas) canvas.style.cursor = qual(e) ? 'pointer' : ''; };
  const clique = (e) => { const b = qual(e); if (b && !parado) reage(b); };
  addEventListener('pointermove', move, { passive: true }); canvas.addEventListener('click', clique);
  const ro = new ResizeObserver(medir); ro.observe(canvas);
  const io = new IntersectionObserver((es) => { visivel = es[es.length - 1].isIntersecting; anda(); }); io.observe(canvas);
  medir(); if (parado) { faiscas.material.opacity = 0; desenha(); } anda();

  atual = {
    parar() { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); r.dispose(); atual = null; },
    feitico() { if (!parado) reage(gato); }
  };
  return atual;
}

window.Bichos3D = { foto, palco, PADRAO, feitico() { if (atual) atual.feitico(); }, parar() { if (atual) atual.parar(); } };
dispatchEvent(new Event('bichos3d'));
