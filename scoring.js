/* Scoring logic for The Explorer's Mission — works in the browser (globals) and in Node (tests). */
const clean=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/-/g," ").replace(/'/g,"").replace(/[^a-z0-9* ]+/g," ").split(/\s+/).filter(Boolean);
function stem(w){for(const suf of["ing","ed","es","s"])if(w.endsWith(suf)&&w.length-suf.length>=3)return w.slice(0,-suf.length);return w}
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;const d=[];for(let i=0;i<=m;i++)d[i]=[i];for(let j=1;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
/* forgiving: small typos / speech-recognition slips (trun -> turn) still match */
function tokEq(a,b){if(a==="*")return true;if(a===b)return true;if(stem(a)===stem(b))return true;
  const L=Math.min(a.length,b.length);return(L>=4&&lev(a,b)<=1)||(L>=8&&lev(a,b)<=2)}
function findPhrase(tokens,phrase,from=0){const p=clean(phrase);if(!p.length)return null;
  for(let i=from;i+p.length<=tokens.length;i++){let ok=true;for(let j=0;j<p.length;j++)if(!tokEq(p[j],tokens[i+j])){ok=false;break}if(ok)return{i,len:p.length}}return null}
function hasPhrase(tokens,phrase){return !!findPhrase(tokens,phrase,0)}
function lcs(a,b){const d=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=tokEq(a[i-1],b[j-1])?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return d[a.length][b.length]}
const ARTW=["the","this","that","a","an","my","your"];
function artMissing(said){const t=clean(said);return t.some((w,i)=>["wheel","machine","key","plate","gear"].includes(w)&&!ARTW.includes(t[i-1]||""))}
/* Order-aware scoring: the kid must say a (nearly) whole sentence, key words in order, close to the model answer. */
function scoreOffline(said,m){
  const t=clean(said),mt=clean(m.model),hit=[];let pos=0,ordered=true;
  m.keys.forEach(g=>{let best=null;for(const a of g){const f=findPhrase(t,a,pos);if(f&&(!best||f.i<best.i))best=f}
    if(best){hit.push(true);pos=best.i+best.len}else{hit.push(false);if(g.some(a=>hasPhrase(t,a)))ordered=false}});
  const nh=hit.filter(Boolean).length,kw=nh/m.keys.length;
  const sim=mt.length?lcs(t,mt)/mt.length:0;
  let score=Math.round(100*(.3*kw+.7*Math.min(1,sim*1.05)));
  if(!ordered)score-=8;
  const why=[],minLen=Math.max(3,Math.ceil(mt.length*.5)),allowMiss=m.strict?0:(m.keys.length>=4?1:0);
  const t2=t.filter(w=>w!=="bolt"&&w!=="please");
  if(m.first&&!m.keys[0].some(a=>!!findPhrase(t2.slice(0,3),a,0)))why.push("start");
  if(t.length<minLen)why.push("len");
  if(!ordered)why.push("order");
  if(m.art&&artMissing(said))why.push("art");
  const miss=m.keys.length-nh;if(miss>0)why.push("missing");
  if(t.length<minLen||miss>allowMiss)score=Math.min(score,64);
  return{score:Math.max(0,score),hit,missing:m.keys.filter((_,i)=>!hit[i]).map(g=>g[0]),sim,why,fbEn:"",fbVi:""}}
if(typeof module!=="undefined")module.exports={clean,stem,lev,tokEq,findPhrase,hasPhrase,lcs,artMissing,scoreOffline};
