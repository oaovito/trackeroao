'use strict';
/*
 * liesofp.js - lê o save do Lies of P e grava <raiz>/liesofp.json para a página:
 * itens reconhecidos, Humanidade, tempo de jogo e as conquistas da Steam. Só o
 * arquivo do save; a memória do jogo não é aberta.
 *
 * O jogo guarda cada personagem em
 *   <pasta do jogo>/LiesofP/Saved/SaveGames/<SteamID64>/SaveData-N_Character_K.sav
 * ou em %LOCALAPPDATA%/LiesofP/Saved/SaveGames. K alterna entre cópias, então
 * vale o arquivo mais recente.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const gvas = require('./gvas');
const biblioteca = require('./biblioteca');
const instalacao = require('./instalacao');
const conquistasSteam = require('./achievements');
const tempo = require('./tempo');

const RAIZ = path.join(__dirname, '..');
const SAIDA = path.join(RAIZ, 'liesofp.json');
const DADOS = path.join(RAIZ, 'docs', 'app', 'liesofp', 'dados.json');
const APP_ID = '1627720';
const CHAVE = 'steam-' + APP_ID;
const FORMATO = 1;
const ARQUIVO = /^SaveData-(\d+)_Character_\d+\.sav$/i;
const PAZ_DE_SOPHIA = 'Sequence_Monastery_Sophia_Room';
const TENTATIVAS = 3;

/** Pastas SaveGames que existem nesta máquina. */
function raizes(opts) {
  const o = opts || {};
  const saves = path.join('LiesofP', 'Saved', 'SaveGames');
  const candidatas = [];
  const steam = o.bibliotecas ? null : instalacao.steamPath();
  for (const b of o.bibliotecas || (steam ? instalacao.bibliotecas(steam) : [])) {
    candidatas.push(path.join(b, 'steamapps', 'common', 'Lies of P', saves));
    candidatas.push(path.join(b, 'steamapps', 'compatdata', APP_ID, 'pfx', 'drive_c', 'users', 'steamuser', 'AppData', 'Local', saves));
  }
  // Instalações de outras lojas, pela varredura de jogos.
  const achados = o.pastas || ((biblioteca.ultima() || {}).jogos || [])
    .filter((j) => j.pasta && biblioteca.normalizar(j.nome) === 'liesofp').map((j) => j.pasta);
  for (const p of achados) candidatas.push(path.join(p, saves));
  candidatas.push(path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), saves));
  return [...new Set(candidatas)].filter((p) => {
    try { return fs.statSync(p).isDirectory(); } catch (e) { return false; }
  });
}

/** O save de personagem mais recente, ou null. */
function acharSave(opts) {
  if (process.env.LIESOFP_SAVE) {
    try { return fs.statSync(process.env.LIESOFP_SAVE).isFile() ? process.env.LIESOFP_SAVE : null; } catch (e) { return null; }
  }
  let melhor = null;
  const olhar = (pasta) => {
    let nomes;
    try { nomes = fs.readdirSync(pasta); } catch (e) { return; }
    for (const n of nomes) {
      if (!ARQUIVO.test(n)) continue;
      const file = path.join(pasta, n);
      try {
        const st = fs.statSync(file);
        if (st.isFile() && (!melhor || st.mtimeMs > melhor.mtime)) melhor = { file, mtime: st.mtimeMs };
      } catch (e) { /* sumiu entre as duas chamadas */ }
    }
  };
  for (const raiz of raizes(opts)) {
    olhar(raiz);
    let contas = [];
    try { contas = fs.readdirSync(raiz, { withFileTypes: true }); } catch (e) { /* sem acesso */ }
    for (const c of contas) if (c.isDirectory()) olhar(path.join(raiz, c.name));
  }
  return melhor && melhor.file;
}

let cacheCodigos = null;

/** Todos os códigos do jogo citados no dados.json. */
function codigos() {
  if (cacheCodigos) return cacheCodigos;
  const d = JSON.parse(fs.readFileSync(DADOS, 'utf8'));
  const s = new Set();
  for (const l of Object.values(d.listas)) for (const i of l) if (i.codigo) for (const c of [].concat(i.codigo)) s.add(c);
  cacheCodigos = [...s].sort();
  return cacheCodigos;
}

/** O que a página usa do conteúdo do save. */
function interpretar(buf) {
  const t = gvas.topo(buf);
  const trecho = (nome) => t.itens.find((i) => i.nome === nome);
  const personagem = trecho('CharacterSaveData');
  if (!personagem) throw new gvas.GvasErro('save sem os dados do personagem');
  const cenas = trecho('CinematicSaveData');
  return {
    codigos: gvas.presentes(buf, personagem, codigos()),
    humanidade: gvas.inteiro(buf, personagem, 'AcquisitionHumanity'),
    pazDeSophia: !!cenas && gvas.presentes(buf, cenas, [PAZ_DE_SOPHIA]).length > 0,
  };
}

/** Conta da Steam: a da pasta do save ou, sem ela, a das estatísticas mais recentes do jogo. */
function contaSteam(file, steam) {
  const daPasta = tempo.contaDoSave(file);
  if (daPasta) return daPasta;
  const pasta = path.join(steam, 'appcache', 'stats');
  let melhor = null;
  try {
    for (const n of fs.readdirSync(pasta)) {
      const m = /^UserGameStats_(\d+)_(\d+)\.bin$/.exec(n);
      if (!m || m[2] !== APP_ID) continue;
      const q = fs.statSync(path.join(pasta, n)).mtimeMs;
      if (!melhor || q > melhor.q) melhor = { conta: Number(m[1]), q };
    }
  } catch (e) { /* sem estatísticas */ }
  return melhor && melhor.conta;
}

/** Conquistas e tempo de jogo segundo a Steam; nulos sem ela. */
function daSteam(file, opts) {
  const steam = (opts && opts.steam) || instalacao.steamPath();
  if (!steam) return { conquistas: null, horas: null };
  const conta = contaSteam(file, steam);
  const c = conta ? conquistasSteam.conquistas({ steam, conta, appId: APP_ID }) : null;
  const t = tempo.tempoDeJogo({ steam, save: file, appId: APP_ID });
  return {
    conquistas: c && {
      total: c.total,
      desbloqueadas: c.desbloqueadas,
      lista: c.lista.filter((a) => a.conquistada).map((a) => ({ chave: a.chave, em: a.em })),
    },
    horas: t ? Math.round(t.horas * 10) / 10 : null,
  };
}

/** Monta o objeto do liesofp.json. Mensagens de erro não levam caminhos de arquivo. */
function construir({ file, steam }) {
  const r = Object.assign({ generatedAt: new Date().toISOString(), jogo: 'liesofp', formato: FORMATO }, daSteam(file, { steam }));
  if (!file) return Object.assign(r, { ok: false, error: 'no-save-found', message: 'No Lies of P save found.' });
  let erro = null;
  for (let i = 0; i < TENTATIVAS; i++) {
    if (i) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
    try {
      const antes = fs.statSync(file);
      const lido = interpretar(fs.readFileSync(file));
      if (fs.statSync(file).mtimeMs !== antes.mtimeMs) { erro = null; continue; }   // gravado durante a leitura
      return Object.assign(r, { ok: true }, lido, {
        fonte: {
          slot: Number((ARQUIVO.exec(path.basename(file)) || [0, 1])[1]),
          saveModified: new Date(antes.mtimeMs).toISOString(),
          tamanho: antes.size,
        },
      });
    } catch (e) {
      erro = e;
    }
  }
  const layout = erro instanceof gvas.GvasErro;
  return Object.assign(r, {
    ok: false,
    error: layout ? 'parse-failed' : 'read-failed',
    message: layout ? 'unknown layout' : String((erro && erro.code) || 'read error'),
  });
}

/**
 * Completa a leitura com a anterior: um save fora do ar não apaga as conquistas
 * novas, e a Steam fora do ar não apaga as já lidas.
 */
function completar(r, atual, anterior) {
  for (const campo of ['conquistas', 'horas']) {
    if (atual[campo] !== null) r[campo] = atual[campo];
    else if (anterior && anterior[campo]) r[campo] = anterior[campo];
  }
  return r;
}

module.exports = { SAIDA, DADOS, APP_ID, CHAVE, FORMATO, ARQUIVO, raizes, acharSave, codigos, interpretar, construir, completar };
