'use strict';
/*
 * alice.js - lê o save do Alice: Madness Returns e grava <raiz>/alice.json para
 * a página: lembranças, garrafas, focinhos, Radula Rooms, armas, dentes,
 * capítulos, dificuldades e contadores. Só arquivos; a memória do jogo não é aberta.
 *
 * O jogo guarda cada perfil em
 *   Documentos/My Games/Alice Madness Returns/AliceGame/CheckPoint/<perfil>/PersistentData_PC.PSD
 *
 * A versão de PC não tem conquistas na Steam. A página usa a lista dos consoles
 * e confere cada uma pelo save. Quem joga com o MadnessPatch tem na mesma pasta
 * um Achievements.txt com as já obtidas, que também é aproveitado.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const psd = require('./psd');
const instalacao = require('./instalacao');

const RAIZ = path.join(__dirname, '..');
const SAIDA = path.join(RAIZ, 'alice.json');
const DADOS = path.join(RAIZ, 'docs', 'app', 'alice', 'dados.json');
const APP_ID = '19680';
const CHAVE = 'steam-' + APP_ID;
const FORMATO = 1;
const ARQUIVO = 'PersistentData_PC.PSD';
const EXTRA = 'Achievements.txt';
const PERFIS = path.join('My Games', 'Alice Madness Returns', 'AliceGame', 'CheckPoint');
const TENTATIVAS = 3;

/** Pasta Documentos segundo o Windows (pode ter sido movida ou estar no OneDrive). */
function documentos() {
  const saida = instalacao.regQuery('HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders', 'Personal');
  const m = saida && /Personal\s+REG_(?:EXPAND_)?SZ\s+(.+)/i.exec(saida);
  return m && m[1].trim().replace(/%([^%]+)%/g, (t, v) => process.env[v] || t);
}

/** Pastas CheckPoint que existem nesta máquina. */
function raizes(opts) {
  const o = opts || {};
  const docs = o.documentos || [
    documentos(),
    path.join(os.homedir(), 'Documents'),
    process.env.OneDrive && path.join(process.env.OneDrive, 'Documents'),
    process.env.OneDrive && path.join(process.env.OneDrive, 'Documentos'),
  ];
  const candidatas = docs.filter(Boolean).map((d) => path.join(d, PERFIS));
  const steam = o.bibliotecas ? null : instalacao.steamPath();
  for (const b of o.bibliotecas || (steam ? instalacao.bibliotecas(steam) : [])) {
    const usuario = path.join(b, 'steamapps', 'compatdata', APP_ID, 'pfx', 'drive_c', 'users', 'steamuser');
    candidatas.push(path.join(usuario, 'Documents', PERFIS), path.join(usuario, 'My Documents', PERFIS));
  }
  return [...new Set(candidatas)].filter((p) => {
    try { return fs.statSync(p).isDirectory(); } catch (e) { return false; }
  });
}

/** O save do perfil jogado por último, ou null. */
function acharSave(opts) {
  if (process.env.ALICE_SAVE) {
    try { return fs.statSync(process.env.ALICE_SAVE).isFile() ? process.env.ALICE_SAVE : null; } catch (e) { return null; }
  }
  let melhor = null;
  const olhar = (pasta) => {
    const file = path.join(pasta, ARQUIVO);
    try {
      const st = fs.statSync(file);
      if (st.isFile() && (!melhor || st.mtimeMs > melhor.mtime)) melhor = { file, mtime: st.mtimeMs };
    } catch (e) { /* sem save nesta pasta */ }
  };
  for (const raiz of raizes(opts)) {
    olhar(raiz);
    let perfis = [];
    try { perfis = fs.readdirSync(raiz, { withFileTypes: true }); } catch (e) { /* sem acesso */ }
    for (const p of perfis) if (p.isDirectory()) olhar(path.join(raiz, p.name));
  }
  return melhor && melhor.file;
}

let cacheCodigos = null;

/** Códigos do save citados no dados.json, por lista. */
function codigos() {
  if (cacheCodigos) return cacheCodigos;
  const d = JSON.parse(fs.readFileSync(DADOS, 'utf8'));
  cacheCodigos = {};
  for (const l of ['lembrancas', 'focinhos', 'garrafas']) cacheCodigos[l] = new Set(d.listas[l].map((r) => r.codigo).filter(Boolean));
  return cacheCodigos;
}

/** O que a página usa do conteúdo do save. */
function interpretar(buf) {
  const p = psd.lerPsd(buf);
  const c = codigos();
  for (const l of Object.keys(c)) p[l] = [...new Set(p[l])].filter((x) => c[l].has(x)).sort();
  const cap = /^Chapter(\d)/i.exec(p.mapa);
  delete p.mapa;
  return Object.assign(p, { capituloDoMapa: cap ? Number(cap[1]) : null, avanco: Math.round(p.avanco * 1000) / 1000, segundos: Math.round(p.segundos) });
}

/** Conquistas anotadas pelo MadnessPatch, pelo número na lista dos consoles; nulo sem o arquivo. */
function doExtra(file) {
  let txt;
  try { txt = fs.readFileSync(path.join(path.dirname(file), EXTRA), 'utf8'); } catch (e) { return null; }
  const m = /^UnlockFlag=(\d{1,20})\s*$/m.exec(txt);
  if (!m) return null;
  const bits = BigInt(m[1]);
  return Array.from({ length: 44 }, (_, i) => i + 1).filter((i) => (bits >> BigInt(i)) & 1n);
}

/** Monta o objeto do alice.json. Mensagens de erro não levam caminhos de arquivo. */
function construir({ file }) {
  const r = { generatedAt: new Date().toISOString(), jogo: 'alice', formato: FORMATO };
  if (!file) return Object.assign(r, { ok: false, error: 'no-save-found', message: 'No Alice: Madness Returns save found.' });
  let erro = null;
  for (let i = 0; i < TENTATIVAS; i++) {
    if (i) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
    try {
      const antes = fs.statSync(file);
      const lido = interpretar(fs.readFileSync(file));
      if (fs.statSync(file).mtimeMs !== antes.mtimeMs) { erro = null; continue; }   // gravado durante a leitura
      return Object.assign(r, { ok: true }, lido, {
        anotadas: doExtra(file),
        fonte: { saveModified: new Date(antes.mtimeMs).toISOString(), tamanho: antes.size },
      });
    } catch (e) {
      erro = e;
    }
  }
  const layout = erro instanceof psd.PsdErro;
  return Object.assign(r, {
    ok: false,
    error: layout ? 'parse-failed' : 'read-failed',
    message: layout ? 'unknown layout' : String((erro && erro.code) || 'read error'),
  });
}

module.exports = { SAIDA, DADOS, APP_ID, CHAVE, FORMATO, ARQUIVO, EXTRA, PERFIS, raizes, acharSave, codigos, interpretar, construir };
