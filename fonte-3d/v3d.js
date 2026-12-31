import {Scene,PerspectiveCamera,WebGLRenderer,Vector3,Raycaster,Vector2,Sprite,SpriteMaterial,CanvasTexture,HemisphereLight,DirectionalLight,SRGBColorSpace,ACESFilmicToneMapping,Color} from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import ANC from "./anchors.json";
const V=(a,b,c)=>new Vector3(a,b,c);
/* [alvo, direcao da camera, largura e altura visiveis, corte: esconde o que estiver mais de N m a frente do alvo] */
const VISTAS={
 corpoD:[V(0,.62,0),V(-1,.12,0),1.38,1.36],corpoE:[V(0,.62,0),V(1,.12,0),1.38,1.36],
 dorso:[V(0,.8,0),V(0,1,-.12),.6,1.4],ventre:[V(0,.6,0),V(0,-1,.12),.6,1.62],
 cabD:[V(-.03,1.05,.45),V(-1,.3,.75),.44,.46],cabE:[V(.03,1.05,.45),V(1,.3,.75),.44,.46],
 torDor:[V(0,.12,.17),V(0,.35,1),.38,.34],torPal:[V(0,0,.19),V(0,-1,.12),.36,.3],
 pelDor:[V(0,.12,-.45),V(0,.3,1),.5,.34,.3],pelPla:[V(0,0,-.46),V(0,-1,.12),.46,.3]};
export async function criar(el,op){
  const r=new WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
  r.setPixelRatio(Math.min(devicePixelRatio||1,2)); r.outputColorSpace=SRGBColorSpace; r.toneMapping=ACESFilmicToneMapping; r.toneMappingExposure=1.15;
  const sc=new Scene(),cam=new PerspectiveCamera(30,1,.03,20),cv=r.domElement; cv.style.cssText="display:block;width:100%;height:100%;touch-action:none"; el.appendChild(cv);
  sc.add(new HemisphereLight(0xffffff,0xcfc4b8,2.4)); const luz=new DirectionalLight(0xffffff,1.9); cam.add(luz); luz.position.set(.6,1,1); sc.add(cam);
  let corpo;
  try{const g=await new GLTFLoader().loadAsync(op.modelo); sc.add(g.scene); g.scene.traverse(o=>{if(o.isMesh&&/Corpo/.test(o.name))corpo=o;}); if(!corpo)throw new Error("modelo sem corpo");}
  catch(e){r.dispose();cv.remove();throw e;}
  const ct=new OrbitControls(cam,cv); ct.enablePan=false; ct.enableDamping=true; ct.dampingFactor=.12; ct.minDistance=.35; ct.maxDistance=5; ct.rotateSpeed=.9; ct.minPolarAngle=.02; ct.maxPolarAngle=Math.PI-.02;
  /* marcadores: numero em textura, tamanho constante na tela */
  const tex={};
  function ponto(on){const k=on?"px":"p";if(tex[k])return tex[k];const c=document.createElement("canvas");c.width=c.height=48;const x=c.getContext("2d");
    x.beginPath();x.arc(24,24,18,0,7);x.fillStyle=on?"#E0362E":"rgba(255,255,255,.9)";x.fill();x.lineWidth=6;x.strokeStyle=on?"#fff":"#3A7373";x.stroke();
    const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return tex[k]=t;}
  function textura(n,on){const k=n+(on?"x":"");if(tex[k])return tex[k];const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d");
    x.beginPath();x.arc(48,48,41,0,7);x.fillStyle=on?"rgba(224,54,46,.92)":"rgba(255,255,255,.86)";x.fill();x.lineWidth=7;x.strokeStyle=on?"#8c1d18":"#3A7373";x.stroke();
    x.fillStyle=on?"#fff":"#0b3b37";x.font="800 44px system-ui,Arial,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(n,48,51);
    const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return tex[k]=t;}
  const mk=Object.keys(ANC).map(k=>{const a=ANC[k],n=+k,s=new Sprite(new SpriteMaterial({map:ponto(false),transparent:true,depthWrite:false,toneMapped:false}));
    sc.add(s);return {n,s,p:V(a[0],a[1],a[2]),d:V(a[3],a[4],a[5]),px:0,py:0};});
  const ray=new Raycaster(),v=V(0,0,0),q=V(0,0,0); let W=1,H=1,pede=false,anim=null,vista="corpoD",vivo=true;
  function tam(){W=el.clientWidth||1;H=el.clientHeight||1;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
  /* so pontos; o numero aparece sob o mouse ou na regiao tocada */
  let foco=null,escolhido=null;
  function veste(m){if(!m)return;const g=m===foco||m===escolhido;m.s.material.map=g?textura(m.n,m.on):ponto(m.on);m.s.material.depthTest=!g;m.s.material.needsUpdate=true;m.s.renderOrder=g?2:m.on?1:0;}
  function focar(m){if(m===foco)return;const a=foco;foco=m;veste(a);veste(m);cv.style.cursor=m?"pointer":"grab";pinta();}
  function escolher(m){if(m===escolhido)return;const a=escolhido;escolhido=m;veste(a);veste(m);pinta();}
  function marcas(){
    const f=2*Math.tan(cam.fov*Math.PI/360);
    mk.forEach(m=>{v.copy(cam.position).sub(m.p);const dist=v.length();v.normalize();
      const px=m===foco||m===escolhido?36:m.on?18:13, w=px*f*dist/H;
      m.vis=v.dot(m.d)>((m.n>10&&m.n<15)||m.n>38?.3:.12)&&dist>cam.near+.06; m.s.visible=m.vis; if(!m.vis)return;
      m.s.position.copy(m.p).addScaledVector(v,Math.min(.05,dist*.15)); m.s.scale.setScalar(w*Math.min(1,1-Math.min(.05,dist*.15)/dist)); m.r=px/2;
      q.copy(m.p).project(cam);m.px=(q.x+1)/2*W;m.py=(1-q.y)/2*H;});}
  function quadro(){pede=false;if(!vivo||document.hidden||!el.offsetParent)return;
    if(anim){const k=Math.min(1,(performance.now()-anim.t)/450),e=k*k*(3-2*k);
      ct.target.lerpVectors(anim.a,anim.A,e); q.lerpVectors(anim.d,anim.D,e); if(q.lengthSq()<.02)q.x+=.3; q.normalize();
      cam.position.copy(ct.target).addScaledVector(q,anim.r+(anim.R-anim.r)*e); if(k>=1){corta(anim.N);anim=null;}}
    const mexeu=ct.update(); marcas(); r.render(sc,cam); if(mexeu||anim)pinta();}
  function pinta(){if(!pede){pede=true;requestAnimationFrame(quadro);}}
  function corta(n){if(cam.near!==n){cam.near=n;cam.updateProjectionMatrix();}}
  ct.addEventListener("start",()=>corta(.03));   /* ao girar, o corpo volta inteiro */
  function ver(nome,seco){const p=VISTAS[nome]; if(!p)return; vista=nome; const f=2*Math.tan(cam.fov*Math.PI/360),R=Math.max(p[3]/f,p[2]/(f*cam.aspect))+.12,D=p[1].clone().normalize(); corta(.03);
    const d=cam.position.clone().sub(ct.target);
    if(seco||!d.length()){ct.target.copy(p[0]);cam.position.copy(p[0]).addScaledVector(D,R);}
    else anim={t:performance.now(),a:ct.target.clone(),A:p[0].clone(),r:d.length(),R,d:d.normalize(),D,N:p[4]?Math.max(.03,R-p[4]):.03}; pinta();}
  /* visivel de verdade = sem outra parte do corpo na frente */
  function livre(m){v.copy(m.p).addScaledVector(m.d,.006).sub(cam.position);const dist=v.length();ray.set(cam.position,v.normalize());ray.near=cam.near;ray.far=dist-.012;return ray.intersectObject(corpo,false).length===0;}
  function achar(x,y){return mk.filter(m=>m.vis).map(m=>({m,d:Math.hypot(m.px-x,m.py-y)})).filter(o=>o.d<=Math.max(22,o.m.r+4)).sort((a,b)=>a.d-b.d).find(o=>livre(o.m));}
  let ini=null,dedos=0,alvo=null;
  cv.addEventListener("pointerdown",e=>{dedos++;alvo=null;ini=dedos===1?{x:e.clientX,y:e.clientY,t:Date.now()}:null;anim=null;});
  const solta=()=>{dedos=Math.max(0,dedos-1);};
  cv.addEventListener("pointercancel",()=>{ini=null;solta();});
  cv.addEventListener("pointerup",e=>{const i=ini;ini=null;solta(); if(!i||Math.hypot(e.clientX-i.x,e.clientY-i.y)>8||Date.now()-i.t>700)return;
    const b=cv.getBoundingClientRect(),o=achar(e.clientX-b.left,e.clientY-b.top); alvo=o?o.m.n:null;escolher(o?o.m:null);});
  /* abre no click, nao no pointerup: no toque, o click seguinte cairia no fundo da janela e a fecharia */
  cv.addEventListener("click",()=>{const n=alvo;alvo=null;if(n)op.tocar(n);});
  cv.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&!e.buttons){const b=cv.getBoundingClientRect(),o=achar(e.clientX-b.left,e.clientY-b.top);focar(o?o.m:null);}});
  cv.addEventListener("pointerleave",()=>focar(null));
  ct.addEventListener("change",pinta); document.addEventListener("visibilitychange",pinta); cv.addEventListener("webglcontextrestored",pinta);
  new ResizeObserver(()=>{if(el.clientWidth){tam();pinta();}}).observe(el);
  tam(); ver("corpoD",true);
  return {ver,pinta,
    zoom(k){corta(.03);const d=cam.position.clone().sub(ct.target);anim=null;cam.position.copy(ct.target).addScaledVector(d,Math.max(ct.minDistance,Math.min(ct.maxDistance,d.length()*k))/d.length());pinta();},
    marcar(ns){mk.forEach(m=>{m.on=ns.indexOf(m.n)>=0;veste(m);});pinta();},
    visiveis(){marcas();return mk.filter(m=>m.vis&&livre(m)).map(m=>[m.n,Math.round(m.px),Math.round(m.py)]);},
    numeros:()=>mk.filter(m=>m===foco||m===escolhido).map(m=>m.n),limpa:()=>escolher(null),
    parado:()=>!anim&&!pede};
}
