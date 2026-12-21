const $=id=>document.getElementById(id),art=$('art'),stage=$('stage'),panel=$('panel');
const todosPads=[[46,657,214,95],[297,651,196,93],[529,648,183,94],[745,648,185,91],[964,648,185,93],[1183,652,194,93],[1417,657,212,94]];
// um único painel de LED: o do centro do arco. Os demais seguem desenhados na arte,
// apagados, porque a composição aprovada não é regerada.
const PAD_ATIVO=3;
const pads=[todosPads[PAD_ATIVO]];
const padsApagados=todosPads.filter((_,i)=>i!==PAD_ATIVO);
const destinations=['Nevasca FM','Holding SCC','Gralha FM','Painel de LED 01'];
const boxes=[[12,314,450,191],[483,16,706,478],[1210,314,450,191],...pads];
const speech=['Na Nevasca FM, abra o Comercial, a Produção ou o Estúdio para conhecer os sistemas e agentes de cada equipe.','Na Holding, explore os quatro andares. No segundo, Tecnologia ocupa a metade esquerda e a DITEC, a metade direita.','Na Gralha FM, acompanhe o caminho de um briefing comercial até o roteiro que chega ao estúdio.'];
let frame=null,step=-1,current=-1,three=false,reading=false,words='',which=0;
const stop=()=>{if('speechSynthesis'in window)speechSynthesis.cancel()};
function say(t){words=t;$('talk').innerHTML='<small>Holdy • '+(step<0?'Anfitrião da praça':'Visita '+(step+1)+' de 4')+'</small>'; $('talk').append(document.createTextNode(t));stop();if(reading)read()}
function read(){let u=new SpeechSynthesisUtterance(words);u.lang='pt-BR';speechSynthesis.speak(u)}
function voice(){reading=!reading;$('speak').textContent=reading?'Silenciar':'Ouvir';stop();if(reading)read()}
if(!('speechSynthesis'in window))$('speak').hidden=true;
boxes.forEach(([x,y,w,h],i)=>{let b=document.createElement('button');b.className='hit';b.style.cssText='left:'+x/16.71+'%;top:'+y/9.41+'%;width:'+w/16.71+'%;height:'+h/9.41+'%';b.innerHTML='<span>'+(i<3?'Entrar ↗':destinations[i])+'</span>';b.setAttribute('aria-label',destinations[i]);b.onclick=()=>place(i);art.append(b);$('choice').add(new Option(destinations[i],i))});
// os painéis que saíram continuam na arte aprovada: aparecem desligados, para não
// parecerem alvos clicáveis. Nada é redesenhado sobre a imagem além da tampa escura.
padsApagados.forEach(([x,y,w,h])=>{
  let t=document.createElement('div');t.className='led-off';t.setAttribute('aria-hidden','true');
  t.style.cssText='left:'+x/16.71+'%;top:'+y/9.41+'%;width:'+w/16.71+'%;height:'+h/9.41+'%';
  art.append(t);
});
$('choice').onchange=e=>place(+e.target.value);
function fitArt(){let w=Math.min(stage.clientWidth,stage.clientHeight*1671/941);art.style.width=w+'px';art.style.height=w*941/1671+'px';if(typeof resize3d==='function')resize3d()}
new ResizeObserver(fitArt).observe(stage);
function tour(n){if(n<0||n>=4)return place(-1);step=n;place([1,0,2,3][n],true)}
function place(i,guided=false){
 if(!guided)step=-1;
 if(panel.open)panel.close();if(frame){frame.remove();frame=null}
 current=i;$('choice').value=i;$('home').hidden=i<0;$('mode').hidden=i>=0&&i<3;
 $('prev').hidden=step<1;$('next').textContent=step<0?'Tour com Holdy':step===3?'Encerrar':'Próximo →';
 if(i<0){say('Sou o Holdy. Escolha uma sede ou o painel de LED. Posso guiar você pela praça.');return}
 if(i<3){frame=document.createElement('iframe');frame.title=destinations[i];frame.src='interior/index.html#'+['nevasca','holding','gralha'][i];stage.append(frame);say(speech[i]);return}
 which=i-3;let [x,y,w,h]=pads[which];$('screen').style.backgroundSize=167100/w+'% '+94100/h+'%';$('screen').style.backgroundPosition=100*x/(1671-w)+'% '+100*y/(941-h)+'%';$('led').textContent=destinations[i];
 let text='Painel de LED 01, o ativo de referência da praça. É por ele que se entra na gestão dos LEDs: identificação do ativo, localização, campanha autorizada, horários e comprovação.';
 $('caption').textContent='Referência de ativo • estado de exemplo';say(text);$('x').textContent=guided?'Encerrar ×':'Fechar ×';$('x').onclick=()=>place(-1);
 let btn=$('advance');if(!btn){btn=document.createElement('button');btn.id='advance';btn.className='primary';panel.append(btn)}btn.hidden=!guided;btn.textContent=step===3?'Concluir':'Continuar';btn.onclick=()=>tour(step+1);panel.showModal()
}
function switchLed(d){place(-1)}
panel.oncancel=e=>{e.preventDefault();place(-1)};
window.addEventListener('message',e=>{if(e.source===frame?.contentWindow&&e.origin===location.origin&&e.data.room)say(e.data.room+'. Explore a ficha e siga as conexões propostas para ver a próxima etapa.')});
function toggle3d(){if(!three&&!init3d()){say('O 3D está indisponível neste navegador. Você pode explorar a vista ilustrada e consultar as salas.');return}
three=!three;art.hidden=three;$('orbit').hidden=$('tools').hidden=!three;$('mode').textContent=three?'Vista ilustrada':'Girar em 3D';if(three){resetView();say('Arraste para girar, use a pinça para aproximar e toque em uma sede ou painel.')}else place(-1)}
place(-1);

/* --- integração com o catálogo real (dados-scc.js e ../dados/catalogo.json) ---
   A composição, a arte, os alvos e o roteiro acima NÃO foram alterados.         */
(function(){
  if (typeof SCCDadosMod === 'undefined') return;
  var D = SCCDadosMod;
  D.pronto.then(function(cat){
    if (!cat) { console.warn('[Praca SCC] catalogo nao carregou; fichas de exemplo mantidas'); return; }
    window.SCCDados = D;
    // a fala da praça passa a vir do catálogo real
    window.__falaReal = D.fala;
  });
})();
