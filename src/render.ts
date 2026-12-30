import {Race,CAMERA_Z,MAX} from './race';
import {SEG,ROAD,Track,mod,lerp,random,clamp} from './tracks';
import { Art } from './art';
type Point={x:number;y:number;w:number;scale:number};
export class Renderer{
 private art = new Art();
 c:CanvasRenderingContext2D;w=1280;h=720;phase=0;pan=0;bg:HTMLCanvasElement;bgTheme=''; 
 constructor(public canvas:HTMLCanvasElement){this.c=canvas.getContext('2d',{alpha:false})!;this.bg=document.createElement('canvas');this.bg.width=2048;this.bg.height=480;this.resize();addEventListener('resize',()=>this.resize());}
 resize(){const w=this.canvas.clientWidth,h=this.canvas.clientHeight;const ratio=Math.min(devicePixelRatio||1,1.5,1500/Math.max(w,1));this.canvas.width=Math.max(1,Math.round(w*ratio));this.canvas.height=Math.max(1,Math.round(h*ratio));this.w=1280;this.h=1280*h/Math.max(w,1);}
 poly(color:string,...p:number[]){const c=this.c;c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();}
 rect(color:string,x:number,y:number,w:number,h:number){this.c.fillStyle=color;this.c.fillRect(x,y,w,h);}
 line(color:string,width:number,...p:number[]){const c=this.c;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();}
 sky(t:Track,horizon:number){const c=this.c,w=this.w,h=this.h;const g=c.createLinearGradient(0,0,0,horizon+30);t.sky.forEach((s,i)=>g.addColorStop(i/2,s));c.fillStyle=g;c.fillRect(0,0,w,h);
 const panorama=this.art.panorama(t.theme);
 if(panorama){
   const ph=horizon/.97, pw=panorama.width/panorama.height*ph;
   const offset=mod(this.pan*.52,pw);
   c.imageSmoothingEnabled=true;
   for(let x=-offset;x<w;x+=pw)c.drawImage(panorama,x,0,pw,ph);
 }
 if(!panorama&&t.theme!=='steam'){for(let i=0;i<90;i++){const x=mod(random(i+80)*w-this.pan*.13,w),y=random(i+1000)*horizon*.76;this.rect(i%4?'#d9c4f185':'#ffffff',x,y,i%7===0?2:1,i%7===0?2:1);}}
 const sx=w*.66-mod(this.pan*.11,100),sy=horizon*(panorama?.27:.49),r=Math.min(horizon*(panorama?.20:.39),104);
 if(t.theme==='synth'){const glow=c.createRadialGradient(sx,sy,r*.5,sx,sy,r*2.4);glow.addColorStop(0,'#ffbc7c99');glow.addColorStop(1,'#ff487600');c.fillStyle=glow;c.fillRect(0,0,w,horizon*1.3);c.save();c.beginPath();c.arc(sx,sy,r,0,Math.PI*2);c.clip();let sun=c.createLinearGradient(0,sy-r,0,sy+r);sun.addColorStop(0,'#ffe0a1');sun.addColorStop(1,'#ff426c');c.fillStyle=sun;c.fillRect(sx-r,sy-r,r*2,r*2);for(let j=0;j<8;j++)this.rect(t.sky[1],sx-r,sy+j*r/8,2*r,2+j*1.2);c.restore();}
 if(!panorama&&t.theme==='steam'){c.fillStyle='#ffdb9d90';c.beginPath();c.arc(sx,sy,r*.75,0,7);c.fill();}
 if(!panorama&&t.theme==='cyber'){c.fillStyle='#c8d9fa';c.beginPath();c.arc(sx,sy,r*.35,0,7);c.fill();c.fillStyle=t.sky[1];c.beginPath();c.arc(sx+10,sy-8,r*.33,0,7);c.fill();}
 // Slowly drifting cloud streaks, independent from camera parallax.
 for(let i=0;i<8;i++){const x=mod(i*233+this.phase*(t.theme==='steam'?9:4)-this.pan*.19,w+300)-150,y=horizon*(.12+random(i+33)*.33);const rx=85+random(i)*110,ry=5+random(i+7)*12;c.save();c.translate(x,y);c.scale(rx,ry);const mist=c.createRadialGradient(0,0,0,0,0,1);mist.addColorStop(0,t.theme==='steam'?'#cbb09235':'#cbb5ec22');mist.addColorStop(1,'#cbb09200');c.fillStyle=mist;c.fillRect(-1,-1,2,2);c.restore();}
 if(!panorama){if(this.bgTheme!==t.theme)this.buildBackground(t);
 const scale=Math.max(.55,horizon/380);const bw=this.bg.width*scale,bh=this.bg.height*scale;const x=-mod(this.pan*.48,bw);for(let i=-1;i<3;i++)c.drawImage(this.bg,x+i*bw,horizon-bh*.78,bw,bh);}
 if(!panorama&&t.theme==='steam'){const ax=mod(200+this.phase*12-this.pan*.15,w+220)-100,ay=horizon*.25;c.fillStyle='#463b3a';c.beginPath();c.ellipse(ax,ay,68,22,-.05,0,7);c.fill();c.strokeStyle='#be9b67';c.lineWidth=2;c.stroke();this.line('#483b35',2,ax-38,ay+12,ax-20,ay+36,ax+25,ay+36,ax+44,ay+10);this.rect('#554431',ax-22,ay+29,48,12);}
 }
 buildBackground(t:Track){this.bgTheme=t.theme;const ctx=this.bg.getContext('2d')!;const c0=this.c;this.c=ctx;ctx.clearRect(0,0,2048,480);const base=374;for(let i=0;i<2;i++){const col=t.theme==='synth'?['#3a275e','#241d43'][i]:t.theme==='steam'?['#756b62','#504d49'][i]:['#232947','#111d38'][i];this.poly(col,0,base,0,base-48,...Array.from({length:65},(_,j)=>[j*32,base-35-random(j+80*i)*((i===0)?105:65)]).flat(),2048,base,2048,480,0,480);}
 if(t.theme!=='synth')for(let i=0;i<48;i++){const x=i*45+random(i)*20,bw=27+random(i+2)*58,bh=40+random(i+64)*(t.theme==='cyber'?220:120),y=base-bh;let col=t.theme==='cyber'?'#101729':'#4a403b';this.rect(col,x,y,bw,bh+20);this.rect(t.theme==='cyber'?'#29304c':'#786555',x,y,3,bh);this.rect(t.theme==='cyber'?'#334262':'#a57d58',x-2,y,bw+4,4);
 for(let row=0;row<bh-15;row+=13)for(let j=7;j<bw-5;j+=11)if(random(i*80+row+j)>.54)this.rect(t.theme==='cyber'?(i%4===0?'#da56c5':'#54b4d6'):'#b18b60',x+j,y+8+row,4,5);
 if(t.theme==='steam'&&i%3===0){this.rect('#413a36',x+bw*.65,y-45,12,50);this.rect('#987b63',x+bw*.65-2,y-46,16,4);}
 if(t.theme==='cyber'&&i%5===0){this.rect('#58f5e9',x+bw-4,y+4,2,bh-12);this.rect('#a5dfff',x+bw*.5,y-20,2,20);}
 }this.c=c0;}
 car(x:number,y:number,size:number,color:string,t:Track,player=false,steer=0,boost=false){if(size<2)return;const c=this.c;
 const sprite=this.art.vehicle(t.theme,steer,player?undefined:color);
 if(sprite){
   const sw=(sprite as HTMLImageElement).naturalWidth||(sprite as HTMLCanvasElement).width;
   const sh=(sprite as HTMLImageElement).naturalHeight||(sprite as HTMLCanvasElement).height;
   const height=size*sh/sw;
   c.save();c.translate(x,y);
   c.fillStyle='#070911a0';c.beginPath();c.ellipse(0,1,size*.52,size*.045,0,0,7);c.fill();
   if(boost){c.globalCompositeOperation='lighter';const flame=c.createRadialGradient(0,0,1,0,size*.035,size*.22);flame.addColorStop(0,'#f4ffff');flame.addColorStop(.25,'#45dfff99');flame.addColorStop(1,'#00aaff00');c.fillStyle=flame;c.fillRect(-size*.25,-size*.2,size*.5,size*.45);c.globalCompositeOperation='source-over';}
   c.imageSmoothingEnabled=size<sw;
   c.drawImage(sprite,-size/2,-height,size,height);
   c.restore();return;
 }
 c.save();c.translate(x,y);c.scale(size/200,size/200);if(player)c.rotate(steer*.035);const steam=t.theme==='steam';c.fillStyle='#070911a0';c.beginPath();c.ellipse(0,2,106,13,0,0,7);c.fill();this.rect('#101019',-94,-37,23,37);this.rect('#101019',71,-37,23,37);
 this.poly('#171822',-98,-15,-94,-50,-67,-67,-43,-104,44,-104,67,-67,94,-50,99,-15);
 this.poly(color,-96,-45,-70,-66,-44,-99,44,-99,70,-66,96,-45,94,-18,-94,-18);
 this.poly('#141d30',-61,-67,-39,-95,39,-95,61,-67);
 this.poly('#657c9470',-54,-70,-36,-91,34,-91,47,-86,-27,-86);
 this.poly('#ffffff38',-96,-45,-70,-66,70,-66,96,-45,75,-42,-75,-42);
 this.poly('#00000055',-94,-18,-94,-42,94,-42,94,-18);this.rect('#181722',-90,-41,180,16);
 for(const side of [-1,1]){const xx=side===-1?-84:40;this.rect(steam?'#a96824':'#57162c',xx,-38,44,10);this.rect(steam?'#ffcf65':'#ff4e77',xx+2,-36,40,5);if(player)this.rect('#ffecbe',xx+5,-36,32,1);}
 this.rect('#c9ced2',-17,-25,34,9);this.rect('#253041',-90,-15,180,7);this.rect('#070912',-70,-11,26,5);this.rect('#070912',44,-11,26,5);
 if(steam){this.rect('#b89354',-86,-61,10,43);this.rect('#b89354',76,-61,10,43);this.rect('#c5a16c',-52,-113,104,10);this.rect('#785534',-32,-126,64,13);}else {this.rect('#171b2a',-86,-77,172,7);this.rect(color,-86,-78,172,3);this.rect('#141725',-62,-73,6,11);this.rect('#141725',56,-73,6,11);}
 if(boost){for(const xx of [-57,57]){const l=18+Math.sin(this.phase*65)*8;this.poly('#43e8ff',xx-9,-8,xx+9,-8,xx+4,l,xx,l+8,xx-4,l);this.poly('#ffffff',xx-4,-8,xx+4,-8,xx,l*.6);}}
 c.restore();}
 prop(t:Track,x:number,y:number,size:number,seed:number){if(size<2||x<-size*2||x>this.w+size*2)return;const c=this.c;c.save();c.translate(x,y);c.scale(size/100,size/100);const side=seed%2===0?1:-1;
 if(t.theme==='synth'){if(seed%5===0){this.rect('#27152f',-2,-66,4,66);this.rect('#d24ba5',-36,-100,72,34);this.rect('#230b42',-32,-96,64,26);this.line('#ffb0dc',2,-26,-80,25,-80);this.line('#ff5ba9',2,-23,-87,0,-87,6,-91,23,-91);}else{this.poly('#21142b',-5,0,5,0,8*side,-81,2*side,-88);for(let i=0;i<6;i++){const a=i*Math.PI/3;const xx=Math.cos(a)*42;const yy=Math.sin(a)*17;this.poly(i%2?'#3b2354':'#211a3e',4*side,-83,xx*.55,-100+yy*.4,xx,-82+yy,xx*.6,-90+yy*.8);}}}
 else if(t.theme==='steam'){if(seed%3===0){this.rect('#332b2b',-24,-120,48,120);this.rect('#906948',-19,-116,38,116);for(let j=0;j<5;j++)this.rect('#543b31',-24,-105+j*23,48,5);this.rect('#b18b61',-29,-126,58,8);for(let j=0;j<4;j++){c.fillStyle='#c3a99145';c.beginPath();c.ellipse(Math.sin(this.phase+j)*12,-140-j*14,15+j*4,9+j*2,0,0,7);c.fill();}}else{this.rect('#46352c',-4,-80,8,80);this.line('#aa8050',3,0,-78,0,-91,18,-91,18,-78);this.rect('#edc977',11,-78,14,19);this.rect('#634431',8,-81,20,4);}}
 else{this.rect('#182334',-4,-100,8,100);this.rect('#32536e',-2,-96,2,96);if(seed%3===0){this.rect('#10132d',-42,-116,84,39);this.rect(seed%2?'#e94eb7':'#37ecea',-42,-116,84,3);this.rect('#fba5f9',-33,-105,54,4);this.rect('#3ae2dc',-33,-95,38,3);}else {this.line('#43567a',4,0,-98,side*35,-98,side*42,-85);this.line('#8dfff5',5,side*27,-85,side*53,-85);}}
 c.restore();}
 draw(r:Race,dt:number,menu=false){const c=this.c,w=this.w,h=this.h;c.setTransform(this.canvas.width/w,0,0,this.canvas.height/h,0,0);this.phase+=dt;this.pan+=r.at(r.playerZ).curve*(menu?25:r.speed/180)*dt;const horizon=h*.43;this.sky(r.track,horizon);const base=Math.floor(mod(r.z,r.length)/SEG),pct=mod(r.z,SEG)/SEG;const camY=lerp(r.at(r.z).y1,r.at(r.z).y2,pct)+1150;let shift=0,dx=-r.segments[base].curve*pct;
 const points:{a:Point;b:Point;idx:number;clip:number;visible:boolean}[]=[];let clip=h;const depth=.88;
 const project=(z:number,y:number,x:number):Point=>{const scale=depth/Math.max(z,1);return {x:w/2+scale*(x-r.x*ROAD)*w/2,y:horizon-scale*(y-camY)*h*.51,w:scale*ROAD*w/2,scale};};
 for(let n=0;n<240;n++){const index=(base+n)%r.segments.length,s=r.segments[index];const a=project((n-pct)*SEG,s.y1,shift),b=project((n+1-pct)*SEG,s.y2,shift+dx);shift+=dx;dx+=s.curve;const visible=n>0&&b.y<a.y&&b.y<clip;points.push({a,b,idx:index,clip,visible});if(visible)clip=b.y;}
 for(let n=points.length-1;n>=0;n--){const {a,b,idx,visible}=points[n];if(!visible)continue;const t=r.track,i=Math.floor(idx/3)%2;const bottom=Math.min(h,a.y),top=b.y;if(bottom<=top)continue;this.rect(t.ground[i],0,top,w,bottom-top+1);this.poly(t.stripe[i],a.x-a.w*1.13,a.y,a.x+a.w*1.13,a.y,b.x+b.w*1.13,b.y,b.x-b.w*1.13,b.y);this.poly(t.road[i],a.x-a.w,a.y,a.x+a.w,a.y,b.x+b.w,b.y,b.x-b.w,b.y);
 if(t.theme==='cyber'&&idx%5<3){for(const side of [-1,1])this.poly(side>0?'#a749bc20':'#3bd9df20',a.x+a.w*(side*.56-.12),a.y,a.x+a.w*(side*.56+.12),a.y,b.x+b.w*(side*.56+.09),b.y,b.x+b.w*(side*.56-.09),b.y);}
 for(const side of [-1,1])this.poly(t.accent,a.x+a.w*side*.985,a.y,a.x+a.w*side*.995,a.y,b.x+b.w*side*.995,b.y,b.x+b.w*side*.985,b.y);
 if(idx%12<6)for(const lane of [-1/3,1/3])this.poly('#cfd1deaa',a.x+a.w*(lane-.012),a.y,a.x+a.w*(lane+.012),a.y,b.x+b.w*(lane+.012),b.y,b.x+b.w*(lane-.012),b.y);
 if(idx<5)for(let j=0;j<12;j++)if((j+idx)%2===0)this.poly('#e5dce0',a.x+a.w*(-1+j/6),a.y,a.x+a.w*(-1+(j+1)/6),a.y,b.x+b.w*(-1+(j+1)/6),b.y,b.x+b.w*(-1+j/6),b.y);
 }
 for(let n=points.length-1;n>2;n--){const {a,b,idx,clip,visible}=points[n];if(!visible)continue;c.save();c.beginPath();c.rect(0,0,w,Math.min(h,clip));c.clip();if(idx%8===0){let size=b.w*.30;this.prop(r.track,b.x-b.w*(1.26+random(idx)*.17),b.y,size,idx);this.prop(r.track,b.x+b.w*(1.27+random(idx+3)*.15),b.y,size,idx+3);}
 for(const o of r.opponents){const d=mod(o.z-r.z,r.length)/SEG+pct;if(Math.floor(d)!==n)continue;const p=d-n,x=lerp(a.x,b.x,p),y=lerp(a.y,b.y,p),rw=lerp(a.w,b.w,p);this.car(x+rw*o.x,y,rw*.235,o.color,r.track,false,clamp((o.target-o.x)*3,-1,1));}
 c.restore();}
 const playerSize=Math.min(w*.235,h*.37),py=h*.88;this.car(w*.5,py,playerSize,r.track.theme==='steam'?'#b58546':'#e73668',r.track,true,r.steer,r.boosting);
 if(r.track.theme==='cyber'){c.strokeStyle='#c3d9ff44';c.lineWidth=1.1;c.beginPath();for(let i=0;i<100;i++){const x=mod(random(i+2)*w+this.phase*85,w),y=mod(random(i+999)*h+this.phase*(360+r.speed/55),h);c.moveTo(x,y);c.lineTo(x-8,y+23);}c.stroke();}
 if(r.boosting){c.strokeStyle='#b5f9ff70';c.lineWidth=2;c.beginPath();for(let i=0;i<22;i++){const x=random(i+4)*w,y=random(i+3)*h;const p=mod(this.phase*2+random(i),1);c.moveTo(lerp(w/2,x,p),lerp(horizon,y,p));c.lineTo(lerp(w/2,x,p+.08),lerp(horizon,y,p+.08));}c.stroke();}
 if(r.hit>0){this.rect('#ff2740'+Math.floor(r.hit*60).toString(16).padStart(2,'0'),0,0,w,h);}
 }
}
