/* Liga as salas da sede à ficha real do catálogo, pelo ID de unidade e setor.
   Não toca em geometria, ordem, cores nem letreiros: só preenche o conteúdo. */
(function(){
  if (typeof SCCDadosMod === 'undefined') return;
  var D = SCCDadosMod, unidade = location.hash.slice(1) || 'holding';
  var mapa = { nevasca: 'nev', gralha: 'gra', holding: 'holding' };
  var sedeId = mapa[unidade] || 'holding';

  D.pronto.then(function (cat) {
    if (!cat || typeof rooms === 'undefined') return;
    var achados = 0;
    for (var i = 0; i < rooms.length; i++) {
      var r = rooms[i];
      if (!r) continue;
      var alvo = D.salaPorRotulo(r.area + ' · ' + r.title, sedeId) || D.salaPorRotulo(r.title, sedeId);
      if (!alvo) continue;
      var f = D.fichaDaSala(alvo.id);
      if (!f) continue;
      r.soft = f.sistemas.length ? f.sistemas.map(function (s) { return s.nome + ' (' + (s.origem === 'proprio' ? 'próprio' : s.origem === 'terceiro' ? 'terceiro' : 'a confirmar') + ')'; }).join(' · ') : 'Sem sistema cadastrado';
      r.agent = f.agentes.length ? f.agentes[0].nome : 'Sem agente vinculado';
      r.desc = f.agentes.length
        ? f.agentes[0].finalidade + ' Aprovação: ' + f.agentes[0].aprovacaoHumana
        : f.finalidade;
      r.realId = alvo.id;
      r.conexoes = f.conexoes;
      achados++;
    }
    // os fluxos passam a vir do catálogo, ligando as salas encontradas
    if (typeof links !== 'undefined' && achados) {
      var porId = {};
      for (var k = 0; k < rooms.length; k++) if (rooms[k] && rooms[k].realId) porId[rooms[k].realId] = k;
      var novos = [];
      cat.fluxos.forEach(function (f) {
        if (sedeId === 'holding' && (f.origem.indexOf('nev-') === 0 || f.origem.indexOf('gra-') === 0)) return;
        if (sedeId === 'holding' && (f.destino.indexOf('nev-') === 0 || f.destino.indexOf('gra-') === 0)) return;
        if (porId[f.origem] !== undefined && porId[f.destino] !== undefined) novos.push([porId[f.origem], porId[f.destino], f.objeto]);
      });
      if (novos.length) { links.length = 0; novos.forEach(function (l) { links.push(l); }); }
    }
    console.info('[Praca SCC] ' + achados + ' salas casadas com o catálogo real (' + sedeId + ')');
    // sem WebGL, o cenário é a imagem de fundo: informa pelo nome da unidade
    if (typeof R !== 'undefined' && R && R.flat) {
      var el = document.getElementById('msg');
      if (el) el.textContent = (sedeId === 'holding' ? 'Holding SCC' : (cat.sedes.filter(function (s) { return s.id === sedeId; })[0] || {}).nome || '') + ' · vista ilustrada · escolha a sala na lista';
    }
    if (typeof go === 'function') go(-1);
  });
})();
