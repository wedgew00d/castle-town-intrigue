const fs=require('fs');const html=fs.readFileSync(__dirname+'/../tori/index.html','utf8');
const code=html.match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const R=new Function('module',code+';return RULES;')(undefined);
function drain(S,pol){while(S.pending.length){const id=S.pending[0],sc=R.SCENES[id];if(sc.choice){const o=R.choiceOptions(S,id);let i=pol(S,id,o);R.choose(S,id,i)}else R.dismiss(S)}}
const goodPol=(S,id,o)=>{const sc=R.SCENES[id];if(id==='succession')return o[0].ok?0:1;if(id.endsWith('_cap'))return 0;return sc.good};
const rndPol=(S,id,o)=>Math.floor(S.rnd()*o.length);
function legal(S){const A=[{t:'job'},{t:'raid'},{t:'recruit'},{t:'bribe'}];for(const d in R.DIST){A.push({t:'guard',d},{t:'attack',d},{t:'build',d,k:'income'},{t:'build',d,k:'wall'})}
 for(const h in R.HERO)A.push({t:'visit',h});for(const f of R.RIVALS){A.push({t:'pact',f});for(const g of R.RIVALS)if(f<g)A.push({t:'split',f,g})}
 return A.filter(a=>R.can(S,a).ok)}
function smart(S){
 // 守り
 for(const f of R.RIVALS){const t=S.intent[f];if(t&&S.alive[f]&&S.owner[t]==='nezu'&&S.guard!==t&&R.assignedAt(S,t)!=='velka'&&R.atkOf(S,f)*1.15>R.defOf(S,t))return{t:'guard',d:t}}
 if(R.can(S,{t:'raid'}).ok)return{t:'raid'};
 for(const h in R.HERO){const v=R.can(S,{t:'visit',h});if(v.ok&&v.kind!=='talk')return{t:'visit',h}}
 if(S.alert>=70&&R.can(S,{t:'bribe'}).ok)return{t:'bribe'};
 const n=R.own(S,'nezu').length;
 if(S.rank>=1){
  if(S.men<14*n&&R.can(S,{t:'recruit'}).ok)return{t:'recruit'};
  const tg=Object.keys(R.DIST).filter(d=>R.can(S,{t:'attack',d}).ok).sort((a,b)=>R.DIST[b].income-R.DIST[a].income);
  if(tg.length&&(n<4))return{t:'attack',d:tg[0]};
  for(const h in R.HERO){const v=R.can(S,{t:'visit',h});if(v.ok)return{t:'visit',h}}
  for(const h in R.HERO){const x=S.hero[h],f=R.HERO[h].fac;if((x.state==='rival'||x.state==='freed')&&x.bond>=5&&S.alive[f]&&R.rel(S,'nezu',f)<30&&R.can(S,{t:'pact',f}).ok)return{t:'pact',f}}
 }
 return{t:'job'};
}
function run(seed,mode){const S=R.newGame(seed);const pol=mode==='smart'?goodPol:rndPol;drain(S,pol);let guard=0;
 while(!S.over&&guard++<500){
  if(mode==='smart'){for(const h in R.HERO)if(S.hero[h].state==='ours'&&!S.hero[h].assign){const ds=R.own(S,'nezu').filter(d=>!R.assignedAt(S,d));if(ds.length)R.act(S,{t:'assign',h,d:ds[0]})}}
  while(S.actions>0&&!S.over){const a=mode==='smart'?smart(S):(l=>l[Math.floor(S.rnd()*l.length)])(legal(S));const r=R.act(S,a);if(!r.ok)throw new Error('illegal '+JSON.stringify(a)+r.why);drain(S,pol)}
  if(S.over)break;R.endTurn(S);drain(S,pol)}
 return S}
for(const mode of['smart','random','idle']){const res={},turns=[],ranks=[0,0,0,0];let got=0;const N=3000;
 for(let i=1;i<=N;i++){let S;if(mode==='idle'){S=R.newGame(i);drain(S,rndPol);while(!S.over){while(S.actions>0)R.act(S,{t:'job'}),drain(S,goodPol);R.endTurn(S);drain(S,goodPol)}}else S=run(i,mode);
  res[S.over]=(res[S.over]||0)+1;ranks[S.rank]++;if(S.over==='lord')turns.push(S.turn);got+=Object.values(S.hero).filter(h=>h.state==='ours').length;
  for(const k of['gold','men','fame','alert','trust'])if(!Number.isFinite(S[k])||S[k]<0)throw new Error('bad '+k)}
 turns.sort((a,b)=>a-b);console.log(mode,res,'ranks',ranks,'winTurn med',turns[turns.length>>1],'min',turns[0],'max',turns[turns.length-1],'heroines/game',(got/N).toFixed(2))}
