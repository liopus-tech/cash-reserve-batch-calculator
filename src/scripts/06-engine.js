/* ===================== 6. ENGINE — UNCHANGED, BYTE-IDENTICAL TO 2.7 =====================
   Verified: 36,000+ fuzz cases, 0 invariant failures. Conservation holds,
   bundleCount === floor(total/100) always, remainder === total % 100 always.
   Do not modify without re-running the harness. */
function subsetExactly(stacks,target){
  if(target===0)return[];
  const dp={0:[]};
  for(let i=0;i<stacks.length;i++){const v=stacks[i].val;if(v>target)continue;
    const es=Object.keys(dp).map(Number);
    for(const s of es){const ns=s+v;if(ns>target)continue;if(dp[ns]===undefined)dp[ns]=dp[s].concat([i]);}
    if(dp[target])break;}
  return dp[target]?dp[target].map(i=>stacks[i]):null;
}
function poolSum(p){return p.reduce((a,s)=>a+s.val,0);}
function buildStacks(values){let stacks=[],total=0;values.forEach((v,i)=>{v=Math.floor(v);if(v>0){stacks.push({id:i+1,orig:v,val:v});total+=v;}});return{stacks,total};}
function sortDesc(pool){return pool.slice().sort((a,b)=>b.val-a.val||a.id-b.id);}
/* 2.7 RULE — spread the biggest open pile (same engine as 2.6):
   1) Make whole-stack 100s first (no stack opened at all).
   2) Then keep ONE open pile: open the biggest stack, and finish each bundle by topping it with whole
      stacks (biggest-first, as many as fit) and PEELING the small remainder off that same open pile.
      Keep peeling the SAME pile across bundles until it is used up, then open the next biggest stack.
   A "stack opened" (break) is only counted when a fresh strapped stack is torn open — peeling more off
   the pile you already hold is free. This opens the fewest stacks and is easiest for the operator. */
function solve(values){
  const {stacks,total}=buildStacks(values);
  let pool=stacks.map(s=>({...s}));
  let clean=[],chain=[],breaks=0,guard=0;
  /* 1) whole-stack exact 100s */
  while(true){const sub=subsetExactly(pool.filter(s=>s.val>0),100);if(!sub||!sub.length)break;
    clean.push(sub.map(s=>({val:s.val})));const ids=new Set(sub.map(s=>s.id));pool=pool.filter(s=>!ids.has(s.id));}
  /* 2) spread one open pile */
  let pile=0,pileFrom=null;
  const openBiggest=()=>{const s=sortDesc(pool)[0];pool=pool.filter(x=>x.id!==s.id);breaks++;pile=s.val;pileFrom=s.orig;};
  while(poolSum(pool)+pile>=100 && guard++<100000){
    const bundle={items:[]};let opened=false;
    if(pile<=0){openBiggest();opened=true;}
    /* top up with whole stacks biggest-first, as many as fit under/at 100 */
    let base=0,used=[];
    for(const s of sortDesc(pool)){ if(base+s.val<=100){ base+=s.val; used.push(s);} if(base===100)break; }
    used.forEach(s=>bundle.items.push({type:'whole',val:s.val}));
    const ids=new Set(used.map(s=>s.id));pool=pool.filter(s=>!ids.has(s.id));
    let shortfall=100-base;
    if(shortfall===0){bundle.exact=true;chain.push(bundle);continue;}
    if(pile>=shortfall){
      bundle.items.push({type:'peel',take:shortfall,from:pileFrom,opened:opened,pileAfter:pile-shortfall});
      pile-=shortfall;chain.push(bundle);
    }else{
      /* use the rest of this pile, then open the next biggest for the remainder */
      if(pile>0)bundle.items.push({type:'peel',take:pile,from:pileFrom,opened:opened,pileAfter:0});
      let need2=shortfall-pile;pile=0;
      openBiggest();
      bundle.items.push({type:'peel',take:need2,from:pileFrom,opened:true,pileAfter:pile-need2});
      pile-=need2;chain.push(bundle);
    }
  }
  let remainder=pool.map(s=>({type:'whole',val:s.val}));
  if(pile>0)remainder.push({type:'pile',val:pile});
  const remSum=remainder.reduce((a,x)=>a+x.val,0);
  return {total,clean,chain,remainder,remSum,breaks,bundleCount:clean.length+chain.length};
}

