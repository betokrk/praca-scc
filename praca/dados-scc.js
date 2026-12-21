"use strict";
var SCCDadosMod = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/ponte-praca.ts
  var ponte_praca_exports = {};
  __export(ponte_praca_exports, {
    carregar: () => carregar,
    fala: () => fala,
    ferramentas: () => ferramentas,
    fichaDaSala: () => fichaDaSala,
    fichaDoPainel: () => fichaDoPainel,
    indiceParaSede: () => indiceParaSede,
    pessoa: () => pessoa,
    pronto: () => pronto,
    resumo: () => resumo,
    rotuloOrigem: () => rotuloOrigem,
    salaPorRotulo: () => salaPorRotulo,
    salasDaSede: () => salasDaSede,
    sedeDoIndice: () => sedeDoIndice
  });
  var ORDEM_PACOTE = ["nev", "holding", "gra"];
  var cat;
  function carregar(c) {
    cat = c;
  }
  function indiceParaSede(i) {
    var _a;
    return (_a = ORDEM_PACOTE[i]) != null ? _a : null;
  }
  function sedeDoIndice(i) {
    var _a;
    const id = indiceParaSede(i);
    return (_a = cat.sedes.find((s) => s.id === id)) != null ? _a : null;
  }
  function salasDaSede(sedeId) {
    return cat.ambientes.filter((a) => {
      var _a;
      return ((_a = a.sede) != null ? _a : "holding") === sedeId;
    }).sort((a, b) => b.piso - a.piso || a.posicao - b.posicao);
  }
  function fichaDaSala(id) {
    var _a;
    const a = cat.ambientes.find((x) => x.id === id);
    if (!a) return null;
    const sede = cat.sedes.find((s) => {
      var _a2;
      return s.id === ((_a2 = a.sede) != null ? _a2 : "holding");
    });
    return {
      id: a.id,
      sede: (_a = sede == null ? void 0 : sede.nome) != null ? _a : "Holding SCC",
      unidade: a.unidade,
      nome: a.nome,
      piso: a.piso,
      finalidade: a.finalidade,
      responsavel: a.responsavel,
      sistemas: a.sistemas.map((x) => cat.sistemas.find((s) => s.id === x)).filter(Boolean),
      agentes: a.agentes.map((x) => cat.agentes.find((s) => s.id === x)).filter(Boolean),
      entradas: a.entradas,
      saidas: a.saidas,
      destinos: a.destinos,
      conexoes: cat.fluxos.filter((f) => f.origem === a.id || f.destino === a.id).map((f) => {
        var _a2, _b, _c;
        const outraId = f.origem === a.id ? f.destino : f.origem;
        const outra = cat.ambientes.find((x) => x.id === outraId);
        return { ...f, sentido: f.origem === a.id ? "sai" : "entra", outraNome: (_a2 = outra == null ? void 0 : outra.nome) != null ? _a2 : outraId, outraId, outraSede: (_c = (_b = cat.sedes.find((s) => {
          var _a3;
          return s.id === ((_a3 = outra == null ? void 0 : outra.sede) != null ? _a3 : "holding");
        })) == null ? void 0 : _b.nome) != null ? _c : "" };
      })
    };
  }
  function salaPorRotulo(rotulo, sedeId) {
    var _a, _b, _c;
    const [nome, unidade] = rotulo.split("\xB7").map((x) => x.trim());
    const candidatos = cat.ambientes.filter(
      (a) => {
        var _a2;
        return (!sedeId || ((_a2 = a.sede) != null ? _a2 : "holding") === sedeId) && (a.nome === nome || a.unidade === nome);
      }
    );
    if (unidade) return (_b = (_a = candidatos.find((a) => a.unidade === unidade || a.nome === unidade)) != null ? _a : candidatos[0]) != null ? _b : null;
    return (_c = candidatos[0]) != null ? _c : null;
  }
  function fichaDoPainel(indice) {
    const p = cat.paineis[indice];
    if (!p) return null;
    return {
      id: p.id,
      numero: String(indice + 1).padStart(2, "0"),
      nome: p.nome,
      titulo: p.titulo,
      linhas: p.linhas,
      rodape: p.rodape,
      cor: p.cor,
      posicao: p.posicao,
      tamanho: { largura: p.largura, altura: p.altura },
      estado: "exemplo",
      aviso: "Campanha demonstrativa. S\xF3 exibir conte\xFAdo autorizado, com hor\xE1rio e comprova\xE7\xE3o."
    };
  }
  function resumo() {
    return {
      sedes: cat.sedes.length,
      ambientes: cat.ambientes.length,
      sistemas: cat.sistemas.length,
      agentes: cat.agentes.length,
      fluxos: cat.fluxos.length,
      paineis: cat.paineis.length
    };
  }
  function fala(indice) {
    if (indice < 0) return "Sou o Holdy. Escolha uma sede ou um dos sete pain\xE9is. Posso guiar voc\xEA pela pra\xE7a.";
    if (indice < 3) {
      const sd = sedeDoIndice(indice);
      if (!sd) return "";
      const salas = salasDaSede(sd.id);
      return `Na ${sd.nome}, ${salas.length} ambientes: ${salas.map((s) => s.nome).join(", ")}. Cada sala mostra o sistema, o agente e o que circula.`;
    }
    const f = fichaDoPainel(indice - 3);
    return f ? `Painel ${f.numero} de 7, ${f.nome}. ${f.linhas.join(". ")}. ${f.aviso}` : "";
  }
  function urlCatalogo() {
    const s = document.currentScript;
    const base = (s == null ? void 0 : s.src) ? new URL(s.src) : new URL(document.baseURI);
    const partes = base.pathname.split("/");
    partes.pop();
    return new URL("../dados/catalogo.json", base.origin + partes.join("/") + "/").toString();
  }
  var pronto = fetch(urlCatalogo(), { cache: "no-cache" }).then((r) => r.ok ? r.json() : null).then((d) => {
    if (d) carregar(d);
    return d;
  }).catch(() => null);
  function rotuloOrigem(origem) {
    return origem === "proprio" ? "pr\xF3prio" : origem === "terceiro" ? "terceiro" : "a confirmar";
  }
  function ferramentas() {
    return cat && cat.ferramentas || [];
  }
  function pessoa() {
    return cat && cat.pessoa || null;
  }
  return __toCommonJS(ponte_praca_exports);
})();
