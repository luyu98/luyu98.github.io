'use strict';
(() => {
 const cvPanel=document.getElementById('cv-preview'),cvViewer=document.getElementById('cv-viewer');
 function updateCV(){if(cvPanel.open){if(!cvViewer.firstElementChild)cvViewer.append(document.getElementById('cv-template').content.cloneNode(true));}else cvViewer.replaceChildren();}
 cvPanel.addEventListener('toggle',updateCV);
 for(const link of document.querySelectorAll('a[href="#cv"]'))link.addEventListener('click',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  cvPanel.open=true;updateCV();
  requestAnimationFrame(()=>cvPanel.querySelector('summary').focus({preventScroll:true}));
 });
 const list=[...document.querySelectorAll('.publication')], filters=[...document.querySelectorAll('[data-filter]')], count=document.querySelector('#pub-count');
 function filter(key){for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===key));let n=0;for(const row of list){row.hidden=key!=='all'&&row.dataset.role!==key;if(!row.hidden)n++;}count.textContent=n+' of '+list.length+' papers';}
 for(const b of filters)b.addEventListener('click',()=>filter(b.dataset.filter));document.querySelector('.filterbar').hidden=false;filter('first');
 const areaKeys=['yellow','zambezi','plateau','hohhot','heilongjiang','xinjiang'];
 function showCitation(id){const e=document.getElementById(id);if(!e?.hasAttribute('data-atlas-region'))return null;
  if(e.matches('.publication[hidden]'))filter(e.dataset.role);
  for(let parent=e;parent;parent=parent.parentElement){if(parent.matches('details'))parent.open=true;}
  return e;}
 function hashCitation(){const e=showCitation(location.hash.slice(1));if(e)requestAnimationFrame(()=>e.scrollIntoView({block:'start'}));}
 window.addEventListener('hashchange',hashCitation);hashCitation();
 const sec=[...document.querySelectorAll('.body-wrap>.section')],nav=[...document.querySelectorAll('.navbar nav a')];let ticking=false;
 function scrollUpdate(){const position=[...sec].reverse().find(x=>x.getBoundingClientRect().top<Math.min(200,innerHeight/3));for(const link of nav){if(position&&link.hash==='#'+position.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}ticking=false;}
 window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(scrollUpdate);ticking=true;}},{passive:true});scrollUpdate();
 const regions=[
 ['Yellow River Basin','Water scarcity and policy scenarios',108,37],
 ['Zambezi Basin','Regional interest in agri-food transitions and land and water use',27.7,-14.9],
 ['Qinghai-Tibet Plateau','Land, water, and carbon footprints of farming',91,33],
 ['Hohhot','Emergy analysis of local crop production',111.7,40.8],
 ['Heilongjiang land reclamation area','Carbon footprint of crop production',130,47],
 ['Xinjiang Production and Construction Corps','Energy, carbon and water use in cropping systems',86,44]
 ];
 const cv=document.getElementById('earth'),ctx=cv.getContext('2d'),btns=[...document.querySelectorAll('[data-place]')],land=window.LU_LAND;if(!ctx||!land)return;
 let lon=98,lat=30,selected=0,drag=null,moved=false,pending=0,mapPoints=[],box=null;
 const pi=Math.PI,rd=pi/180,bytes=atob(land.r),tex=new Uint8Array(land.w*land.h);let k=0;
 for(let i=0;i<bytes.length;i+=2){const s=bytes.charCodeAt(i)+(bytes.charCodeAt(i+1)<<8),n=s>>>2;tex.fill(s&3,k,k+n);k+=n;}
 const off=document.createElement('canvas'),oc=off.getContext('2d');
 function draw(){
  pending=0;const rect=cv.getBoundingClientRect(),w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height)),dpr=Math.min(window.devicePixelRatio||1,1.65);
  if(!w||!h)return;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const R=h*.444,cx=w*.5,cy=h*.495;box={w,h,cx,cy,R};const cl=Math.cos(lat*rd),sl=Math.sin(lat*rd),lo=lon*rd;
  let side=Math.ceil(2*R*(drag?.85:dpr));off.width=off.height=side;const im=oc.createImageData(side,side),out=im.data;
  const palette=[[27,72,71],[175,196,158],[137,169,144]];
  for(let yy=0;yy<side;yy++){const y=1-2*(yy+.5)/side,ys=y*y;
   for(let xx=0;xx<side;xx++){const x=2*(xx+.5)/side-1,r=1-x*x-ys;if(r<0)continue;
    const z=Math.sqrt(r),ph=Math.asin(Math.max(-1,Math.min(1,y*cl+z*sl))),lm=lo+Math.atan2(x,z*cl-y*sl),ix=((Math.floor((lm+pi)*land.w/(2*pi))%land.w)+land.w)%land.w,iy=Math.min(land.h-1,Math.max(0,Math.floor((pi/2-ph)*land.h/pi))),val=tex[iy*land.w+ix],rgb=palette[val],shade=.80+.14*z+.065*y-.045*x,idx=(yy*side+xx)*4;
    out[idx]=rgb[0]*shade;out[idx+1]=rgb[1]*shade;out[idx+2]=rgb[2]*shade;out[idx+3]=255;
   }
  }
  oc.putImageData(im,0,0);ctx.save();ctx.fillStyle='#102e2929';ctx.shadowColor='#19392d45';ctx.shadowBlur=R*.1;ctx.shadowOffsetY=4;ctx.beginPath();ctx.arc(cx,cy,R-.4,0,2*pi);ctx.fill();ctx.restore();ctx.drawImage(off,cx-R,cy-R,R*2,R*2);
  function proj(lon0,lat0){const X=(lon0-lon)*rd,Y=lat0*rd,co=Math.cos(Y),si=Math.sin(Y);return [cx+R*co*Math.sin(X),cy-R*(cl*si-sl*co*Math.cos(X)),sl*si+cl*co*Math.cos(X)];}
  function grid(points){ctx.beginPath();let prev=false;for(const [xo,yo] of points){const [x,y,z]=proj(xo,yo);if(z>=0){if(prev)ctx.lineTo(x,y);else ctx.moveTo(x,y);}prev=z>=0;}ctx.stroke();}
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,2*pi);ctx.clip();ctx.strokeStyle='rgba(235,243,217,.30)';ctx.lineWidth=.65;
  for(let a=-60;a<=60;a+=30){const v=[];for(let o=-180;o<=180;o+=3)v.push([o,a]);grid(v);}
  for(let o=-180;o<180;o+=30){const v=[];for(let a=-90;a<=90;a+=3)v.push([o,a]);grid(v);}ctx.restore();
  const rings=selected===0&&window.LU_BASIN?[window.LU_BASIN]:selected===1?(window.LU_ZAMBEZI||[]):[];
  const outlines=rings.map(r=>r.map(([x,y])=>proj(x,y)));
  const showBasin=outlines.some(pts=>pts.some(p=>p[2]>=0));
  document.getElementById('basin-legend').hidden=!showBasin;
  document.getElementById('basin-name').textContent=rings.length?regions[selected][0]:'';
  if(showBasin){
   ctx.save();ctx.lineJoin='round';
   if(outlines.every(pts=>pts.every(p=>p[2]>=0))){ctx.beginPath();for(const pts of outlines){for(let j=0;j<pts.length;j++){const [x,y]=pts[j];if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.closePath();}ctx.fillStyle='#e7eab4';ctx.fill('evenodd');}
   ctx.strokeStyle='#4a6142';ctx.lineWidth=2.2;for(const r of rings)grid(r);ctx.restore();
  }
  ctx.strokeStyle='#45776b';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,R,0,2*pi);ctx.stroke();
  ctx.strokeStyle='#a6b7a2';ctx.lineWidth=.8;for(let i=0;i<72;i++){const a=i*pi/36,q=i%6===0?5:2;ctx.beginPath();ctx.moveTo(cx+(R+4)*Math.cos(a),cy+(R+4)*Math.sin(a));ctx.lineTo(cx+(R+4+q)*Math.cos(a),cy+(R+4+q)*Math.sin(a));ctx.stroke();}
  mapPoints=[];const order=regions.map((_,i)=>i).filter(i=>i!==selected&&i>1).concat(selected);
  for(const idx of order){const a=regions[idx],[x,y,z]=proj(a[2],a[3]);if(z<.02)continue;if(idx===selected&&rings.length)continue;mapPoints.push([x,y,idx]);const sel=idx===selected;ctx.beginPath();ctx.arc(x,y,sel?8.2:4.1,0,2*pi);ctx.fillStyle=sel?'#faebbd':'#eef1d8';ctx.fill();ctx.beginPath();ctx.arc(x,y,sel?5.3:2.6,0,2*pi);ctx.fillStyle=sel?'#a6441d':'#395a4b';ctx.fill();if(sel){ctx.beginPath();ctx.arc(x,y,12,0,2*pi);ctx.lineWidth=1;ctx.strokeStyle='#faf4c1';ctx.stroke();}}
 }
 function redraw(){if(!pending)pending=requestAnimationFrame(draw);}
 const reading=document.getElementById('place-reading'),readLink=document.getElementById('reading-link');
 reading.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)showCitation(a.hash.slice(1));});
 function citeTitle(e){return e.dataset.atlasTitle||e.querySelector('h3,h4').textContent;}
 function showReadings(i){
  const targets=[...document.querySelectorAll('[data-atlas-region="'+areaKeys[i]+'"]')];
  const order=e=>e.dataset.atlasFeatured==='true'?-1:e.dataset.role==='first'?0:e.matches('.working')?2:1;targets.sort((a,b)=>order(a)-order(b));
  const [head,...others]=targets;const extra=document.getElementById('more-readings'),ul=extra.querySelector('ul');
  reading.hidden=!head;extra.open=false;extra.hidden=!others.length;ul.replaceChildren();
  if(!head){readLink.removeAttribute('href');readLink.textContent='';return;}
  document.getElementById('reading-type').textContent=head.dataset.atlasKind;readLink.textContent=citeTitle(head);readLink.href='#'+head.id;
  extra.querySelector('summary').textContent='More from this region ('+others.length+')';
  for(const e of others){const li=document.createElement('li'),a=document.createElement('a');a.href='#'+e.id;a.textContent=citeTitle(e);li.append(a);if(e.dataset.atlasKind==='Working paper')li.append(' (working paper)');ul.append(li);}
 }
 function go(i){const v=regions[i];selected=i;lon=v[2]-10;lat=v[3]-6;btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));document.querySelector('#place-name').textContent=v[0];document.querySelector('#place-work').textContent=v[1];
  document.querySelector('#map-coords').textContent=i===2||i>=4?'Regional locator':Math.abs(v[3])+'°'+(v[3]>=0?'N':'S')+' / '+Math.abs(v[2])+'°E';
  document.querySelector('#zambezi-source').hidden=i!==1;
  showReadings(i);document.querySelector('#place-live').textContent=v[0]+'. '+v[1];redraw();}
 btns.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
 cv.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,lon,lat};moved=false;cv.setPointerCapture(e.pointerId);});
 cv.addEventListener('pointermove',e=>{if(!drag||!box)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;if(moved){lon=drag.lon-dx*75/box.R;lat=Math.max(-82,Math.min(82,drag.lat+dy*65/box.R));redraw();}});
 function up(e){if(!drag)return;drag=null;if(e.type==='pointerup'&&!moved){const b=cv.getBoundingClientRect(),p=mapPoints.slice().reverse().find(([x,y])=>Math.hypot(e.clientX-b.left-x,e.clientY-b.top-y)<14);if(p)go(p[2]);}redraw();}
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home')go(selected);else{if(e.key==='ArrowLeft')lon-=10;if(e.key==='ArrowRight')lon+=10;if(e.key==='ArrowUp')lat=Math.min(82,lat+8);if(e.key==='ArrowDown')lat=Math.max(-82,lat-8);redraw();}});
 new ResizeObserver(redraw).observe(cv.parentElement);showReadings(0);redraw();
})();
