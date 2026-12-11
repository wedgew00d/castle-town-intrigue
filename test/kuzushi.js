const fs=require('fs');const R=new Function(fs.readFileSync(__dirname+'/../index.html','utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1].replace("if(typeof module!=='undefined')module.exports=RULES;",'')+';return RULES;')();
let DR=0;const drain=S=>{while(S.pending.length){const id=S.pending[0],sc=R.scene(S,id);if(!sc.lines.length||sc.lines.some(l=>!l||l.length!==2||typeof l[1]!=='string'||/undefined|\{/.test(l[1])))throw new Error('bad scene '+id+JSON.stringify(sc.lines));if(sc.choice){const r=R.choose(S,id,(DR++)%2);if(r.lines.some(l=>/undefined/.test(l[1])))throw new Error('bad after')}else R.dismiss(S)}if(S.peek.some(l=>!l||/undefined|\{/.test(l[1])))throw new Error('bad peek'+JSON.stringify(S.peek))};
function play(seq,verbose){const S=R.newGame();drain(S);
 for(const turn of seq){for(const a of turn){const r=R.act(S,a);if(!r.ok)throw new Error('T'+S.turn+' '+JSON.stringify(a)+' '+r.why);drain(S)}if(S.over)break;const rep=R.endTurn(S);if(verbose)console.log('--',S.turn-1,'影',S.shadow,OIDSs(S));if(verbose)rep.forEach(r=>console.log('  ',r.text));drain(S);if(S.over)break}
 return S}
const OIDSs=S=>R.OIDS.map(o=>o+':'+(S.org[o].alive?Math.round(S.org[o].str)+(S.org[o].owned?'*':''):'x')).join(' ')+' sus '+JSON.stringify(S.sus);
// idle
let S=play(Array.from({length:16},()=>[]));const idle=S.log.filter(l=>!/静か/.test(l.text)).length;console.log('何もしない16旬：出来事',idle);if(idle||S.over!=='time')throw new Error('idle');
// scripted
const W=[];
S=play([
 [{t:'scout',o:'kin'},{t:'scout',o:'okami'}],
 [{t:'flag',o:'kin',b:'okami'},{t:'letter',x:'donato',b:'okami'}],
 [{t:'flag',o:'okami',b:'kin'},{t:'scout',o:'shoku'}],
 [{t:'flag',o:'shoku',b:'okami'},{t:'letter',x:'lucian',b:'okami'}],
 [{t:'flag',o:'okami',b:'shoku'},{t:'scoutp',x:'ida'}],
 [{t:'grip',x:'ida'},{t:'whisper',x:'garo'}],
 [{t:'rise',x:'ida'},{t:'shelter',x:'mire'}],
 [{t:'shelter',x:'velka'}],[],[],[],[],[],[],[],[]
],false);
if(S.over!=='win'||S.maxShadow!==34)throw new Error('scripted '+S.over+' '+S.maxShadow);console.log('決まった手順：',S.over,'影の最大',S.maxShadow,Object.keys(R.PERSON).filter(x=>R.PERSON[x].hero).map(x=>x+':'+S.p[x].state).join(' '));
// random
function rnd(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function all(S){const A=[{t:'hide'}];for(const o of R.OIDS){A.push({t:'scout',o},{t:'submit',o});for(const b of R.others(o))A.push({t:'flag',o,b},{t:'send',o,b})}
 for(const x in R.PERSON){if(R.PERSON[x].hero){A.push({t:'shelter',x},{t:'abandon',x});continue}const o=R.PERSON[x].org;A.push({t:'scoutp',x},{t:'whisper',x},{t:'grip',x},{t:'rise',x},{t:'back',x},{t:'kill',x});for(const b of R.others(o))A.push({t:'letter',x,b},{t:'testify',x,b},{t:'kill',x,b})}
 return A.filter(a=>R.can(S,a).ok)}
const res={},wt=[];let best=null;
for(let i=1;i<=20000;i++){const r=rnd(i),S=R.newGame();drain(S);
 while(!S.over){while(S.actions>0&&!S.over&&r()<0.75){const l=all(S);if(!l.length)break;R.act(S,l[Math.floor(r()*l.length)]);drain(S)}if(S.over)break;R.endTurn(S);drain(S)}
 res[S.over]=(res[S.over]||0)+1;if(S.over==='win'){wt.push(S.turn);if(!best||S.used<best.used)best=S}
 for(const o of R.OIDS)if(!Number.isFinite(S.org[o].str))throw new Error('nan')}
wt.sort((a,b)=>a-b);console.log('random',res,'win turn med',wt[wt.length>>1],'min',wt[0],'fewest actions',best&&best.used,best&&best.maxShadow);
