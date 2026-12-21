// Unidade de projeto em metros. A câmera olha para o norte (-Z).
const sites=[[-23,2,16,5.6,8],[0,-3,26,16,9],[23,2,16,5.6,8]];
const atlas=[[36,376,406,122],[506,82,660,409],[1234,379,402,121]];
let renderer,cam,scene,angle=0,elevation=.53,zoom=1,focus=0,pan=0;
const orbit=$('orbit'),objects=[];
function resize3d(){if(!renderer||!three||!orbit.clientWidth)return;
 let w=orbit.clientWidth,h=orbit.clientHeight,size=Math.max(70,34*w/h)/zoom;
 renderer.setSize(w,h);cam.left=-size/2;cam.right=size/2;cam.top=size*h/w/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();draw()}
function resetView(){angle=0;elevation=.53;zoom=1;focus=pan=0;resize3d()}
function scale(f){zoom=Math.max(.65,Math.min(4,zoom*f));resize3d()}
function draw(){if(!renderer||!three)return;cam.position.set(focus+96*Math.sin(angle)*Math.cos(elevation),5+96*Math.sin(elevation),6+pan+96*Math.cos(angle)*Math.cos(elevation));cam.lookAt(focus,5,6+pan);renderer.render(scene,cam)}
function init3d(){
 if(renderer)return true;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){renderer=portable()}
 const T=THREE;renderer.setPixelRatio(Math.min(devicePixelRatio,2));orbit.append(renderer.domElement);cam=new T.OrthographicCamera(-35,35,20,-20,.1,250);scene=new T.Scene();
 const mats=new Map(),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,48),leaf=new T.IcosahedronGeometry(.5,1);
 function mesh(g,geo,x,y,z,w,h,d,c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}));let m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
 const B=(g,...a)=>mesh(g,box,...a),C=(g,...a)=>mesh(g,cyl,...a);
 function group(i,x,y,z){let g=new T.Group();g.position.set(x,y,z);g.userData.i=i;scene.add(g);if(i>=0)objects.push(g);return g}
 let texture=new T.TextureLoader().load('praca.png',()=>{for(let m of maps)m.needsUpdate=true;draw()}),maps=[];
 function picture(g,r,w,h,y,z){let [a,b,c,d]=r,map=texture.clone();maps.push(map);map.colorSpace=T.SRGBColorSpace;map.repeat.set(c/1671,d/941);map.offset.set(a/1671,1-(b+d)/941);let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(0,y,z);g.add(m)}
 function text(g,t,x,y,z,w,h,c){let a=document.createElement('canvas');a.width=1024;a.height=144;let b=a.getContext('2d');b.font='900 121px Arial';b.fillStyle=c;b.textAlign='center';b.fillText(t,512,118,1000);let tx=new T.CanvasTexture(a);tx.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true}));m.position.set(x,y,z);g.add(m);return m}
 scene.add(new T.HemisphereLight(0xd9eaff,0x5975a1,2.1));let sun=new T.DirectionalLight(0xffecd6,2.2);sun.position.set(-10,25,15);scene.add(sun);
 const dark=0x102035,cyan=0x50fff1,stone=0x546980;
 B(scene,0,-.48,5,72,.9,46,dark);B(scene,0,-.12,5,71.8,.23,45.8,stone);
 for(let i=-17;i<=17;i++)B(scene,i*2,0,5,.025,.01,46,0x374963);
 for(let i=-8;i<=13;i++)B(scene,0,0,i*2,72,.01,.028,0x374963);
 for(let i=0;i<3;i++){let [x,z,w,h,d]=sites[i],g=group(i,x,0,z),c=[cyan,0xffe4b9,0xbf76ff][i];
 B(g,0,h/2,0,w,h,d,dark);picture(g,atlas[i],w,h,h/2,d/2+.03);
 for(let s of [-1,1])for(let k=0;k<9;k++)B(g,s*(w/2+.03),h/2,(k-4)*.83,.1,h,.18,0xb3885b);
 for(let j=.001;j<=h+.01;j+=i===1?4:h){B(g,0,j,0,w+.65,.27,d+.8,0xbdcddd);B(g,0,j+.12,0,w+.68,.09,d+.83,c)}
 B(g,0,h+.87,d/2-.6,w*.77,1.58,1.4,dark);text(g,destinations[i].toUpperCase(),0,h+.82,d/2+.16,w*.68,1.5,'#'+c.toString(16));
 if(i!==1){C(g,0,h+2,-1,.13,4,.13,0x96abc9);C(g,0,h+4,-1,.27,.3,.27,0xff334a)}
 }
 // um único painel de LED, o ativo de referência (mesma posição usada na arte)
 for(let i=0;i<pads.length;i++){let k=i+3,x=(k-3)*8.9,z=19+.22*(k-3)**2,g=group(k,x,0,z);g.rotation.y=-x*.006;C(g,0,.15,0,2,.3,2,dark);C(g,0,1,0,.58,2,.58,dark);B(g,0,3.55,0,7.32,3.8,.42,dark);picture(g,pads[i],7.05,3.55,3.55,.23);text(g,'LED 01',0,1.31,.37,3,.6,'#ffffff')}
 C(scene,0,.05,10,14,.08,14,dark);C(scene,0,.11,10,13.4,.06,13.4,cyan);C(scene,0,.16,10,13,.06,13,0x182f44);text(scene,'SCC',0,.22,10,8,4,'#eeeeff').rotation.x=-Math.PI/2;
 for(let s of [-1,1]){
 for(let i=0;i<6;i++){let x=s*(i<3?33:16+(i-3)*6),z=i<3?-9+10*i:-10,h=7+i%3*2;C(scene,x,h*.5,z,.42,h,.42,0x735345);for(let k=0;k<3;k++)mesh(scene,leaf,x,h+k,z,5-k,2.6,5-k,k%2?0x267065:0x194c47)}
 for(let i=0;i<3;i++){let x=s*(13+i*8);B(scene,x,.49,11,5,.95,1.8,0xa8b5c5);for(let k=-1;k<=1;k++)mesh(scene,leaf,x+k*1.5,1.3,11,1.9,1.55,1.6,0x348568);B(scene,x,.57,12.6,4,.3,1,0xc48b54);for(let q of [-1,1])B(scene,x+q*1.5,.25,12.6,.2,.5,1,dark)}
 }
 let ps=new Map(),moved=false;const delta=()=>{let [a,b]=ps.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
 orbit.onpointerdown=e=>{ps.set(e.pointerId,e);orbit.setPointerCapture(e.pointerId);moved=ps.size>1};
 orbit.onpointermove=e=>{let a=ps.get(e.pointerId);if(!a)return;let d=ps.size===2?delta():0,dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;if(!moved&&Math.hypot(dx,dy)<3)return;moved=true;ps.set(e.pointerId,e);if(d||e.shiftKey){focus-=dx*.035/zoom;pan-=dy*.055/zoom;if(d)scale(delta()/d)}else{angle-=dx*.007;elevation=Math.max(.14,Math.min(1.42,elevation+dy*.006))}draw()};
 orbit.onpointercancel=e=>ps.delete(e.pointerId);
 orbit.onpointerup=e=>{ps.delete(e.pointerId);if(moved)return;let b=orbit.getBoundingClientRect(),r=new T.Raycaster();r.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam);let item=r.intersectObjects(objects,true)[0]?.object;while(item&&item.userData.i===undefined)item=item.parent;if(item)place(item.userData.i)};
 orbit.onwheel=e=>{e.preventDefault();scale(Math.exp(-.001*e.deltaY))};return true
}
