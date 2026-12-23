'use strict';
/*
 * instalacao.js - verifica se o Sekiro está instalado nesta máquina.
 *
 * A pasta de save sobrevive à desinstalação, então consulta o
 * `appmanifest_814380.acf` da Steam e a chave de desinstalação no registro.
 *
 *   true  - jogo encontrado
 *   false - a Steam respondeu e o jogo não está lá
 *   null  - desconhecido (sem Steam, registro indisponível, disco ausente)
 *
 * Quem chama deve agir apenas no `false`.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const APP_ID = '814380';

function regQuery(chave, valor) {
  try {
    const args = ['query', chave];
    if (valor) args.push('/v', valor);
    return execFileSync('reg', args, { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    return null;                      // chave ausente, ou reg indisponível
  }
}

/** Onde o Steam está instalado, segundo o próprio registro dele. */
function steamPath() {
  const saida = regQuery('HKCU\\Software\\Valve\\Steam', 'SteamPath');
  if (!saida) return null;
  const m = /SteamPath\s+REG_SZ\s+(.+)/i.exec(saida);
  if (!m) return null;
  return m[1].trim().replace(/\//g, '\\');
}

/** Todas as bibliotecas da Steam (lê só os campos "path" do VDF). */
function bibliotecas(steam) {
  const libs = [steam];
  const vdf = path.join(steam, 'steamapps', 'libraryfolders.vdf');
  try {
    const txt = fs.readFileSync(vdf, 'utf8');
    const re = /"path"\s+"([^"]+)"/g;
    let m;
    while ((m = re.exec(txt))) libs.push(m[1].replace(/\\\\/g, '\\'));
  } catch (e) { /* sem o arquivo, fica só a pasta principal */ }
  return [...new Set(libs)];
}

/**
 * Devolve { instalado, evidencias, checagemValida }. `checagemValida` indica
 * se um `instalado: false` é confiável.
 */
function estado() {
  if (process.platform !== 'win32') {
    return { instalado: null, checagemValida: false, evidencias: ['fora do Windows: não sei checar'] };
  }

  const steam = steamPath();
  if (!steam) return semSteam();

  const evidencias = [];
  let achou = false;

  let libsLidas = 0;
  for (const lib of bibliotecas(steam)) {
    const manifesto = path.join(lib, 'steamapps', `appmanifest_${APP_ID}.acf`);
    let existe = false;
    try { existe = fs.existsSync(manifesto); libsLidas++; } catch (e) { continue; }
    if (existe) { achou = true; evidencias.push(`manifesto em ${lib}`); }
  }
  if (!libsLidas) {
    return { instalado: null, checagemValida: false, evidencias: ['nenhuma biblioteca do Steam pôde ser lida'] };
  }

  const uninstall = regQuery(`HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Steam App ${APP_ID}`);
  if (uninstall) { achou = true; evidencias.push('chave de desinstalação no registro'); }

  if (!achou) evidencias.push(`sem manifesto em ${libsLidas} biblioteca(s) e sem chave no registro`);
  return { instalado: achou, checagemValida: true, evidencias };
}

/*
 * Sem Steam: usa a pasta registrada pela varredura (biblioteca.js). Pasta
 * existente = instalado; pasta removida e não reencontrada = não instalado;
 * nenhuma pasta registrada = desconhecido.
 */
const LEMBRADA = path.join(__dirname, '.jogo-pasta.json');

function pastaDaVarredura() {
  try {
    const b = require('./biblioteca').ultima();
    const j = b && (b.jogos || []).find((x) => String(x.appId) === APP_ID ||
      require('./biblioteca').normalizar(x.nome) === 'sekiroshadowsdietwice');
    return j && j.pasta ? { pasta: j.pasta, em: b.em } : { pasta: null, em: b ? b.em : null };
  } catch (e) { return { pasta: null, em: null }; }
}

function semSteam(opts) {
  const o = opts || {};
  const achada = o.varredura || pastaDaVarredura();
  let lembrada = null;
  try { lembrada = JSON.parse(fs.readFileSync(o.lembrada || LEMBRADA, 'utf8')).pasta || null; } catch (e) { lembrada = null; }

  if (achada.pasta && fs.existsSync(achada.pasta)) {
    if (achada.pasta !== lembrada) {
      try { fs.writeFileSync(o.lembrada || LEMBRADA, JSON.stringify({ pasta: achada.pasta })); } catch (e) { /* só memória */ }
    }
    return { instalado: true, checagemValida: true, evidencias: ['achado sem Steam em ' + achada.pasta] };
  }
  if (lembrada && fs.existsSync(lembrada)) {
    return { instalado: true, checagemValida: true, evidencias: ['pasta lembrada em ' + lembrada] };
  }
  if (lembrada && achada.em && !achada.pasta) {
    return { instalado: false, checagemValida: true, evidencias: [`a pasta ${lembrada} sumiu e a varredura não achou o jogo em outro lugar`] };
  }
  return { instalado: null, checagemValida: false, evidencias: ['sem Steam e sem pasta conhecida do jogo'] };
}

module.exports = { estado, semSteam, regQuery, steamPath, bibliotecas, APP_ID };

if (require.main === module) {
  const e = estado();
  const rotulo = e.instalado === true ? 'INSTALADO' : e.instalado === false ? 'NÃO INSTALADO' : 'NÃO SEI';
  console.log(`  Sekiro: ${rotulo}`);
  for (const x of e.evidencias) console.log(`    - ${x}`);
}
