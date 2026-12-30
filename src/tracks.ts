export type Theme = 'synth'|'steam'|'cyber';
export interface Track {name:string; theme:Theme; genre:string; desc:string; accent:string; sky:[string,string,string]; road:[string,string]; ground:[string,string]; stripe:[string,string]; sections:[number,number,number][]}
export const tracks:Track[]=[
 {name:'Neon Sunset',theme:'synth',genre:'SYNTHWAVE',desc:'Costa neon · curvas abertas',accent:'#ff5ba9',sky:['#140f47','#a23887','#ff8b76'],road:['#3e344e','#443b55'],ground:['#26204c','#302651'],stripe:['#fb55ab','#562a76'],sections:[[150,0,0],[110,1.8,800],[65,0,0],[105,-2.4,-650],[95,1.4,950],[100,0,-500],[90,-2,-600],[125,0,0]]},
 {name:'Brass Horizon',theme:'steam',genre:'STEAMPUNK',desc:'Distrito industrial · terreno ondulado',accent:'#ffbd69',sky:['#252c32','#817566','#dfb589'],road:['#514b44','#5f574c'],ground:['#4d5041','#575744'],stripe:['#c49b65','#6b462e'],sections:[[85,0,0],[95,-2.5,1500],[100,2.6,-1100],[110,0,700],[80,3,-1200],[100,-2.1,1000],[100,0,-900],[115,1.5,0],[70,0,0]]},
 {name:'Midnight Protocol',theme:'cyber',genre:'CYBERPUNK',desc:'Metrópole chuvosa · curvas técnicas',accent:'#39f4e8',sky:['#050923','#18214c','#49336c'],road:['#292e44','#30364d'],ground:['#121a31','#17213c'],stripe:['#37daca','#283c68'],sections:[[85,0,0],[90,3.5,500],[65,-3.7,-500],[110,0,750],[85,2.9,600],[70,-3.2,-850],[120,0,-500],[90,-2.4,0],[70,2,0],[70,0,0]]}
];
export const SEG=180, ROAD=1900, LAPS=2;
export interface Segment {i:number;curve:number;y1:number;y2:number}
export const clamp=(v:number,l:number,h:number)=>Math.max(l,Math.min(h,v));
export const mod=(v:number,m:number)=>((v%m)+m)%m;
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export function makeTrack(t:Track):Segment[]{let y=0;const out:Segment[]=[];for(const [n,curve,delta] of t.sections){const start=y;for(let j=0;j<n;j++){const end=start+delta*(1-Math.cos(Math.PI*(j+1)/n))/2; const fade=Math.min(1,j/18,(n-1-j)/18);out.push({i:out.length,curve:curve*Math.max(0,fade),y1:y,y2:end});y=end;}}const end=y;for(const s of out){s.y1-=end*s.i/out.length;s.y2-=end*(s.i+1)/out.length;}return out;}
export function random(n:number){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
