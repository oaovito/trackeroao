'use strict';
/*
 * gvas.js - lê saves da Unreal Engine 4 (formato GVAS). Só leitura.
 *
 * Cabeçalho ("GVAS", versões, nome da classe) e uma lista de propriedades com
 * tag: nome, tipo, tamanho em bytes, índice, dados próprios do tipo e o valor.
 * O tamanho na tag permite andar pela lista sem conhecer cada tipo. Dentro de
 * um trecho, nomes são procurados pela gravação exata: tamanho em int32,
 * texto e o zero final.
 */

class GvasErro extends Error {}

const TEXTO_MAXIMO = 1 << 16;

class Leitor {
  constructor(buf, inicio, fim) {
    this.b = buf;
    this.i = inicio || 0;
    this.fim = fim === undefined ? buf.length : fim;
  }
  pular(n) {
    if (n < 0 || this.i + n > this.fim) throw new GvasErro('fim inesperado em ' + this.i);
    const i = this.i;
    this.i += n;
    return i;
  }
  i32() { return this.b.readInt32LE(this.pular(4)); }
  /** FString: tamanho com o zero final; negativo indica UTF-16. */
  texto() {
    const n = this.i32();
    if (n === 0) return '';
    if (Math.abs(n) > TEXTO_MAXIMO) throw new GvasErro('texto longo demais em ' + this.i);
    const i = this.pular(n < 0 ? -n * 2 : n);
    return n < 0 ? this.b.toString('utf16le', i, this.i - 2) : this.b.toString('latin1', i, this.i - 1);
  }
}

/** Lê o cabeçalho; devolve a classe do save e onde começam as propriedades. */
function cabecalho(buf) {
  if (buf.length < 32 || buf.toString('latin1', 0, 4) !== 'GVAS') throw new GvasErro('não é um save GVAS');
  const r = new Leitor(buf, 4);
  const versao = r.i32();
  r.pular(versao >= 3 ? 8 : 4);          // versão do pacote; a 3 traz também a do UE5
  r.pular(2 + 2 + 2 + 4);                // versão da engine
  r.texto();
  r.i32();
  const n = r.i32();
  if (n < 0 || n > 4096) throw new GvasErro('cabeçalho inesperado');
  r.pular(n * 20);
  return { classe: r.texto(), inicio: r.i };
}

/** A tag na posição do leitor, ou null no fim da lista ("None"). */
function tag(r) {
  const nome = r.texto();
  if (!nome || nome === 'None') return null;
  const tipo = r.texto();
  if (!/^[A-Za-z0-9]+Property$/.test(tipo)) throw new GvasErro('tipo inesperado em ' + r.i);
  const tamanho = r.i32();
  r.i32();
  if (tipo === 'StructProperty') { r.texto(); r.pular(16); }
  else if (tipo === 'BoolProperty') r.pular(1);
  else if (tipo === 'ByteProperty' || tipo === 'EnumProperty' || tipo === 'ArrayProperty' || tipo === 'SetProperty') r.texto();
  else if (tipo === 'MapProperty') { r.texto(); r.texto(); }
  if (r.b[r.pular(1)]) r.pular(16);      // GUID opcional da propriedade
  const inicio = r.pular(tamanho);
  return { nome, tipo, inicio, fim: r.i };
}

/** As propriedades do primeiro nível: { classe, itens: [{ nome, tipo, inicio, fim }] }. */
function topo(buf) {
  const c = cabecalho(buf);
  const r = new Leitor(buf, c.inicio);
  const itens = [];
  for (let t = tag(r); t; t = tag(r)) itens.push(t);
  return { classe: c.classe, itens };
}

function gravado(texto) {
  const b = Buffer.alloc(texto.length + 5);
  b.writeInt32LE(texto.length + 1, 0);
  b.write(texto, 4, 'latin1');
  return b;
}

/** Quais dos textos aparecem no trecho, na ordem recebida. */
function presentes(buf, trecho, textos) {
  const parte = buf.subarray(trecho.inicio, trecho.fim);
  return textos.filter((t) => parte.includes(gravado(t)));
}

/** Valor da primeira IntProperty com esse nome no trecho, ou null. */
function inteiro(buf, trecho, nome) {
  const parte = buf.subarray(trecho.inicio, trecho.fim);
  const alvo = gravado(nome);
  for (let i = parte.indexOf(alvo); i !== -1; i = parte.indexOf(alvo, i + 1)) {
    try {
      const t = tag(new Leitor(parte, i));
      if (t && t.tipo === 'IntProperty' && t.fim - t.inicio === 4) return parte.readInt32LE(t.inicio);
    } catch (e) {
      /* o texto aparece como valor, não como nome de propriedade */
    }
  }
  return null;
}

/** Pares de texto de uma lista de estruturas: { valor de `chave`: valor de `campo` }, com `campo` depois de `chave`. */
function pares(buf, trecho, chave, campo) {
  const parte = buf.subarray(trecho.inicio, trecho.fim);
  const a = gravado(chave), b = gravado(campo);
  const mapa = new Map();
  const valor = (i) => {
    const t = tag(new Leitor(parte, i));
    return new Leitor(parte, t.inicio, t.fim).texto();
  };
  for (let i = parte.indexOf(a); i !== -1;) {
    const seguinte = parte.indexOf(a, i + 1), v = parte.indexOf(b, i);
    if (v !== -1 && (seguinte === -1 || v < seguinte)) mapa.set(valor(i), valor(v));
    i = seguinte;
  }
  return mapa;
}

module.exports = { GvasErro, cabecalho, topo, presentes, inteiro, pares };
