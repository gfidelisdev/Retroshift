import './style.css';
import { artPath } from './art';
import {tracks,LAPS} from './tracks';
import {Race,MAX} from './race';
import {Renderer} from './render';
import {input} from './input';
const el=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!;
const canvas=el<HTMLCanvasElement>('#view'),renderer=new Renderer(canvas);
let selected=0,race=new Race(tracks[0]),mode:'menu'|'race'|'paused'|'result'='menu';
const menu=el('#menu'),hud=el('#hud'),modal=el('#modal'),touch=el('#touch');
const tracklist=el('#tracks');const pad=(n:number)=>String(n).padStart(2,'0');
const format=(t:number)=>pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60)+'.'+pad(Math.floor(t*100)%100);
const buttons=tracks.map((t,i)=>{const b=document.createElement('button');b.className='track '+t.theme;b.style.setProperty('--accent',t.accent);b.innerHTML='<div class="thumb"><div class="sun"></div><div class="silhouette"></div><div class="mini-road"></div></div><div class="track-meta"><span>'+t.genre+'</span><strong>'+t.name+'</strong><small>'+t.desc+'</small></div><span class="check">✓</span>';b.addEventListener('click',()=>choose(i));const thumb=b.querySelector<HTMLElement>('.thumb')!;const preview=new Image();preview.onload=()=>{thumb.style.backgroundImage='url('+preview.src+')';thumb.classList.add('has-art');};preview.src=artPath(t.theme+'-panorama.webp');tracklist.append(b);return b;});
function choose(i:number){selected=i;race=new Race(tracks[i]);buttons.forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j));});document.documentElement.style.setProperty('--accent',tracks[i].accent);}
function start(){race=new Race(tracks[selected]);mode='race';menu.hidden=true;hud.hidden=false;modal.hidden=true;touch.hidden=false;el('#pause').hidden=false;controls.clear();}
function goMenu(){mode='menu';menu.hidden=false;hud.hidden=true;modal.hidden=true;touch.hidden=true;el('#pause').hidden=true;controls.clear();choose(selected);}
function pause(){if(mode==='race'){mode='paused';race.paused=true;modal.hidden=false;touch.hidden=true;el('#modalTitle').textContent='PAUSADO';el('#modalText').textContent=tracks[selected].name;el('#resume').hidden=false;controls.clear();}else if(mode==='paused'){mode='race';race.paused=false;modal.hidden=true;touch.hidden=false;}}
const controls=input(pause);
el('#start').addEventListener('click',start);el('#pause').addEventListener('click',pause);el('#resume').addEventListener('click',pause);el('#retry').addEventListener('click',start);el('#back').addEventListener('click',goMenu);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='race')pause();});
function updateHUD(){el('#pos').innerHTML=pad(race.position)+'<small>/08</small>';el('#lap').innerHTML=race.lap+'<small>/'+LAPS+'</small>';el('#time').textContent=format(race.elapsed);el('#speed').textContent=String(Math.round(race.speed/MAX*280));el('#progress').style.width=(race.progress*100)+'%';el('#boost').style.width=race.nitro+'%';el('#notice').textContent=race.countdown>0?String(Math.ceil(race.countdown)):race.countdown>-.65?'VAI!':race.hit>0?'COLISÃO':race.boosting?'NITRO ATIVO':Math.abs(race.x)>1.02?'FORA DA PISTA':'';}
function finish(){mode='result';touch.hidden=true;modal.hidden=false;el('#resume').hidden=true;el('#modalTitle').textContent=race.position===1?'VITÓRIA!':'CORRIDA CONCLUÍDA';let best='';try{const k='retroshift-best-'+selected;const prior=Number(localStorage.getItem(k)||Infinity);if(race.elapsed<prior){localStorage.setItem(k,String(race.elapsed));best=' · Novo recorde!';}}catch{}el('#modalText').textContent=race.position+'º / 8 · '+format(race.elapsed)+best;}
let last=performance.now(),acc=0;function loop(now:number){const dt=Math.min(.06,(now-last)/1000);last=now;if(mode==='race'){acc+=dt;while(acc>=1/120){race.update(1/120,controls.c);acc-=1/120;}if(race.finished)finish();updateHUD();}else if(mode==='menu'){race.z=(race.z+dt*1600)%race.length;race.x=0;race.speed=1600;}renderer.draw(race,mode==='paused'?0:dt,mode==='menu');requestAnimationFrame(loop);}
goMenu();requestAnimationFrame(loop);
