'use strict';
/*
 * psd.js - lê o PersistentData_PC.PSD do Alice: Madness Returns (Unreal Engine 3).
 *
 * O arquivo não tem nomes de campo: é uma sequência fixa de inteiros, textos e
 * listas, na ordem abaixo. Texto = tamanho (int32, com o zero final) + bytes;
 * tamanho negativo indica UTF-16. Lista = quantidade (int32) + itens.
 *
 *   cabeçalho      revisão 49 e 0xf223
 *   mapas          nome + objetos do mapa (nome + 6 inteiros)
 *   jornada        tintas, estatísticas, capítulos, totais, opções do conteúdo extra
 *   Alice          dentes, vida, armas, Radula Rooms, lembranças maiores, dificuldades
 *   listas         cenas, habilidades, lembranças, focinhos, garrafas
 *   fecho          contadores, porcentagem, tempo e trechos liberados
 *
 * A leitura só vale se consumir o arquivo inteiro.
 */

const REVISAO = 49;
const MARCA = 0xf223;
const ARMAS = ['VorpalBlade', 'HobbyHorse', 'TeapotCannon', 'PepperGrinder'];

class PsdErro extends Error {}

class Leitor {
  constructor(buf) { this.buf = buf; this.pos = 0; }
  avancar(n) {
    if (n < 0 || this.pos + n > this.buf.length) throw new PsdErro('arquivo cortado');
    const de = this.pos;
    this.pos += n;
    return de;
  }
  int() { return this.buf.readInt32LE(this.avancar(4)); }
  float() {
    const v = this.buf.readFloatLE(this.avancar(4));
    if (!Number.isFinite(v)) throw new PsdErro('número inválido');
    return v;
  }
  ints(n) { return Array.from({ length: n }, () => this.int()); }
  /** Marca de sim ou não. */
  flags(n) {
    return this.ints(n).map((v) => {
      if (v !== 0 && v !== 1) throw new PsdErro('marca fora de 0 e 1');
      return v;
    });
  }
  quantidade() {
    const n = this.int();
    if (n < 0 || n > (this.buf.length - this.pos) / 4) throw new PsdErro('lista inválida');
    return n;
  }
  texto() {
    const n = this.int();
    if (!n) return '';
    if (Math.abs(n) > 65536) throw new PsdErro('texto inválido');
    const largo = n < 0, bytes = largo ? -n * 2 : n;
    const de = this.avancar(bytes);
    const s = this.buf.toString(largo ? 'utf16le' : 'latin1', de, de + bytes);
    if (s.indexOf('\0') !== s.length - 1) throw new PsdErro('texto sem fim');
    return s.slice(0, -1);
  }
  textos() { return Array.from({ length: this.quantidade() }, () => this.texto()); }
}

function lerPsd(buf) {
  const r = new Leitor(buf);
  if (r.int() !== REVISAO || r.int() !== MARCA) throw new PsdErro('revisão desconhecida');
  for (let m = r.quantidade(); m > 0; m--) {
    r.texto();
    for (let a = r.quantidade(); a > 0; a--) { r.texto(); r.avancar(24); }
  }
  r.int();
  const p = { mapa: r.texto() };

  p.tintas = r.int();
  r.avancar(12);                    // salas de desafio, objetos, usos do caminho dourado
  r.avancar(6 * 12);                // capítulo, focinhos e lembranças de cada um
  r.avancar(12);                    // totais
  r.textos();
  r.avancar(9 * 4);                 // um controle interno e o conteúdo extra das armas
  p.completo = r.flags(1)[0] === 1;
  r.int();                          // cenas puladas
  p.histeria = r.int();
  p.maisUma = r.flags(1)[0] === 1;
  r.avancar(12 * 4);                // roupas

  p.dentes = r.int();
  r.int();                          // vida no momento
  p.armas = {};
  for (const a of ARMAS) p.armas[a] = r.int();
  r.int();
  p.radula = r.flags(16);
  p.maiores = r.flags(5);
  p.capitulos = r.flags(6);
  p.dificuldades = r.ints(6);
  r.avancar((20 + 6 + 1) * 4);      // inimigos vistos, melhorias de vida, último checkpoint

  r.textos();                       // cenas
  r.textos();                       // habilidades
  p.lembrancas = r.textos();
  p.focinhos = r.textos();
  p.garrafas = r.textos();

  const [barreiras, bombas, ruinas, cartas, , bebes] = r.ints(6);
  p.contadores = { barreiras, bombas, ruinas, cartas, bebes };
  r.int();
  p.avanco = r.float();
  p.segundos = r.float();
  r.avancar(17);
  p.trechos = r.flags(70);
  if (r.pos !== buf.length) throw new PsdErro('sobrou conteúdo no arquivo');
  if (Object.values(p.armas).concat(p.dificuldades).some((v) => v < 0 || v > 4) || p.dentes < 0) throw new PsdErro('valor fora da faixa');
  return p;
}

module.exports = { lerPsd, PsdErro, REVISAO, MARCA, ARMAS };
