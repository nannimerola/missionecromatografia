const $=id=>document.getElementById(id);
const fmt=(n,d=3)=>Number(n).toFixed(d).replace('.',',');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const range=(min,max,n)=>Array.from({length:n+1},(_,i)=>min+(max-min)*i/n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function chart(el,opt){
 const W=Math.max(310,Math.min(700,el.clientWidth-16)),H=278,L=W<450?59:72,R=18,T=24,B=49,pw=W-L-R,ph=H-T-B,
 x=v=>L+(v-opt.xmin)/(opt.xmax-opt.xmin)*pw,y=v=>T+(opt.ymax-v)/(opt.ymax-opt.ymin)*ph;
 const tx=(v,d)=>fmt(v,d).replace(/,0+$/,'').replace(/(,\d*[1-9])0+$/,'$1');
 let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opt.label||'Grafico')+'"><rect x="'+L+'" y="'+T+'" width="'+pw+'" height="'+ph+'" fill="#f8fbfc"/>';
 for(const v of ((W<450&&opt.stripes?[350,400,500,600,700]:opt.xticks)||range(opt.xmin,opt.xmax,W<450?4:5))){const X=x(v);s+='<path d="M'+X+' '+T+'V'+(H-B)+'" stroke="#e0e8eb"/><text x="'+X+'" y="'+(H-B+20)+'" text-anchor="middle" fill="#46636f" font-size="'+(W<450?12:15)+'">'+tx(v,opt.xd??(Number.isInteger(v)?0:1))+'</text>'}
 for(const v of range(opt.ymin,opt.ymax,4)){const Y=y(v);s+='<path d="M'+L+' '+Y+'H'+(W-R)+'" stroke="#dae5e8"/><text x="'+(L-8)+'" y="'+(Y+5)+'" text-anchor="end" fill="#46636f" font-size="'+(W<450?12:14)+'">'+tx(v,opt.yd??2)+'</text>'}
 s+='<path d="M'+L+' '+T+'V'+(H-B)+'H'+(W-R)+'" fill="none" stroke="#90a5af"/><text x="'+(L+pw/2)+'" y="'+(H-5)+'" text-anchor="middle" fill="#294d5f" font-size="'+(W<450?13:16)+'">'+esc(opt.xLabel)+'</text><text x="16" y="'+(T+ph/2)+'" transform="rotate(-90 16 '+(T+ph/2)+')" text-anchor="middle" fill="#294d5f" font-size="'+(W<450?12:15)+'">'+esc(opt.yLabel)+'</text>';
 if(opt.stripes){const id='spectrum'+el.id;s+='<defs><linearGradient id="'+id+'"><stop stop-color="#6b4c91"/><stop offset=".16" stop-color="#575ee8"/><stop offset=".30" stop-color="#1b95dc"/><stop offset=".43" stop-color="#62b76a"/><stop offset=".58" stop-color="#e0c636"/><stop offset=".71" stop-color="#eb8b38"/><stop offset="1" stop-color="#cd3b3e"/></linearGradient></defs><rect x="'+L+'" y="'+(H-B-6)+'" width="'+pw+'" height="6" fill="url(#'+id+')" opacity=".6"/>'}
 for(const g of opt.lines||[]){const X=x(g.at);s+='<path d="M'+X+' '+T+'V'+(H-B)+'" stroke="'+(g.color||'#708d99')+'" stroke-dasharray="5 5" stroke-width="1.8"/><text x="'+X+'" y="'+(T-6)+'" text-anchor="middle" fill="'+(g.color||'#456575')+'" font-size="'+(W<450?12:14)+'">'+esc(g.text||'')+'</text>'}
 for(const a of opt.series){const ps=a.points.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]));if(!ps.length)continue;if(!a.dotsOnly)s+='<polyline points="'+ps.map(([X,Y])=>x(X).toFixed(2)+','+y(Y).toFixed(2)).join(' ')+'" fill="none" stroke="'+a.color+'" stroke-width="'+(a.width||2.8)+'" stroke-linejoin="round" stroke-linecap="round" '+(a.dash?'stroke-dasharray="7 5"':'')+'/>';if(a.dots||a.dotsOnly)for(const [X,Y] of ps)s+='<circle cx="'+x(X)+'" cy="'+y(Y)+'" r="3.9" fill="'+a.color+'" stroke="white" stroke-width="1"/>'}
 s+='</svg><div class="legend">'+opt.series.filter(a=>a.name).map(a=>'<span><i style="background:'+a.color+'"></i>'+esc(a.name)+'</span>').join('')+'</div>';el.innerHTML=s;
}
function tableRow(id,cells){$(id).insertAdjacentHTML('beforeend','<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>')}
function notes(id,key){try{$(id).value=localStorage.getItem(key)||'';$(id).addEventListener('input',()=>{try{localStorage.setItem(key,$(id).value)}catch{}})}catch{}}
