// Projeção ortográfica das mesmas malhas no Canvas quando o WebGL não estiver disponível.
function portable(){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d');let dpi=1;
 function render(scene,cam){
  cam.updateMatrixWorld();scene.updateMatrixWorld();
  const m=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),w=domElement.width,h=domElement.height;
  ctx.clearRect(0,0,w,h);
  function pt(o,x,y,z){let v=new THREE.Vector3(x,y,z).applyMatrix4(o.matrixWorld).applyMatrix4(m);return [(1+v.x)*w/2,(1-v.y)*h/2,v.z]}
  let list=[];
  function face(o,a,b,c,shade,tex){
   let u=b[0]-a[0],v=b[1]-a[1],p=c[0]-a[0],q=c[1]-a[1];if(u*q-v*p<=0)return;
   let depth=(b[2]+c[2])/2+(o.position.y<=0?2:0);
   list.push([depth,()=>{ctx.setTransform(u,v,p,q,a[0],a[1]);if(tex){let t=o.material.map,img=t.image;if(img&&img.width)ctx.drawImage(img,img.width*t.offset.x,img.height*(1-t.offset.y-t.repeat.y),img.width*t.repeat.x,img.height*t.repeat.y,0,0,1,1)}else{ctx.fillStyle=o.material.color.clone().multiplyScalar(shade).getStyle();ctx.fillRect(0,0,1,1)}}])
  }
  scene.traverseVisible(o=>{if(!o.isMesh)return;let t=o.geometry.type,F=(...v)=>pt(o,...v);
    if(t==='PlaneGeometry'){let {width:x,height:y}=o.geometry.parameters;face(o,F(-x/2,y/2,0),F(x/2,y/2,0),F(-x/2,-y/2,0),1,true);return}
    if(t==='CylinderGeometry'||t==='IcosahedronGeometry'){let a=F(0,.5,0),b=F(0,-.5,0),r=o.scale.x*w/(cam.right-cam.left)/2,k=r*Math.sin(elevation);list.push([a[2],()=>{ctx.resetTransform();ctx.fillStyle=o.material.color.getStyle();ctx.beginPath();ctx.ellipse(a[0],a[1],r,k,0,0,Math.PI*2);ctx.fill();ctx.fillRect(a[0]-r,a[1],r*2,b[1]-a[1]);ctx.beginPath();ctx.ellipse(b[0],b[1],r,k,0,0,Math.PI*2);ctx.fill()}]);return}
    for(let s of [.5,-.5]){face(o,F(-s,.5,s),F(s,.5,s),F(-s,-.5,s),.88);face(o,F(s,.5,s),F(s,.5,-s),F(s,-.5,s),.59)}
    face(o,F(-.5,.5,-.5),F(.5,.5,-.5),F(-.5,.5,.5),1.15)
  });list.sort((a,b)=>b[0]-a[0]).forEach(p=>p[1]());ctx.resetTransform()
 }
 return {domElement,render,setPixelRatio(n){dpi=n},setSize(w,h){domElement.width=w*dpi;domElement.height=h*dpi;domElement.style.width=w+'px';domElement.style.height=h+'px'}}
}
