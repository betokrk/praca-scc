const $=id=>document.getElementById(id), T=THREE, V=T.Vector3, scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,200), R=makeRenderer();
function makeRenderer(){try{let r=new T.WebGLRenderer({antialias:true,alpha:true});$('fallback').hidden=true;$('msg').hidden=true;return r}catch(e){$('controls').hidden=true;$('controls').style.display='none';$('msg').textContent='Vista ilustrada · Selecione uma sala na lista';$('hint').textContent='Selecione uma sala ou consulte os fluxos';return {flat:true,domElement:document.createElement('canvas'),setSize(){},setPixelRatio(){}}}}
document.body.append(R.domElement);R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<900?1.5:2));
scene.add(new T.HemisphereLight(0xffffff,0xb3cee9,1.85));let sun=new T.DirectionalLight(0xfff3db,2);sun.position.set(5,10,6);scene.add(sun);
const names=['Recepção','Clube + Massa','Tecnologia | DITEC','Corporativo'], floors=[],rooms=[],mats={},cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,24),ball=new T.SphereGeometry(.5,14,10),navy=0x14283f,white=0xebf4fa,wood=0xc78a58,blue=0x086adc,orange=0xff680e,teal=0x008984;
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function shape(g,x,y,z,w,h,d,c,geo=cube){let o=new T.Mesh(geo,mats[c]??=new T.MeshStandardMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
const B=shape,C=(g,...v)=>B(g,...v,cyl),S=(g,...v)=>B(g,...v,ball);
function sign(g,x,y,z,w,h,t,c='#102840'){let a=document.createElement('canvas');a.width=1024;a.height=Math.round(1024*h/w);let b=a.getContext('2d');b.fillStyle=c;b.fillRect(0,0,a.width,a.height);b.fillStyle='white';b.font='bold '+Math.floor(a.height*.61)+'px Arial';b.textAlign='center';b.textBaseline='middle';b.fillText(t,512,a.height*.54,960);let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);g.add(m)}
function plant(p,x,z,k=1){let g=group(p,x,0,z);g.scale.setScalar(k);C(g,0,.27,0,.6,.54,.6,white);for(let i=0;i<7;i++){let a=i*2.4;let l=S(g,.21*Math.sin(a),.93+i%3*.1,.21*Math.cos(a),.22,1.05,.28,[0x14866e,0x40bc93,0x0b645e][i%3]);l.rotation.z=-.55*Math.sin(a);l.rotation.x=.55*Math.cos(a)}}
function worker(p,x,z,c){let g=group(p,x,0,z);C(g,0,.32,0,.15,.63,.15,navy);C(g,0,.1,0,.64,.1,.64,navy);B(g,0,.62,0,.72,.14,.7,navy);B(g,0,1,-.33,.71,.86,.12,navy);S(g,0,1,0,.64,.94,.48,c);S(g,0,1.65,0,.49,.56,.5,0xd59973);S(g,0,1.79,-.04,.52,.38,.53,0x382738);for(let s of [-1,1]){S(g,s*.31,1,.27,.17,.2,.7,c);S(g,s*.105,1.65,.235,.04,.05,.03,navy)}}
function desk(g,x,z,c){let p=group(g,x,0,z);for(let s of [-1,1])B(p,s*.84,.45,0,.09,.9,.94,navy);B(p,0,.93,0,1.95,.12,1,wood);B(p,0,1.2,.23,.09,.48,.1,navy);B(p,0,1.49,.23,1.03,.62,.09,navy);B(p,0,1.49,.28,.91,.49,.02,0x5282ae);for(let i=0;i<4;i++)B(p,-.31+i*.19,1.4,.3,.12,.1+i*.05,.02,white);C(p,.73,1.12,.12,.2,.25,.2,c);worker(p,0,-.8,c)}
function studio(g,c){C(g,0,.55,.4,.64,1.1,.64,navy);C(g,0,1.02,.4,3.25,.19,3.25,c);C(g,0,1.14,.4,3.15,.1,3.15,white);for(let s of [-1,1]){worker(g,s*.86,-1.04,c);C(g,s*.88,1.49,.05,.055,.58,.055,navy);S(g,s*.88,1.83,.05,.24,.36,.24,navy);B(g,s*.86,1.77,-1.04,.62,.12,.12,navy)}B(g,0,1.23,1.2,1.3,.12,.7,navy);for(let j=0;j<7;j++)B(g,j*.16-.48,1.31,1.1+j%3*.1,.09,.05,.2,j%2?white:c);sign(g,0,1.04,2.05,1.13,.36,'NO AR','#dc2644')}
const data=[
[['Recepção','Comunidade','Portal de atendimento','Holdy','Recebe pedidos, identifica o assunto e sugere um destino.',teal]],
[['Comercial','Clube','Publicist','Assistente comercial','Organiza propostas e encaminha campanhas para produção.',blue],['Produção','Clube','Pauta editorial e CMS','Curador de pautas','Transforma sugestões em pautas para o ar e o digital.',blue],['Estúdio','Clube','Sysrad','Assistente de estúdio','Confere o roteiro e sinaliza pendências antes de ir ao ar.',blue],['Estúdio','Massa','Sysrad','Assistente de estúdio','Confere a programação e os blocos comerciais.',orange],['Produção','Massa','Pauta editorial e CMS','Editor digital','Sugere cortes e posts a partir dos programas.',orange],['Comercial','Massa','Publicist','Assistente comercial','Acompanha oportunidades e prepara propostas.',orange]],
[['TI','Tecnologia','Central de chamados','Triagem de TI','Classifica incidentes e sugere responsáveis.',0x32649a],['Projetos regulatórios','Tecnologia','Controle de outorgas','Monitor de prazos','Alerta a equipe sobre vencimentos e documentos.',0x32649a],['Laboratório','Tecnologia','Ordens de serviço','Assistente técnico','Cruza testes de bancada e histórico de manutenção.',0x32649a],['Produto','DITEC','Catálogo técnico','Especialista de produto','Relaciona requisitos de clientes com soluções disponíveis.',teal],['Comercial','DITEC','CRM DITEC','Assistente de propostas','Prepara o escopo comercial para validação da equipe.',teal]],
[['Performance','Corporativo','BI de resultados','Analista de desempenho','Resume desvios de receita e margem por empresa.',0x524b9b],['Financeiro','Corporativo','Protheus','Assistente financeiro','Sinaliza pendências de cobrança e conciliação.',0x524b9b],['Contabilidade','Corporativo','Protheus','Conferente fiscal','Aponta inconsistências para revisão no fechamento.',0x524b9b],['RH','Corporativo','Portal de pessoas','Assistente de RH','Orienta colaboradores sobre solicitações internas.',0x524b9b]]];
const links=[[0,2,'Sugestão de pauta'],[0,5,'Pedido de ouvinte'],[1,2,'Briefing'],[2,3,'Roteiro aprovado'],[6,5,'Briefing'],[5,4,'Roteiro aprovado'],[1,13,'Pedido de faturamento'],[6,13,'Pedido de faturamento'],[7,9,'Chamado técnico'],[8,9,'Requisito técnico'],[9,10,'Teste de produto'],[10,11,'Ficha técnica'],[11,13,'Contrato'],[13,14,'Lançamentos'],[14,12,'Resultado mensal'],[15,12,'Indicadores agregados']];
const unit=location.hash.slice(1),station=unit==='nevasca'?'Nevasca FM':unit==='gralha'?'Gralha FM':'';
if(R.flat){let bg=$('fallback');bg.style.backgroundImage='url(../praca.png)';bg.style.backgroundSize=station?'365% auto':'230% auto';bg.style.backgroundPosition=station?(unit==='nevasca'?'1% 45%':'99% 45%'):'50% 0';bg.style.aspectRatio=station?'2.2':'1.4';bg.style.height='auto';bg.style.maxHeight='67%';bg.style.margin='auto';bg.style.bottom='auto';}
if(station){
 const radio=data[1].slice(0,3).map(a=>[a[0],station,...a.slice(2,5),unit==='gralha'?0x7942c4:0x00849c]);
 data.splice(0,data.length,[],radio);links.splice(0,links.length,[0,1,'Briefing comercial'],[1,2,'Roteiro para o ar']);
 names[1]=station;$('menu').innerHTML='<small>'+station+'</small>';
 document.querySelector('header').innerHTML='<strong>SCC</strong> '+station;
 $('fallback').style.backgroundImage='url(../praca.png)';
}
data.forEach((row,f)=>{
if(!row.length)return;
let p=group(scene,0,f*4.35,0);floors[f]=p;
B(p,0,-.26,0,26.6,.52,6.5,white);B(p,0,-.49,0,26.7,.07,6.55,0x49eae1);
for(let s of [-1,1]){C(p,s*13,1.87,-2.75,.31,3.8,.31,wood);plant(p,s*12.5,1.9,1.25)}
row.forEach(([title,area,soft,agent,desc,c],i)=>{
let w=f===2?(i<3?4:6):24/row.length,x=f===2?[-10,-6,-2,3,9][i]:(i-(row.length-1)/2)*w,g=group(p,x),id=rooms.length;rooms.push({g,f,x,title,area,soft,agent,desc,c});
g.userData.room=id;$('list').add(new Option(area+' · '+title,id));
B(g,0,.02,0,w-.05,.04,5.98,f?0x9fafbf:0xe2cbb4);B(g,0,.05,2.86,w-.08,.05,.16,c);
B(g,0,1.8,-2.92,w,3.6,.12,f?c:wood);
for(let j=0;j<w*4;j++)B(g,j*.25-w/2,1.8,-2.8,.09,3.6,.12,f===1?c:wood);
let color='#'+c.toString(16).padStart(6,'0');
sign(g,0,-.24,3.26,w-.06,.47,f?(f===1?area+' · '+title:title).toUpperCase():'RECEPÇÃO    •    COMUNIDADE',color);
if(f===2){if(i===1||i===3)sign(g,i===1?0:3,2.97,-2.62,11.95,.98,area.toUpperCase(),color)}else sign(g,0,2.8,-2.65,f?w-.17:7,.89,station?[title,station,'NO AR'][i]:f===1?(['Vendas','CLUBE','FM','FM','MASSA','Vendas'][i]):f===2&&i>=3?'DITEC':f?title:'HOLDING SCC',f?color:'#162d44');
if(!f){
for(let s of [-1,1]){worker(g,s*1.18,-.4,teal);plant(g,s*4,-1.5,1.85);B(g,s*8,.39,-.9,4.4,.65,1.4,navy);B(g,s*8,.97,-1.5,4.4,.8,.3,navy);for(let j=-1;j<=1;j++)B(g,s*8+j*1.39,.78,-.77,1.34,.23,1,0x527898);C(g,s*8,.38,1.15,.52,.74,.52,navy);C(g,s*8,.77,1.15,2,.11,2,wood);plant(g,s*11,-1,1.65)}
B(g,0,.66,.75,5,1.32,1.35,white);B(g,0,1.33,.75,5.15,.1,1.5,wood);sign(g,0,.74,1.45,1.78,.73,'SCC');B(g,0,.17,1.45,5,.09,.08,teal)
}else if(title==='Estúdio')studio(g,c);
else if(id===7){for(let j=-1;j<2;j++){B(g,j*1.17,1.42,-.25,1.09,2.76,1.4,navy);for(let k=0;k<10;k++){B(g,j*1.17,.29+k*.25,.48,.92,.18,.05,0x38506b);B(g,j*1.17+.31,.29+k*.25,.52,.18,.05,.05,0x29ffe2)}}}
else{desk(g,-w*.21,.9,c);if(id===12){B(g,0,1.58,-2.42,5.5,1.54,.15,navy);for(let j=0;j<15;j++){let h=.16+j*.06+Math.sin(j*3)*.16;B(g,j*.33-2.31,.93+h/2,-2.3,.22,h,.07,0x63e2d4)}}if(id===9||id===10){B(g,1,.52,0,1.7,1,1.1,wood);for(let j=0;j<3;j++){B(g,1,1.24+j*.47,0,1.5,.41,.86,navy);B(g,1,1.24+j*.47,.44,.75,.2,.03,0x3edad6)}}else desk(g,w*.23,-.57,c);plant(g,w*.36,1.93,.72)}
// Batch repeating geometry within each selectable zone.
let batches=new Map();g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert();g.traverse(m=>{if(!m.isMesh||m.material.map)return;let key=m.geometry.id+'-'+m.material.id;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m)});
for(let a of batches.values()){if(a.length<2)continue;let b=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((m,i)=>{b.setMatrixAt(i,inv.clone().multiply(m.matrixWorld));m.removeFromParent()});g.add(b)}
})});
let wires=group(scene),dots=[];
for(let [a,b] of links){let A=rooms[a],D=rooms[b],start=new V(A.x,A.f*4.35+1,2.3),end=new V(D.x,D.f*4.35+1,2.3),mid=start.clone().lerp(end,.5);mid.z=4.6;mid.y+=A.f===D.f?1.35:0;let curve=new T.CatmullRomCurve3([start,mid,end]);let l=new T.Mesh(new T.TubeGeometry(curve,44,.055,6,false),new T.MeshBasicMaterial({color:0x00ffff}));wires.add(l);let dot=S(wires,0,0,0,.24,.24,.24,white);dots.push({curve,dot,l,a,b})}
let f=-1,sel=-1,net=false,zoom=1,yaw=.17,pitch=.18,Y=yaw,P=pitch,center=new V(),size=0,target=new V(),span=20;
if(station)rooms.forEach((room,i)=>$('menu').insertAdjacentHTML('beforeend','<button onclick="visit('+i+')">'+room.title+'</button>'));
for(let j of station?[]:[-1,3,2,1,0])$('menu').insertAdjacentHTML('beforeend','<button data-f="'+j+'" onclick="go('+j+')"><b>'+(['⌂','T','1º','2º','3º'][j+1])+'</b><span>'+(innerWidth<=940?(['Início','Recepção','Rádios','Tecnologia | DITEC','Corporativo'][j+1]):names[j]||'Prédio completo')+'</span></button>');
function go(n,id=-1,show=false){if(station&&n<0)n=1;f=n;sel=id;net=show;zoom=1;yaw=n<0?.17:.21;pitch=n<0?.18:.41;
floors.forEach((p,i)=>p.visible=f<0||i===f);wires.visible=net;
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',+b.dataset.f===f));$('flow').classList.toggle('active',net);$('list').value=id<0?'':id;
let r=rooms[id],el=$('info');
if(n===2&&!r&&!net){el.hidden=false;el.innerHTML='<button id="close" onclick="go(-1)">×</button><small>2º andar</small>'+['Tecnologia','DITEC'].map(area=>'<h2>'+area+'</h2>'+rooms.map((v,k)=>v.area===area?'<button onclick="visit('+k+')">'+v.title+'</button> ':'').join('')).join('');fit();return}
if(R.flat&&!station&&n>=0&&!r&&!net){el.hidden=false;el.innerHTML='<button id="close" onclick="go(-1)">×</button><h2>'+names[n]+'</h2>'+rooms.map((v,k)=>v.f===n?'<button onclick="visit('+k+')">'+v.area+' · '+v.title+'</button> ':'').join('');return}el.hidden=!r&&!net;
let html='<button id="close" onclick="go('+f+')" aria-label="Fechar">×</button><small>Simulação · '+(r?r.area:'Integrações')+'</small>';
if(r)html+='<h2>'+r.title+'</h2><small>Software</small><p>'+r.soft+'</p><small>Agente de IA</small><p><b>'+r.agent+'</b><br>'+r.desc+'</p>';
else html+='<h2>Fluxos possíveis</h2><p>Os pontos indicam o sentido do envio. Selecione um fluxo para explorar o destino.</p>';
if(!el.hidden){if(r&&!net)html+='<button onclick="network()">Ver no prédio ↗</button><br><br>';html+='<small>Conexões propostas</small><p>';for(let [a,b,t] of links){if(r&&a!==id&&b!==id)continue;let k=id===b?a:b,d=rooms[k];html+='<button onclick="visit('+k+')">'+t+' '+(id===b?'←':'→')+' '+d.area+' · '+d.title+'</button><br>'}el.innerHTML=html+'</p>'}
dots.forEach(o=>o.l.visible=o.dot.visible=id<0||o.a===id||o.b===id);fit()}
function visit(id){go(rooms[id].f,id);parent.postMessage({room:rooms[id].area+' · '+rooms[id].title},location.origin)}
window.addEventListener('message',e=>{if(e.origin!==location.origin)return;let id=e.data.visit;if(Number.isInteger(id)&&rooms[id])visit(id)})
function network(){if(net){if(sel>=0)visit(sel);else go(-1)}else go(-1,sel,true)}
$('list').onchange=e=>e.target.value===''?go(-1):visit(+e.target.value);
function fit(){let w=innerWidth,h=innerHeight,m=w<=940,r=rooms[sel],detail=r&&!net,left=m?0:245,right=m?0:$('info').hidden?35:335,top=m?142:82,bot=m?($('info').hidden?70:h*.33+72):82;
let sw=detail&&r.f?9:29,sh=f<0?19:detail?8:13;
span=Math.max(sw*w/Math.max(210,w-left-right),sh*w/Math.max(160,h-top-bot))/zoom;
target.set(detail?r.x:0,f<0?8.3:f*4.35+1.45,0);cam.userData.offset=[(left-right)/2,(top-bot)/2]}
function scaleBy(k){zoom=Math.min(5,Math.max(.45,zoom*k));fit()}
function resize(){R.setSize(innerWidth,innerHeight);fit()}
onresize=resize;go(-1);resize();center.copy(target);size=span;
let canvas=R.domElement;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('fallback').hidden=false;$('msg').hidden=false;$('msg').textContent='Vista ilustrada · Recarregue para retomar o 3D';R.flat=true});let ptr=new Map(),moved=false,dist=()=>{let [a,b]=ptr.values();return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,e);moved=ptr.size>1};
canvas.onpointermove=e=>{let last=ptr.get(e.pointerId);if(!last)return;let d=ptr.size===2?dist():0;ptr.set(e.pointerId,e);if(d){scaleBy(dist()/d);return}let dx=e.x-last.x,dy=e.y-last.y;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;yaw-=dx*.007;pitch=Math.max(.03,Math.min(1.42,pitch+dy*.006))};
canvas.onpointercancel=e=>ptr.delete(e.pointerId);
canvas.onpointerup=e=>{ptr.delete(e.pointerId);if(moved)return;let ray=new T.Raycaster();ray.setFromCamera({x:2*e.x/innerWidth-1,y:1-2*e.y/innerHeight},cam);let obj=ray.intersectObjects(rooms.filter(r=>r.g.parent.visible).map(r=>r.g),true)[0]?.object;while(obj&&obj.userData.room===undefined)obj=obj.parent;if(obj)visit(obj.userData.room)};
canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0015))};
onkeydown=e=>{if(e.key==='Escape')go(sel>=0?rooms[sel].f:-1)};
function frame(t){requestAnimationFrame(frame);if(document.hidden)return;Y+=(yaw-Y)*.14;P+=(pitch-P)*.14;center.lerp(target,.13);size+=(span-size)*.13;let [dx,dy]=cam.userData.offset,k=size/innerWidth;
cam.left=-size/2-dx*k;cam.right=size/2-dx*k;cam.top=(innerHeight/2+dy)*k;cam.bottom=cam.top-innerHeight*k;cam.updateProjectionMatrix();
cam.position.set(Math.sin(Y)*Math.cos(P),Math.sin(P),Math.cos(Y)*Math.cos(P)).multiplyScalar(60).add(center);cam.lookAt(center);if(net)dots.forEach(o=>o.curve.getPoint((t%2800)/2800,o.dot.position));R.render(scene,cam)}if(!R.flat)requestAnimationFrame(frame)
