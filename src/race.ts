import {Track,Segment,SEG,LAPS,clamp,mod,lerp,makeTrack} from './tracks';
export interface Controls {left:boolean;right:boolean;gas:boolean;brake:boolean;nitro:boolean}
export interface Opponent {id:number;z:number;x:number;speed:number;color:string;target:number}
export const MAX=11000, BOOST=15100, CAMERA_Z=900;
export class Race {
 segments:Segment[];length:number; z=0;x=0;speed=0;nitro=100;elapsed=0;countdown=3;finished=false;paused=false;hit=0;boosting=false;steer=0;opponents:Opponent[]=[];track:Track;
 constructor(t:Track){this.track=t;this.segments=makeTrack(t);this.length=this.segments.length*SEG;const colors=['#ffb23f','#43d4f1','#a76dff','#e6e9f2','#ff5b70','#71ef92','#e0adff'];for(let i=0;i<7;i++)this.opponents.push({id:i,z:CAMERA_Z+700+(6-i)*530,x:[-.62,0,.62][i%3],speed:0,color:colors[i],target:[-.62,0,.62][i%3]});}
 at(z:number){return this.segments[Math.floor(mod(z,this.length)/SEG)]}
 get playerZ(){return this.z+CAMERA_Z}
 get lap(){return Math.min(LAPS,1+Math.floor(this.z/this.length))}
 get position(){return 1+this.opponents.filter(o=>o.z>this.playerZ).length}
 get progress(){return clamp(this.z/(this.length*LAPS),0,1)}
 update(dt:number,c:Controls){if(this.paused||this.finished)return;this.countdown-=dt;if(this.countdown>0)return;this.elapsed+=dt;this.hit=Math.max(0,this.hit-dt);const v=this.speed/MAX;
 this.boosting=c.nitro&&this.nitro>0&&this.speed>1200;const cap=this.boosting?BOOST:MAX;
 this.nitro=clamp(this.nitro+(this.boosting?-29:5.2)*dt,0,100);
 this.speed=clamp(this.speed+(c.brake?-9800:c.gas?4600:-2300)*dt,0,cap);
 this.steer=lerp(this.steer,Number(c.right)-Number(c.left),Math.min(1,dt*11));
 this.x+=this.steer*dt*(.65+1.25*v)-this.at(this.playerZ).curve*v*v*dt*.24;
 if(Math.abs(this.x)>1.02){this.speed=Math.max(0,this.speed-5200*dt);this.speed=Math.min(this.speed,MAX*.65);}
 this.x=clamp(this.x,-1.65,1.65);
 for(const o of this.opponents){const s=this.at(o.z);const targetSpeed=MAX*(.76+o.id*.026)*(1-Math.abs(s.curve)*.027);o.speed=clamp(o.speed+clamp(targetSpeed-o.speed,-4000,3400)*dt,0,MAX);const nearest=this.opponents.find(p=>p!==o&&p.z>o.z&&p.z-o.z<1100&&Math.abs(p.x-o.x)<.43);if(nearest)o.target=clamp(nearest.x+(nearest.x>0?-.65:.65),-.75,.75);else o.target=[-.65,0,.65][(o.id+Math.floor(o.z/24000))%3];o.x=lerp(o.x,o.target,dt*.75);o.z+=o.speed*dt;
 if(this.hit===0&&Math.abs(o.z-this.playerZ)<200&&Math.abs(o.x-this.x)<.27&&this.speed>o.speed*.7){this.speed*=.62;this.hit=.8;this.x+=this.x<=o.x?-.13:.13;}}
 this.z+=this.speed*dt;if(this.z>=this.length*LAPS){this.z=this.length*LAPS;this.finished=true;this.boosting=false;}
 }
}
