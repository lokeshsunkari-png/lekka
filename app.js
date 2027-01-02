/* ===================== CONSTANTS ===================== */
const EXP_CATS={
 "Food":["🍽️","#fdeee8"],"Groceries":["🛒","#e9f5e6"],"Clothes":["👕","#f1ecfa"],"Travel":["✈️","#e7f1f6"],
 "Transport & Fuel":["⛽","#fff1dc"],"Bills & Recharge":["💡","#fff8d6"],"Rent & Home":["🏠","#efeae2"],"Health":["💊","#fde9ef"],
 "Insurance":["🛡️","#e6efec"],"Education":["📚","#ebeef8"],"Shopping":["🛍️","#fbeaf3"],"Entertainment":["🎬","#f3ecf8"],
 "Family":["👨‍👩‍👦","#f6efe4"],"Personal care":["💈","#eef4f0"],"Gifts & Pooja":["🪔","#fff2df"],"EMI / Loan":["🏦","#ecebe7"],
 "Business / Site":["🏗️","#f2eee4"],"Others":["📦","#f1f0ec"]};
const NEEDS=new Set(["Groceries","Transport & Fuel","Bills & Recharge","Rent & Home","Health","Insurance","Education","Family","EMI / Loan","Business / Site"]);
const CR_CATS={"Salary":["💼","#e5f3ee"],"Client payment":["🧾","#e5f3ee"],"Business income":["🏗️","#e5f3ee"],"Interest / Dividend":["📈","#e5f3ee"],"Refund":["↩️","#e5f3ee"],"Gift received":["🎁","#e5f3ee"],"Loan received":["🤝","#e5f3ee"],"Other income":["💰","#e5f3ee"]};
const INV_CATS={"Mutual fund SIP":["📈","#f1ecfa"],"Stocks":["📊","#f1ecfa"],"Gold":["🥇","#fbf3e0"],"Silver":["🥈","#eeeeec"],"Bonds":["📜","#e8eef0"],"FD / RD":["🏧","#e7f1f6"],"PPF / NPS":["🧓","#e9f5e6"],"IPO":["🚀","#fdeee8"],"Other investment":["💹","#f1ecfa"]};
const CAT_MIGRATE={"Food & Dining":"Food","Fuel & Transport":"Transport & Fuel","Loan / EMI":"EMI / Loan","Site / Work":"Business / Site","Client Payment":"Client payment","Interest / Returns":"Interest / Dividend","Other Income":"Other income","Loan Received":"Loan received","SIP / Mutual Fund":"Mutual fund SIP","Other Investment":"Other investment"};
const TYPES={expense:"Expense",credit:"Income",invest:"Invest",transfer:"Transfer",lend:"Lent",collect:"Got back",borrow:"Borrowed",repay:"Repaid",adjust:"Tally adj."};
const TICON={transfer:"🔁",lend:"📤",collect:"📥",borrow:"🤝",repay:"✅",adjust:"⚖️"};
const PAY={cash:["Cash","#2f9e44"],phonepe:["PhonePe","#5f259f"],gpay:["GPay","#1a73e8"],paytm:["Paytm","#00a3d9"],upi:["Other UPI","#6b6f68"],card:["Card","#15201c"],bank:["Bank / NEFT","#b8862a"]};
const ACCT_TYPES={cash:"💵",bank:"🏦",upi:"📱",card:"💳"};
const PAL=["#e4572e","#d4a440","#12715b","#6c4ab6","#c2255c","#2b8a3e","#e8590c","#5f3dc4","#a61e4d","#087f5b","#f08c00","#862e9c","#495057","#e67700","#868e96","#5c940d","#9c6644","#3d5a80"];

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const inr=n=>(n<0?"−":"")+"₹"+Math.round(Math.abs(n)).toLocaleString("en-IN");
const kfmt=n=>{const a=Math.abs(n),s=n<0?"−":"";return s+(a>=1e7?(a/1e7).toFixed(a>=1e8?0:2)+"Cr":a>=1e5?(a/1e5).toFixed(a>=1e6?0:1)+"L":a>=1000?(a/1000).toFixed(a>=1e4?0:1)+"k":Math.round(a)+"");};
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const r500=n=>Math.max(0,Math.round(n/500)*500);
const toast=m=>{const t=$("#toast");t.textContent=m;t.style.display="block";clearTimeout(toast._t);toast._t=setTimeout(()=>t.style.display="none",2800);};
const HAS_CLAUDE=typeof window.claude!=="undefined"&&window.claude&&typeof window.claude.use==="function";
const catsFor=t=>t==="credit"?CR_CATS:t==="invest"?INV_CATS:t==="expense"?EXP_CATS:null;
const catIcon=(t,c)=>{const m=catsFor(t);return m&&m[c]?m[c]:[TICON[t]||"•","#f1f0ec"];};

/* researched market snapshot (user can override) */
const MKT0={asOf:"17 Nov 2026",gold:134418,silver:169163,nifty:25498,sensex:82876,repo:5.50,gsec:6.8,usdinr:94.2,brent:93,cpi:5.2,
  peakGold:157611,peakGoldDate:"late May 2026"};

/* ===================== STATE ===================== */
let entries=[];
const DEF=()=>({income:0,goal:20,budget:0,ef:0,age:33,ret:55,emi:0,debt:0,hi:"no",ti:"no",inc:"self",risk:"bal",cat:{},about:"",
  accounts:[{id:"cash",name:"Cash",type:"cash",opening:0},{id:"bank",name:"Bank",type:"bank",opening:0}],defAcct:"bank",defPay:"phonepe",
  tallies:{},checklist:{},mkt:{},curVal:{}});
let S=DEF(), chatLog=[];
let tab="home", view="month", cursor=new Date(), catFilter=null, stmtAcct="all", horizon=15;
let col=null, sample=null, dict=null;

const LS="kharchu_v2", LSS="kharchu_v2_settings", LSC="kharchu_chat";
/* Security: everything from a backup, the cloud, phone storage or the agents passes through these before use.
   FREE = text the user or a headline writes; it is kept as is and must always be shown with esc(). */
const FREE=new Set(["about","name","label","note","person","source","title","body","link","means","rule","reasons","when"]);
const safeId=v=>String(v==null?"":v).replace(/[^\w.:-]/g,"");
const safeUrl=u=>/^https?:\/\//i.test(String(u||""))?u:"#";
const isNum=v=>v!==""&&v!=null&&typeof v!=="object"&&Number.isFinite(+v);
const stripTags=s=>s.replace(/[<>"'`]/g,"");
function scrub(v,key){ if(typeof v==="string") return FREE.has(key)?v:stripTags(v); if(Array.isArray(v)) return v.map(x=>scrub(x,key));
  if(v&&typeof v==="object"){ const o={}; Object.keys(v).forEach(k=>{ const nk=key==="navs"?k:stripTags(k); if(nk!=="__proto__") o[nk]=scrub(v[k],k); }); return o; } return v; }
function numOnly(o,keys){ keys.forEach(k=>{ if(o[k]==null||o[k]==="") return; if(isNum(o[k])) o[k]=+o[k]; else delete o[k]; }); return o; }
const list=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==="object"):[];
function cleanSettings(s){ s=scrub(s||{}); numOnly(s,["income","goal","budget","ef","age","ret","emi","debt","spendEst","liqHave","goldCal","silverCal","slab","updatedAt"]);
  if(s.accounts) s.accounts=list(s.accounts).map(a=>{ a.id=safeId(a.id)||uid("a"); if(!ACCT_TYPES[a.type]) a.type="bank"; return numOnly(a,["opening","limit"]); });
  if(s.defAcct) s.defAcct=safeId(s.defAcct); if(s.defPay&&!PAY[s.defPay]) delete s.defPay; if(s.risk&&!["safe","bal","agg"].includes(s.risk)) delete s.risk;
  if(s.holdings) s.holdings=list(s.holdings).map(h=>numOnly(h,["value","units"])); if(s.orders) s.orders=list(s.orders).map(o=>numOnly(Object.assign(o,{kind:String(o.kind||"lumpsum")}),["amount","months","er"])); if(s.tx) s.tx=list(s.tx).map(t=>numOnly(t,["units","price"]));
  ["cat","curVal"].forEach(k=>{ if(s[k]&&typeof s[k]==="object") numOnly(s[k],Object.keys(s[k])); }); if(s.mkt&&typeof s.mkt==="object") numOnly(s.mkt,Object.keys(s.mkt).filter(k=>k!=="asOf"));
  return s; }
function cleanEntry(e){ e.id=safeId(e.id)||uid("e"); ["acct","to"].forEach(k=>{ if(e[k]!=null) e[k]=safeId(e[k]); }); numOnly(e,["grams","units","price","ts","updatedAt","deletedAt"]);
  e.amount=isNum(e.amount)?+e.amount:0; if(e.category!=null) e.category=stripTags(String(e.category)); if(e.type&&!TYPES[e.type]) e.type="expense"; if(e.pay&&!PAY[e.pay]) delete e.pay;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")) e.date=ymd(new Date()); return e; }
/* agent files: bad shape, impossible time or non-numbers are dropped instead of shown */
function cleanFeed(k,d){ if(!d||typeof d!=="object") return null; d=scrub(d); const t=new Date(d.updatedAt).getTime(); if(!d.seed&&(!(t>0)||t>Date.now()+36e5)) return null;
  if(k==="market"){ const m={}; Object.entries(d.market||{}).forEach(([s,o])=>{ if(o&&typeof o==="object"){ numOnly(o,Object.keys(o)); if(o.last>0) m[s]={high52:o.last,low52:o.last,offHighPct:0,...o}; } }); d.market=m; numOnly(d,["premium"]); d.alerts=list(d.alerts); }
  if(k==="news") d.topics=list(d.topics).map(x=>Object.assign(x,{key:String(x.key||""),items:list(x.items)}));
  if(k==="ipo") d.ipos=list(d.ipos).map(x=>Object.assign(numOnly(x,["score","price_low","price_high","lot","min_amount","size_cr","ofs_pct","subscription"]),{reasons:Array.isArray(x.reasons)?x.reasons:[],headlines:list(x.headlines)}));
  return d; }
function norm(){ const d=DEF(); S=Object.assign(d,cleanSettings(S)); if(!S.accounts||!S.accounts.length) S.accounts=DEF().accounts;
  if(!S.accounts.find(a=>a.id===S.defAcct)) S.defAcct=S.accounts[0].id; ["cat","tallies","checklist","mkt","curVal"].forEach(k=>S[k]=S[k]||{});
  Object.keys(S.cat).forEach(k=>{ if(CAT_MIGRATE[k]){ S.cat[CAT_MIGRATE[k]]=S.cat[k]; delete S.cat[k]; } }); }
function migrate(e){ cleanEntry(e); if(!e.type) e.type="expense"; if(CAT_MIGRATE[e.category]) e.category=CAT_MIGRATE[e.category];
  if(e.type==="invest"&&e.category==="FD / RD"&&/silver/i.test(e.note||"")) e.category="Silver";
  if(!e.pay&&["expense","credit","invest"].includes(e.type)){ const a=acctOf(e.acct||S.defAcct); e.pay=a?(a.type==="cash"?"cash":a.type==="card"?"card":a.type==="upi"?"upi":"bank"):"bank"; }
  return e; }
function lsLoad(){ try{ entries=JSON.parse(localStorage.getItem(LS)||"[]"); }catch(e){ entries=[]; }
  try{ S=Object.assign(S,JSON.parse(localStorage.getItem(LSS)||"{}")); }catch(e){} try{ chatLog=JSON.parse(localStorage.getItem(LSC)||"[]"); }catch(e){}
  norm(); entries.forEach(migrate); }
function lsSave(){ Store.queue(); try{ localStorage.setItem(LS,JSON.stringify(entries)); localStorage.setItem(LSS,JSON.stringify(S)); localStorage.setItem(LSC,JSON.stringify(chatLog.slice(-30))); }catch(e){} }
function setStatus(){ const el=$("#status"); if(!el) return; el.textContent=(col||(FB&&FB.user))?(navigator.onLine?"☁ Synced":"📴 Offline · saved"):(navigator.onLine?"📱 On phone":"📴 Offline · saved"); }
function rowsFrom(snap){ const arr=(snap&&(snap.docs||snap))||[]; const out=[]; (Array.isArray(arr)?arr:[]).forEach(d=>{ const v=typeof d.data==="function"?d.data():(d.data||d); if(v) out.push({...v,_id:d.id||v.id}); }); return out; }
async function initCloud(){
  if(!HAS_CLAUDE) return;
  try{ const [dbx,user]=await Promise.all([claude.use("db"),claude.use("user")]); if(!dbx||!user) return;
    const id=await user.id(); col=dbx.collection("data/users/"+id); const timer=setTimeout(setStatus,10000); let first=true;
    col.onSnapshot(snap=>{ clearTimeout(timer); const rows=rowsFrom(snap);
      const remote=rows.filter(r=>r.kind==="entry"||(r.amount!=null&&r.kind!=="settings")).map(r=>{const {_id,kind,...e}=r; e.id=e.id||_id; return e;});
      const st=rows.find(r=>r.kind==="settings");
      if(first){ first=false; const ids=new Set(remote.map(r=>r.id)); entries.filter(e=>!ids.has(e.id)).forEach(e=>{ remote.push(e); col.doc(e.id).set({...e,kind:"entry"}).catch(()=>{}); });
        if(!st) col.doc("settings").set({...S,kind:"settings"}).catch(()=>{}); }
      if(st){ const {kind,_id,...s}=st; S=s; norm(); } entries=remote.map(migrate); lsSave(); renderAll(); setStatus();
    },()=>{ clearTimeout(timer); col=null; setStatus(); });
  }catch(e){ col=null; }
}
async function putEntry(e){ e.updatedAt=Date.now(); lsSave(); FB.put(e); if(col){ try{ await col.doc(e.id).set({...e,kind:"entry"}); }catch(x){} } }
async function addEntries(list){ for(const e of list){ e.id=uid("e"); e.ts=Date.now(); e.updatedAt=e.ts; entries.push(e); } lsSave(); renderAll(); for(const e of list) await putEntry(e); }
async function delEntry(id){ const gone=entries.find(e=>e.id===id); if(gone){ trash.unshift({...gone,deletedAt:Date.now()}); trash=trash.filter(t=>Date.now()-t.deletedAt<90*864e5).slice(0,500); } entries=entries.filter(e=>e.id!==id); FB.del(id); lsSave(); renderAll(); if(col){ try{ await col.doc(id).delete(); }catch(e){} } }
async function saveS(){ S.updatedAt=Date.now(); lsSave(); FB.putS(); if(col){ try{ await col.doc("settings").set({...S,kind:"settings"}); }catch(e){} } }

/* ===================== ACCOUNTS ===================== */
const acctOf=id=>S.accounts.find(a=>a.id===id);
const firstOf=t=>(S.accounts.find(a=>a.type===t)||{}).id;
function acctForPay(p){ if(p==="cash") return firstOf("cash")||S.defAcct; if(p==="card") return firstOf("card")||ensureCard(); if(["phonepe","gpay","paytm","upi"].includes(p)) return firstOf("upi")||firstOf("bank")||S.defAcct; return firstOf("bank")||S.defAcct; }
function ensureCard(){ const a={id:uid("a"),name:"Credit card",type:"card",opening:0,limit:0}; S.accounts.push(a); saveS(); return a.id; }
const acctId=e=>(e.acct&&acctOf(e.acct))?e.acct:S.defAcct;
function effect(e,aid){ const a=acctId(e),amt=+e.amount||0;
  switch(e.type){ case"expense":case"lend":case"repay":case"invest": return a===aid?-amt:0; case"credit":case"collect":case"borrow": return a===aid?amt:0;
    case"transfer": return (a===aid?-amt:0)+(e.to===aid?amt:0); case"adjust": return a===aid?amt:0; } return 0; }
function balance(aid){ const a=acctOf(aid); let b=+(a&&a.opening)||0; entries.forEach(e=>b+=effect(e,aid)); return b; }
function dues(){ const m={}; entries.forEach(e=>{ if(!["lend","collect","borrow","repay"].includes(e.type)) return; const p=(e.person||"Someone").trim(),k=p.toLowerCase();
  m[k]=m[k]||{name:p,recv:0,pay:0,last:e.date}; if(e.type==="lend")m[k].recv+=e.amount; if(e.type==="collect")m[k].recv-=e.amount; if(e.type==="borrow")m[k].pay+=e.amount; if(e.type==="repay")m[k].pay-=e.amount; if(e.date>m[k].last)m[k].last=e.date; });
  return Object.values(m).filter(d=>Math.abs(d.recv)>.5||Math.abs(d.pay)>.5); }
function position(){ let liquid=0,cardDue=0,cardLimit=0; const list=S.accounts.map(a=>{ const b=balance(a.id); if(a.type==="card"){ cardDue+=Math.max(0,-b); cardLimit+=+a.limit||0; } else liquid+=b; return {...a,bal:b}; });
  const ds=dues(),recv=ds.reduce((s,d)=>s+Math.max(0,d.recv),0),pay=ds.reduce((s,d)=>s+Math.max(0,d.pay),0);
  const pv=portfolio().value; return {list,liquid,cardDue,cardLimit,recv,pay,invested:pv,net:liquid-cardDue+recv-pay+pv}; }

/* ===================== PARSER ===================== */
const TE_DIG={"౦":"0","౧":"1","౨":"2","౩":"3","౪":"4","౫":"5","౬":"6","౭":"7","౮":"8","౯":"9"};
const NW={}; function nw(t,v,...w){ w.forEach(x=>NW[x]={type:t,val:v}); }
nw("n",1,"okati","oka","okka","one","ఒకటి","ఒక","ఒక్క");nw("n",2,"rendu","two","రెండు");nw("n",3,"moodu","mudu","three","మూడు");nw("n",4,"nalugu","naalugu","four","నాలుగు");
nw("n",5,"aidu","ayidu","five","ఐదు","అయిదు");nw("n",6,"aaru","six","ఆరు");nw("n",7,"edu","eedu","yedu","seven","ఏడు");nw("n",8,"enimidi","eight","ఎనిమిది");nw("n",9,"tommidi","thommidi","nine","తొమ్మిది");
nw("n",10,"padi","ten","పది");nw("n",15,"padihenu","fifteen","పదిహేను");nw("n",20,"iravai","eravai","twenty","ఇరవై");nw("n",25,"ఇరవైఐదు");nw("n",30,"muppai","thirty","ముప్పై","ముప్ఫై");
nw("n",40,"nalabhai","nalabai","forty","నలభై");nw("n",50,"yabhai","yabai","fifty","యాభై");nw("n",60,"aravai","sixty","అరవై");nw("n",70,"debbai","seventy","డెబ్బై");nw("n",80,"enabhai","enabai","eighty","ఎనభై");nw("n",90,"tombhai","ninety","తొంభై");
nw("h",100,"vanda","vandalu","vandala","vandha","hundred","వంద","వందలు","వందల","nuta","nooru","నూట","నూరు");
nw("v",200,"rendondalu","rendu_vandalu","రెండొందలు","రెండువందలు");nw("v",300,"moodondalu","మూడొందలు","మూడువందలు");nw("v",400,"nalugondalu","నాలుగొందలు");nw("v",500,"aidondalu","ఐదొందలు","అయిదొందలు","ఐదువందలు");
nw("v",600,"aarondalu","ఆరొందలు");nw("v",700,"edondalu","ఏడొందలు");nw("v",800,"enimidondalu","ఎనిమిదొందలు");nw("v",900,"tommidondalu","తొమ్మిదొందలు");
nw("k",1000,"veyyi","veyi","vela","velu","vel","thousand","k","వెయ్యి","వేలు","వేల","వేయి");nw("l",100000,"laksha","lakh","lakhs","lac","lakshalu","లక్ష","లక్షలు","లక్షల");
const FILLER=/^(rupees?|rupayalu|rupaayalu|rs\.?|₹|రూపాయలు|రూపాయల|రూపాయి|ki|ku|ke|kosam|కి|కు|కోసం|lo|లో|ga|గా|ivvala|ivala|ఈరోజు|today|naku|నాకు|nenu|నేను|tho|తో|through|via|using|by|paid|pay|chesanu|chesa|kattanu|katta|ichanu)$/i;
const KW=[
 ["Clothes",/clothes|cloth|battalu|batalu|dress|shirt|pant|saree|chira|jeans|kurta|బట్టలు|చీర|డ్రెస్|షర్ట్/i],
 ["Travel",/flight|trip|travel|tour|hotel room|room booking|train ticket|bus ticket|irctc|టూర్|ట్రిప్|ప్రయాణం/i],
 ["Transport & Fuel",/petrol|diesel|fuel|auto|cab|uber|ola|rapido|bus|metro|toll|parking|bike service|car wash|పెట్రోల్|డీజిల్|ఆటో|బస్|మెట్రో|టోల్|పార్కింగ్|బండి/i],
 ["Food",/tea|chai|coffee|lunch|dinner|breakfast|tiffin|biryani|hotel|meals|bhojanam|bhojan|snack|swiggy|zomato|juice|food|టీ|చాయ్|కాఫీ|భోజనం|టిఫిన్|బిర్యానీ|హోటల్|లంచ్|డిన్నర్|స్నాక్స్|జ్యూస్|మీల్స్/i],
 ["Groceries",/grocer|sarukulu|saamaanu|kirana|vegetable|kooragay|kuragay|milk|paalu|palu|rice|biyyam|dmart|fruits|pandlu|oil|nune|సరుకులు|కిరాణా|కూరగాయలు|పాలు|బియ్యం|పండ్లు|నూనె|డిమార్ట్|సామాను/i],
 ["Bills & Recharge",/bill|recharge|current|electric|wifi|internet|broadband|gas|cylinder|water|dth|mobile|బిల్|బిల్లు|రీఛార్జ్|కరెంట్|కరెంటు|గ్యాస్|సిలిండర్|నీళ్ళు|నీళ్లు|వైఫై|ఇంటర్నెట్/i],
 ["Rent & Home",/rent|adde|maintenance|repair|furniture|అద్దె|రెంట్|మెయింటెనెన్స్|రిపేర్/i],
 ["Insurance",/insurance|premium|policy|\blic\b|ఇన్సూరెన్స్|పాలసీ|ప్రీమియం/i],
 ["Health",/medicine|mandulu|hospital|doctor|pharmacy|clinic|scan|gym|మందులు|హాస్పిటల్|ఆసుపత్రి|డాక్టర్|మెడిసిన్|జిమ్/i],
 ["Personal care",/salon|haircut|parlour|parlor|cosmetic|soap|shampoo|cutting|సెలూన్|కటింగ్/i],
 ["EMI / Loan",/\bemi\b|installment|vayida|ఈఎంఐ|ఇఎంఐ|వాయిదా/i],
 ["Business / Site",/site|labou?r|cement|steel|material|coolie|mestri|kooli|office|సైట్|లేబర్|సిమెంట్|స్టీల్|కూలీ|మేస్త్రీ|మెటీరియల్/i],
 ["Education",/fees|school|college|course|books?|exam|tuition|ఫీజు|స్కూల్|కాలేజీ|పుస్తకాలు|ట్యూషన్/i],
 ["Shopping",/shopping|shoes|amazon|flipkart|myntra|phone|watch|gadget|చెప్పులు|షాపింగ్/i],
 ["Entertainment",/movie|cinema|netflix|prime|hotstar|party|సినిమా|మూవీ|పార్టీ/i],
 ["Gifts & Pooja",/gift|pooja|puja|temple|gudi|donation|festival|kanuka|గిఫ్ట్|పూజ|గుడి|కానుక|దానం|పండుగ/i],
 ["Family",/family|amma|nanna|wife|kids|pillalu|son|daughter|అమ్మ|నాన్న|పిల్లలు|భార్య|కుటుంబం/i]];
const CRKW=[["Salary",/salary|jeetham|jeetam|jitham|జీతం|సాలరీ/i],["Client payment",/client|payment|invoice|bill amount|party|క్లయింట్|పేమెంట్/i],["Business income",/business|contract|work done|site/i],
 ["Interest / Dividend",/interest|dividend|vaddi|వడ్డీ|డివిడెండ్/i],["Refund",/refund|cashback|return|రీఫండ్/i],["Gift received",/gift|kanuka|కానుక/i],["Loan received",/loan|లోన్/i]];
const INVKW=[["Gold",/gold|bangaram|బంగారం/i],["Silver",/silver|vendi|వెండి/i],["IPO",/\bipo\b/i],["Bonds",/bond|g-?sec|gsec|treasury|t-?bill/i],["PPF / NPS",/ppf|nps|pension/i],
 ["FD / RD",/\bfd\b|\brd\b|fixed deposit|recurring|chit|chitti|చిట్టీ/i],["Stocks",/stocks?\b|shares?\b|equity|షేర్/i],["Mutual fund SIP",/sip|mutual|fund|elss|index|etf/i]];
const INV_RE=/\bsip\b|mutual fund|\bfd\b|\brd\b|fixed deposit|ppf|nps|elss|invest|stocks?\b|shares\b|gold|silver|bangaram|vendi|bond|\bipo\b|\betf\b|chit|chitti|పెట్టుబడి|బంగారం|వెండి|షేర్లు|చిట్టీ/i;
const CREDIT_RE=/credit|credited|received|recieved|vachindi|vacchindi|vachhindi|vachayi|vacchayi|jama|icharu|ichcharu|income|salary|jeetham|refund|cashback|వచ్చింది|వచ్చాయి|జమ|ఇచ్చారు|క్రెడిట్|జీతం|రీఫండ్/i;
const LEND_RE=/appu ichanu|appu icha|appu ichha|lent|lend|gave loan|అప్పు ఇచ్చా|అప్పుగా ఇచ్చా/i;
const COLLECT_RE=/tirigi ichadu|tirigi ichindi|thirigi ichadu|return ichadu|returned|paid back|gave back|vapas|తిరిగి ఇచ్చాడు|తిరిగి ఇచ్చింది|వెనక్కి ఇచ్చాడు/i;
const BORROW_RE=/appu teesukunna|appu tisukunna|teesukunnanu|borrowed|borrow|అప్పు తీసుకున్నా/i;
const REPAY_RE=/tirigi ichanu|thirigi ichanu|return chesanu|repaid|appu teerchanu|తిరిగి ఇచ్చాను|అప్పు తీర్చాను/i;
const ATM_RE=/\batm\b|withdraw|withdrew|cash draw|cash teesa|cash tisa|డ్రా|ఏటీఎం/i;
const CARDBILL_RE=/card bill|card payment|credit card bill|card due|కార్డ్ బిల్/i;
const QUESTION_RE=/\?|can i|should i|shall i|konocha|konacha|kontanu|konala|kanala|cheyyocha|pettocha|teesukovacha|tisukovacha|కొనొచ్చా|కొనాలా|కొంటాను|చేయొచ్చా|పెట్టొచ్చా|తీసుకోవచ్చా|కొనవచ్చా/i;
function detectPay(ws){
  if(/phone ?pe|ఫోన్ ?పే/i.test(ws)) return "phonepe"; if(/gpay|g pay|google pay|జీపే/i.test(ws)) return "gpay"; if(/paytm|పేటీఎం/i.test(ws)) return "paytm";
  if(/\bupi\b|bhim|యూపీఐ/i.test(ws)) return "upi"; if(/credit card|\bcard\b|కార్డ్|కార్డు/i.test(ws)) return "card";
  if(/\bcash\b|naga?du|క్యాష్|నగదు/i.test(ws)) return "cash"; if(/\bbank\b|neft|imps|rtgs|account|బ్యాంక్/i.test(ws)) return "bank"; return null; }
function detectPerson(text){
  const m=text.match(/([A-Za-zఀ-౿]+)\s+(?:ki|ku|కి|కు|nunchi|ninchi|నుంచి|నుండి|daggara|దగ్గర)(?=\s|$)/i);
  if(m&&!/^\d/.test(m[1])&&!FILLER.test(m[1])&&!NW[m[1].toLowerCase()]) return m[1][0].toUpperCase()+m[1].slice(1);
  const w=text.trim().split(/\s+/)[0]; if(w&&!/^\d/.test(w)&&!NW[w.toLowerCase()]&&!FILLER.test(w)) return w[0].toUpperCase()+w.slice(1); return "Someone"; }
function tokenize(text){
  let t=text.replace(/[౦-౯]/g,c=>TE_DIG[c]).replace(/(\d),(\d)/g,"$1$2").replace(/₹\s*/g," ");
  t=t.replace(/(\d)\s*(k|K)\b/g,"$1 k").replace(/(\d+(?:\.\d+)?)/g," $1 ").replace(/\b(rendu)\s+(vandalu)\b/gi,"rendu_vandalu");
  ["రెండు వందలు","మూడు వందలు","ఇరవై ఐదు","ఐదు వందలు"].forEach(p=>{ t=t.split(p).join(p.replace(/ /g,"")); });
  return t.split(/(\s+|[,;.!?।\n]|\band\b|\bmariyu\b|\binka\b|\bthen\b|మరియు|ఇంకా|తర్వాత)/i).map(s=>s&&s.trim()).filter(Boolean); }
const isSep=w=>/^([,;.!?।]|and|mariyu|inka|then|మరియు|ఇంకా|తర్వాత)$/i.test(w);
const numWord=w=>NW[w.toLowerCase()]||NW[w]||null;
function extractAmounts(text){
  const toks=tokenize(text),groups=[]; let words=[],i=0;
  while(i<toks.length){ const w=toks[i];
    if(isSep(w)){ const ws=words.filter(x=>x!=="|"&&!FILLER.test(x)); if(ws.length&&groups.length&&!groups.lastSepClosed){ const pg=groups[groups.length-1]; if(!pg.words.length) pg.words=ws; else pg.tail=(pg.tail||[]).concat(ws); words=[]; } groups.lastSepClosed=true; i++; continue; }
    if(/^\d+(\.\d+)?$/.test(w)||(numWord(w)&&w.toLowerCase()!=="k")){
      let total=0,cur=0,got=false;
      while(i<toks.length){ const x=toks[i];
        if(/^\d+(\.\d+)?$/.test(x)){ if(got&&cur) break; cur+=parseFloat(x); got=true; i++; continue; }
        const n=numWord(x); if(!n) break; if(x.toLowerCase()==="k"&&!got) break;
        if(n.type==="n"){ if(got&&cur&&cur<10&&n.val<10) break; cur+=n.val; } else if(n.type==="h"){ cur=(cur||1)*100; total+=cur; cur=0; }
        else if(n.type==="v"){ total+=cur?cur*1000+n.val:n.val; cur=0; } else if(n.type==="k"){ total=(total+(cur||1))*1000; cur=0; } else if(n.type==="l"){ total=(total+(cur||1))*100000; cur=0; }
        got=true; i++; }
      const amount=total+cur; if(amount>0){ const ws=words.filter(x=>x!=="|"&&!FILLER.test(x)); while(groups.length&&ws.length>1&&detectPay(ws[0])){ const pg=groups[groups.length-1]; pg.tail=(pg.tail||[]).concat(ws.shift()); } groups.push({amount,words:ws}); groups.lastSepClosed=false; } words=[]; continue; }
    words.push(w); i++; }
  const tail=words.filter(x=>x!=="|"&&!FILLER.test(x));
  if(tail.length&&groups.length){ const g=groups[groups.length-1]; if(!g.words.length) g.words=tail; else g.tail=tail; }
  if(groups.length>1&&!groups[0].words.length){ for(let k=0;k<groups.length-1;k++) groups[k].words=groups[k+1].words; groups[groups.length-1].words=groups[groups.length-1].tail||[]; groups[groups.length-1].tail=null; }
  return groups; }
const pickCat=(ws,list,def)=>{ for(const [c,re] of list) if(re.test(ws)) return c; return def; };
const STOPW=/^(ninna|monna|yesterday|నిన్న|మొన్న|cash|card|upi|gpay|phonepe|phone|pe|paytm|google|క్యాష్|కార్డ్|ఫోన్పే|grams?|gm|g)$/i;
function localParse(text){
  const d=new Date(); if(/ninna|yesterday|నిన్న/i.test(text)) d.setDate(d.getDate()-1); else if(/monna|day before|మొన్న/i.test(text)) d.setDate(d.getDate()-2);
  const date=ymd(d);
  let grams=null; const gm=text.match(/(\d+(?:\.\d+)?)\s*(?:g|gm|gms|grams?|గ్రాములు|గ్రాము)\b/i);
  if(gm&&/gold|silver|bangaram|vendi|బంగారం|వెండి/i.test(text)){ grams=parseFloat(gm[1]); text=text.replace(gm[0]," "); }
  const groups=extractAmounts(text),single=groups.length===1,gPay=detectPay(text);
  return groups.map(g=>{
    const raw=single?text:g.words.concat(g.tail||[]).join(" "); const ws=raw.replace(/credit\s*card/gi,"card").replace(/క్రెడిట్ కార్డ్/g,"కార్డ్");
    const pay=detectPay(ws)||gPay||null; const note=g.words.filter(x=>!STOPW.test(x)&&!CREDIT_RE.test(x)).join(" ").trim();
    const base={date,amount:Math.round(g.amount*100)/100}; const bankId=firstOf("bank")||S.defAcct;
    if(single&&ATM_RE.test(ws)) return {...base,type:"transfer",acct:bankId,to:firstOf("cash")||bankId,note:"ATM withdrawal"};
    if(single&&CARDBILL_RE.test(ws)){ const c=firstOf("card"); if(c) return {...base,type:"transfer",acct:bankId,to:c,note:"Credit card bill"}; }
    const withAcct=o=>{ if(pay){ o.pay=pay; o.acct=acctForPay(pay); } return o; };
    if(single&&REPAY_RE.test(ws)) return withAcct({...base,type:"repay",person:detectPerson(text),note:"Repaid"});
    if(single&&COLLECT_RE.test(ws)) return withAcct({...base,type:"collect",person:detectPerson(text),note:"Got back"});
    if(single&&BORROW_RE.test(ws)) return withAcct({...base,type:"borrow",person:detectPerson(text),note:"Borrowed"});
    if(single&&LEND_RE.test(ws)) return withAcct({...base,type:"lend",person:detectPerson(text),note:"Lent"});
    if(INV_RE.test(ws)&&!CREDIT_RE.test(ws)){ const c=pickCat(ws,INVKW,"Other investment"); const o=withAcct({...base,type:"invest",category:c,note:note||c}); if(grams&&(c==="Gold"||c==="Silver")) o.grams=grams; return o; }
    if(CREDIT_RE.test(ws)){ const c=pickCat(ws,CRKW,"Other income"); return withAcct({...base,type:"credit",category:c,note:note||c}); }
    const c=pickCat(ws,KW,"Others"); return withAcct({...base,type:"expense",category:c,note:note||c,biz:c==="Business / Site"||/business|client|office|site/i.test(ws)});
  }); }

async function aiParse(text){
  if(!sample||!navigator.onLine) return null;
  const prompt=`Convert this spoken money note into ledger entries. Speaker in Hyderabad, India; English, Telugu script, romanized Telugu or mixed. Today ${ymd(new Date())} (${new Date().toLocaleDateString("en-IN",{weekday:"long"})}).
type: expense | credit (money in) | invest (SIP, MF, stocks, gold, silver, bonds, FD, RD, PPF, NPS, IPO, chit) | transfer (ATM withdrawal, credit-card bill) | lend | collect | borrow | repay.
pay (how paid) one of: ${Object.keys(PAY).join(", ")} or null if not said.
Number words: vanda=100, aidu vandalu/ఐదొందలు=500, veyyi=1000, rendu velu=2000, laksha=100000. Resolve ninna/నిన్న, monna, weekdays.
expense category exactly one of: ${Object.keys(EXP_CATS).join(", ")}. credit: ${Object.keys(CR_CATS).join(", ")}. invest: ${Object.keys(INV_CATS).join(", ")}. others "".
grams for gold/silver if said. person for lend/collect/borrow/repay. biz=true for business/site cost. note 2-5 English words.
Return ONLY JSON array: [{"date":"YYYY-MM-DD","type":"expense","amount":500,"category":"Transport & Fuel","pay":"cash","person":null,"grams":null,"biz":false,"note":"Petrol"}]. [] if no amount.
Note: """${text}"""`;
  try{ const ac=new AbortController(),to=setTimeout(()=>ac.abort(),12000); let v;
    if(typeof sample.json==="function") v=await sample.json(prompt,{modelTier:"quick",signal:ac.signal});
    else { const r=await sample(prompt,{modelTier:"quick",signal:ac.signal}); v=JSON.parse(r.text.slice(r.text.indexOf("["),r.text.lastIndexOf("]")+1)); }
    clearTimeout(to); if(v&&!Array.isArray(v)&&Array.isArray(v.entries)) v=v.entries; if(!Array.isArray(v)) return null;
    return v.filter(e=>e&&+e.amount>0).map(e=>{ const type=TYPES[e.type]&&e.type!=="adjust"?e.type:"expense"; const cats=catsFor(type);
      const o={date:/^\d{4}-\d{2}-\d{2}$/.test(e.date)?e.date:ymd(new Date()),type,amount:+e.amount,category:cats?(cats[e.category]?e.category:Object.keys(cats).slice(-1)[0]):"",note:String(e.note||e.category||"").slice(0,60)};
      if(PAY[e.pay]){ o.pay=e.pay; o.acct=acctForPay(e.pay); }
      if(type==="transfer"){ if(/card/i.test(o.note)){ o.acct=firstOf("bank")||S.defAcct; o.to=firstOf("card")||ensureCard(); } else { o.acct=firstOf("bank")||S.defAcct; o.to=firstOf("cash")||S.defAcct; } delete o.pay; }
      if(["lend","collect","borrow","repay"].includes(type)) o.person=e.person||"Someone"; if(type==="expense") o.biz=!!e.biz; if(e.grams) o.grams=+e.grams; return o; });
  }catch(e){ if(e&&e.code==="not_granted") sample=null; return null; } }

async function handleText(text){
  text=(text||"").trim(); if(!text) return;
  if(QUESTION_RE.test(text)){ routeQuestion(text); return; }
  showLive("Understanding…"); let list=await aiParse(text); if(!list||!list.length) list=localParse(text); showLive("");
  if(!list.length){ toast("No amount found — try “tea 20” / “టీ 20”"); return; }
  list.forEach(e=>{ if(["expense","credit","invest"].includes(e.type)&&!e.pay){ e.pay=S.defPay; e.acct=acctForPay(S.defPay); } });
  if(list.length===1) openAdd(list[0],{heard:text}); else openMulti(list,text); }
function routeQuestion(text){ const g=extractAmounts(text); showTab("coach");
  const item=text.replace(QUESTION_RE,"").replace(/\b(i|buy|purchase|konali|konala|kontanu|konocha|kanala)\b/gi,"").replace(/(rupees?|rs\.?|₹|రూపాయలు)/gi,"").replace(/[\d,.?]+/g,"").replace(/\s+/g," ").trim();
  if(g.length){ $("#qItem").value=item; $("#qAmt").value=g[0].amount; checkSpend(); $("#askCard").scrollIntoView({behavior:"smooth"}); }
  else if(sample&&navigator.onLine){ $("#chatIn").value=text; sendChat(); } else { $("#qItem").value=item; $("#qAmt").focus(); toast("Add the amount"); } }

/* ===================== ADD / EDIT SHEET ===================== */
let draft=null, editId=null;
function openAdd(pre,opt={}){
  editId=opt.edit||null;
  draft=Object.assign({type:"expense",amount:"",category:"",pay:S.defPay,date:ymd(new Date()),note:""},pre||{});
  if(!draft.category){ const c=catsFor(draft.type); draft.category=c?"":""; }
  if(["expense","credit","invest"].includes(draft.type)&&!draft.pay) draft.pay=S.defPay;
  renderAdd(opt.heard); $("#addSheet").classList.add("on");
  if(!pre||!pre.amount) setTimeout(()=>{ const a=$("#dAmt"); a&&a.focus(); },120); }
function renderAdd(heard){
  const d=draft, cats=catsFor(d.type), due=["lend","collect","borrow","repay"].includes(d.type);
  const typeBtns=["expense","credit","invest","transfer","lend","collect","borrow","repay"].map(t=>`<button data-dt="${t}" class="${d.type===t?"on":""}">${TYPES[t]}</button>`).join("");
  $("#addPane").innerHTML=`<div class="grab"></div><h3>${editId?"Edit entry":"Add entry"}</h3>${heard?`<div class="hint">Heard: “${esc(heard)}”</div>`:""}
   <div class="types">${typeBtns}</div>
   <div class="amtbox"><span>₹</span><input id="dAmt" type="number" inputmode="decimal" placeholder="0" value="${d.amount||""}"></div>
   ${cats?`<div class="lbl2">Category</div><div class="grid">${Object.entries(cats).map(([c,[ic,bg]])=>`<button class="tile ${d.category===c?"on":""}" data-dc="${esc(c)}"><span class="e" style="background:${bg}">${ic}</span>${c}</button>`).join("")}</div>`:""}
   ${d.type==="invest"&&(d.category==="Gold"||d.category==="Silver")?`<div class="frow"><input class="fin" id="dGrams" type="number" inputmode="decimal" placeholder="Grams (optional)" value="${d.grams||""}"></div>`:""}
   ${d.type==="invest"?`<div class="frow"><input class="fin" id="dUnits" type="number" step="any" inputmode="decimal" placeholder="Units (optional)" value="${d.units||""}"><input class="fin" id="dPrice" type="number" step="any" inputmode="decimal" placeholder="NAV / price (optional)" value="${d.price||""}"></div><div class="hint">Units + NAV make the 🧾 Tax harvest work.</div>`:""}
   ${due?`<div class="lbl2">Person</div><input class="fin" id="dPerson" style="width:100%" value="${esc(d.person||"")}" placeholder="Name">`:""}
   ${d.type==="transfer"?`<div class="lbl2">From → To</div><div class="two"><select class="fin" id="dFrom">${S.accounts.map(a=>`<option value="${a.id}" ${a.id===(d.acct||firstOf("bank"))?"selected":""}>${esc(a.name)}</option>`).join("")}</select>
     <select class="fin" id="dTo">${S.accounts.map(a=>`<option value="${a.id}" ${a.id===(d.to||firstOf("cash"))?"selected":""}>${esc(a.name)}</option>`).join("")}</select></div>`
   :`<div class="lbl2">${d.type==="credit"||d.type==="collect"||d.type==="borrow"?"Received in":"Paid with"}</div><div class="chips">${Object.entries(PAY).map(([k,[n,c]])=>`<button class="chip ${d.pay===k?"on":""}" data-dp="${k}"><span class="dot" style="background:${c}"></span>${n}</button>`).join("")}</div>`}
   <div class="frow"><input class="fin" id="dNote" placeholder="Note (optional)" value="${esc(d.note&&d.note!==d.category?d.note:"")}"><input class="fin" id="dDate" type="date" value="${d.date}" style="max-width:150px"></div>
   ${d.type==="expense"?`<label class="chk" style="border:0;padding-top:12px"><input type="checkbox" id="dBiz" ${d.biz?"checked":""}><span>Business expense (for CA / tax)</span></label>`:""}
   ${editId?"":`<div class="lbl2">Or type it like you talk</div><div class="typer"><input id="dTalk" placeholder="lunch 180 phonepe, petrol 500 cash"><button id="dTalkGo">Fill</button></div>`}
   <button class="btn gold" id="dSave">${editId?"Update":"Save"}</button>
   ${editId?`<div class="two"><button class="btn" id="dCancel">Cancel</button><button class="btn dan" id="dDel">Delete</button></div>`:`<button class="btn" id="dCancel">Cancel</button>`}`;
}
function readDraft(){ const g=id=>$(id); if(g("#dAmt")) draft.amount=+g("#dAmt").value||0; if(g("#dNote")) draft.note=g("#dNote").value.trim(); if(g("#dDate")) draft.date=g("#dDate").value||ymd(new Date());
  if(g("#dPerson")) draft.person=g("#dPerson").value.trim(); if(g("#dGrams")) draft.grams=+g("#dGrams").value||undefined; if(g("#dUnits")){ draft.units=+g("#dUnits").value||undefined; draft.price=+g("#dPrice").value||undefined; } if(g("#dBiz")) draft.biz=g("#dBiz").checked;
  if(g("#dFrom")){ draft.acct=g("#dFrom").value; draft.to=g("#dTo").value; } }
$("#addPane").addEventListener("click",async ev=>{
  const b=ev.target.closest("button"); if(!b) return;
  if(b.dataset.dt){ readDraft(); draft.type=b.dataset.dt; draft.category=""; if(draft.type==="transfer"){ delete draft.pay; } else if(!draft.pay) draft.pay=S.defPay; renderAdd(); return; }
  if(b.dataset.dc){ readDraft(); draft.category=b.dataset.dc; renderAdd(); return; }
  if(b.dataset.dp){ readDraft(); draft.pay=b.dataset.dp; renderAdd(); return; }
  if(b.id==="dCancel"){ closeSheet("#addSheet"); return; }
  if(b.id==="dDel"){ const id=editId; closeSheet("#addSheet"); await delEntry(id); toast("Deleted"); return; }
  if(b.id==="dTalkGo"){ const t=$("#dTalk").value; if(!t.trim()) return; closeSheet("#addSheet"); handleText(t); return; }
  if(b.id==="dSave"){ readDraft(); const d=draft;
    if(!d.amount){ toast("Enter amount"); return; }
    const cats=catsFor(d.type); if(cats&&!d.category){ toast("Pick a category"); return; }
    if(["lend","collect","borrow","repay"].includes(d.type)&&!d.person){ toast("Enter the person's name"); return; }
    if(d.pay&&d.type!=="transfer") d.acct=acctForPay(d.pay);
    if(!d.note) d.note=d.category||TYPES[d.type];
    const clean={...d}; Object.keys(clean).forEach(k=>{ if(clean[k]===undefined||clean[k]==="") delete clean[k]; });
    const id=editId; closeSheet("#addSheet");   /* closeSheet clears editId, so keep it first */
    if(id){ const e=entries.find(x=>x.id===id); if(e){ Object.keys(e).forEach(k=>{ if(!["id","ts"].includes(k)) delete e[k]; }); Object.assign(e,clean); renderAll(); await putEntry(e); toast("Updated"); } }
    else { await addEntries([clean]); afterSaveToast([clean]); } }
});
function afterSaveToast(list){ const sp=list.filter(e=>e.type==="expense").reduce((s,e)=>s+e.amount,0); const st=monthStats();
  let m=`Saved ${list.length>1?list.length+" entries":""}`.trim(); if(sp&&st.budget) m+=` · ${inr(Math.max(0,st.budget-st.s.E))} left this month`; if(sp&&st.safeToday!=null&&st.safeToday<0) m+=" · ⚠ over today's safe limit"; toast(m); }
function openMulti(list,heard){
  window._multi=list;
  const row=(e,i)=>{ const cats=catsFor(e.type); const [ic,bg]=catIcon(e.type,e.category);
    return `<div class="pv" data-i="${i}"><div class="top"><div style="display:flex;gap:10px;align-items:center"><span class="ic" style="background:${bg}">${ic}</span><b>${TYPES[e.type]}</b></div><input data-f="amount" type="number" value="${e.amount}"></div>
      ${cats?`<select data-f="category">${Object.keys(cats).map(c=>`<option ${c===e.category?"selected":""}>${c}</option>`).join("")}</select>`:""}
      ${e.type!=="transfer"?`<select data-f="pay">${Object.entries(PAY).map(([k,[n]])=>`<option value="${k}" ${k===e.pay?"selected":""}>${n}</option>`).join("")}</select>`:""}
      <div class="frow" style="margin-top:6px"><input class="fin" data-f="note" value="${esc(e.note)}"><button class="mini" data-rm="${i}" style="color:var(--exp)">Remove</button></div></div>`; };
  $("#multiPane").innerHTML=`<div class="grab"></div><h3>${list.length} entries found</h3><div class="hint">Heard: “${esc(heard)}”</div><div style="margin-top:12px">${list.map(row).join("")}</div>
    <button class="btn gold" id="mSave">Save all</button><button class="btn" id="mCancel">Cancel</button>`;
  $("#multiSheet").classList.add("on"); }
$("#multiPane").addEventListener("change",ev=>{ const box=ev.target.closest(".pv"); if(!box) return; const e=window._multi[+box.dataset.i],f=ev.target.dataset.f;
  e[f]=f==="amount"?+ev.target.value:ev.target.value; if(f==="pay") e.acct=acctForPay(e.pay); });
$("#multiPane").addEventListener("click",async ev=>{ const b=ev.target.closest("button"); if(!b) return;
  if(b.dataset.rm){ window._multi.splice(+b.dataset.rm,1); window._multi.length?openMulti(window._multi,""):closeSheet("#multiSheet"); return; }
  if(b.id==="mCancel") closeSheet("#multiSheet");
  if(b.id==="mSave"){ const ok=window._multi.filter(e=>e.amount>0); closeSheet("#multiSheet"); await addEntries(ok); afterSaveToast(ok); } });
function closeSheet(s){ $(s).classList.remove("on"); if(s==="#addSheet") editId=null; }
["#addSheet","#multiSheet","#modal"].forEach(s=>$(s).addEventListener("click",ev=>{ if(ev.target.id===s.slice(1)) closeSheet(s); }));
function openEdit(id){ const e=entries.find(x=>x.id===id); if(!e) return; if(e.type==="adjust"){ modal(`<div class="grab"></div><h3>Tally adjustment</h3><div class="hint">${inr(e.amount)} on ${e.date} to match the real balance of ${esc((acctOf(e.acct)||{}).name)}.</div><button class="btn dan" id="adjDel">Delete adjustment</button><button class="btn" data-close>Close</button>`); $("#adjDel").onclick=async()=>{ closeSheet("#modal"); await delEntry(id); }; return; }
  openAdd({...e},{edit:id}); }
function modal(h){ $("#modalPane").innerHTML=h; $("#modal").classList.add("on"); }
$("#modalPane").addEventListener("click",ev=>{ if(ev.target.closest("[data-close]")) closeSheet("#modal"); });

/* ===================== ANALYTICS ===================== */
const monthKey=d=>ymd(d).slice(0,7);
function sumOf(list){ let E=0,C=0,I=0; const ec={},cc={},ic={},pc={};
  list.forEach(e=>{ if(e.opening) return; const a=+e.amount||0; if(e.type==="credit"){C+=a;cc[e.category]=(cc[e.category]||0)+a;} else if(e.type==="invest"){I+=a;ic[e.category]=(ic[e.category]||0)+a;} else if(e.type==="expense"){E+=a;ec[e.category]=(ec[e.category]||0)+a; const p=e.pay||"bank"; pc[p]=(pc[p]||0)+a;} });
  return {E,C,I,ec,cc,ic,pc}; }
function monthEntries(y,m){ const k=y+"-"+String(m+1).padStart(2,"0"); return entries.filter(e=>e.date.slice(0,7)===k); }
function effBudget(){ if(S.budget>0) return +S.budget; if(S.income>0) return S.income*(1-(S.goal||20)/100); return 0; }
function monthStats(now=new Date()){
  const y=now.getFullYear(),m=now.getMonth(),days=dim(y,m),day=now.getDate();
  const list=monthEntries(y,m),s=sumOf(list); const prev=monthEntries(m?y:y-1,m?m-1:11); const prevMTD=sumOf(prev.filter(e=>+e.date.slice(8)<=day));
  const budget=effBudget(),proj=day>0?s.E/day*days:s.E;
  const spendDays=new Set(list.filter(e=>e.type==="expense").map(e=>e.date)); const noSpend=Math.max(0,day-[...spendDays].filter(d=>+d.slice(8)<=day).length);
  let needs=0,wants=0; Object.entries(s.ec).forEach(([c,v])=>NEEDS.has(c)?needs+=v:wants+=v);
  const incomeBase=s.C>0?s.C:(S.income||0),savings=incomeBase-s.E,sr=incomeBase>0?savings/incomeBase:null;
  const first=entries.filter(e=>!e.opening).reduce((a,e)=>!a||e.date<a?e.date:a,""); const avg3={}; let avgTot=0,avgInc=0,nM=0;
  for(let k=1;k<=3;k++){ const d=new Date(y,m-k,1),mk=ymd(d).slice(0,7); if(first&&(mk<first.slice(0,7)||(mk===first.slice(0,7)&&+first.slice(8)>5))) continue; const ms=sumOf(monthEntries(d.getFullYear(),d.getMonth())); if(ms.E>0){ nM++; avgTot+=ms.E; avgInc+=ms.C; Object.entries(ms.ec).forEach(([c,v])=>avg3[c]=(avg3[c]||0)+v); } }
  if(nM){ Object.keys(avg3).forEach(c=>avg3[c]/=nM); avgTot/=nM; avgInc/=nM; }
  const fullThis=first&&first<=ymd(new Date(y,m,5)); const monthlySpend=avgTot||(+S.spendEst||0)||(fullThis&&day>=20?proj:0)||budget||0;
  const today=ymd(now),todayE=sumOf(entries.filter(e=>e.date===today)).E;
  const safeToday=budget>0?Math.max(0,(budget-(s.E-todayE))/(days-day+1))-todayE:null;
  const small=list.filter(e=>e.type==="expense"&&e.amount<=250&&["Food","Others","Shopping"].includes(e.category));
  const biggest=list.filter(e=>e.type==="expense").sort((a,b)=>b.amount-a.amount)[0];
  const pos=position(); const efMult=S.inc==="sal"?6:9; const efTarget=+S.ef||monthlySpend*efMult; const cushion=monthlySpend?pos.liquid/monthlySpend:null;
  return {y,m,days,day,list,s,prevMTD,budget,proj,noSpend,needs,wants,incomeBase,savings,sr,avg3,avgTot,avgInc,nM,monthlySpend,todayE,safeToday,small,biggest,pos,efTarget,efMult,cushion}; }
function healthScore(st){ const P=[];
  P.push(["Savings rate",st.sr===null?10:Math.max(0,Math.min(30,st.sr/.3*30)),30,st.sr===null?"add income":Math.round(st.sr*100)+"%"]);
  P.push(["Budget control",!st.budget?10:st.proj<=st.budget?25:Math.max(0,25*(1-(st.proj-st.budget)/st.budget*2)),25,st.budget?(st.proj<=st.budget?"on track":"over pace"):"set plan"]);
  const ws=st.s.E>0?st.wants/st.s.E:0; P.push(["Wants share",st.s.E===0?15:ws<=.3?15:Math.max(0,15*(1-(ws-.3)/.3)),15,Math.round(ws*100)+"%"]);
  P.push(["Emergency cushion",st.cushion==null?8:Math.min(20,st.cushion/6*20),20,st.cushion==null?"—":st.cushion.toFixed(1)+" mo"]);
  const debt=st.pos.cardDue+st.pos.pay+(+S.debt||0),inc=st.incomeBase||st.monthlySpend||1; P.push(["Debt load",debt<=0?10:Math.max(0,10*(1-debt/inc)),10,debt?inr(debt):"none"]);
  return {score:Math.round(P.reduce((a,b)=>a+b[1],0)),parts:P}; }
function insights(st){
  const out=[],{s,budget,proj,days,day,pos}=st;
  if(!entries.length) out.push({l:"tip",en:"Tap 🎤 and say your first expense — <b>“tea 20 phonepe”</b>. Then set real balances in Accounts.",te:"🎤 నొక్కి మొదటి ఖర్చు చెప్పండి."});
  if(!budget) out.push({l:"tip",en:"Open ⚙️ Plan and set <b>income + savings target</b>. Without a limit, spending fills the money.",te:"⚙️ లో income, savings target పెట్టండి."});
  if(pos.liquid<0) out.push({l:"bad",en:`Book shows <b>${inr(pos.liquid)}</b> in cash+bank. Balances not set or entries missing — <b>Tally now</b>.`,te:"Balance నెగటివ్ — Tally చేయండి."});
  if(budget){ const left=budget-s.E;
    if(proj>budget*1.02) out.push({l:"bad",en:`At this pace month-end spend = <b>${inr(proj)}</b> — <b>${inr(proj-budget)} over</b>. Spend under <b>${inr(Math.max(0,left)/Math.max(1,days-day))}/day</b> from now.`,te:`రోజుకు ${inr(Math.max(0,left)/Math.max(1,days-day))} లోపే ఖర్చు చేయండి.`});
    else if(s.E>0) out.push({l:"good",en:`On track: projected <b>${inr(proj)}</b> vs ${inr(budget)}. Move the expected surplus <b>${inr(budget-proj)}</b> to your SIP now.`,te:"బడ్జెట్ లోపల — మిగులు వెంటనే SIP కి."}); }
  Object.entries(S.cat).forEach(([c,lim])=>{ lim=+lim; if(!lim) return; const v=s.ec[c]||0;
    if(v>lim) out.push({l:"bad",en:`<b>${c}</b> over limit: ${inr(v)} / ${inr(lim)}. Freeze this category for the month.`,te:`${c} లిమిట్ దాటింది.`});
    else if(v>lim*.8&&day<days*.8) out.push({l:"warn",en:`<b>${c}</b> at ${Math.round(v/lim*100)}% of limit, ${days-day} days left.`,te:`${c} లిమిట్ దగ్గర.`}); });
  if(pos.cardDue>0){ const u=pos.cardLimit?pos.cardDue/pos.cardLimit:null;
    if(pos.cardDue>Math.max(0,pos.liquid)) out.push({l:"bad",en:`Card due <b>${inr(pos.cardDue)}</b> is more than cash+bank. Stop card use; never pay only minimum due (≈36–45% yearly interest).`,te:"కార్డ్ బాకీ ఎక్కువ — కార్డ్ ఆపండి."});
    else if(u&&u>.3) out.push({l:"warn",en:`Card usage <b>${Math.round(u*100)}%</b> of limit — keep under 30% for your CIBIL score.`,te:"కార్డ్ వాడకం 30% లోపు."}); }
  if(st.cushion!=null&&st.monthlySpend>0){
    if(st.cushion<1) out.push({l:"bad",en:`Emergency cushion only <b>${st.cushion.toFixed(1)} months</b>. Target ${inr(st.efTarget)}. No stocks/IPOs until you have 3 months.`,te:"అత్యవసర నిధి 1 నెల కంటే తక్కువ."});
    else if(st.cushion<st.efMult) out.push({l:"tip",en:`Emergency fund ${inr(pos.liquid)} of ${inr(st.efTarget)} (${st.cushion.toFixed(1)}/${st.efMult} mo). See <b>Grow</b> for the monthly top-up.`,te:"అత్యవసర నిధి నింపుతూ ఉండండి."}); }
  if(st.prevMTD.E>0&&s.E>0){ const ch=(s.E-st.prevMTD.E)/st.prevMTD.E;
    if(ch>.15) out.push({l:"warn",en:`Spending <b>${Math.round(ch*100)}% higher</b> than same days last month (${inr(st.prevMTD.E)} → ${inr(s.E)}).`,te:`గత నెల కంటే ${Math.round(ch*100)}% ఎక్కువ.`});
    else if(ch<-.1) out.push({l:"good",en:`Spending <b>${Math.round(-ch*100)}% lower</b> than same days last month.`,te:"గత నెల కంటే తక్కువ — బాగుంది."});
    const j=Object.entries(s.ec).map(([c,v])=>[c,v,st.prevMTD.ec[c]||0]).filter(([c,v,p])=>p>0&&v-p>500&&v>p*1.4).sort((a,b)=>(b[1]-b[2])-(a[1]-a[2]))[0];
    if(j) out.push({l:"warn",en:`Biggest jump: <b>${j[0]}</b> ${inr(j[2])} → ${inr(j[1])}.`,te:`${j[0]} బాగా పెరిగింది.`}); }
  if(st.sr!==null&&s.E>0){ if(st.sr<0) out.push({l:"bad",en:`Spending <b>more than income</b> (gap ${inr(-st.savings)}). Freeze wants; don't bridge with card/loans.`,te:"సంపాదన కంటే ఖర్చు ఎక్కువ."});
    else if(st.sr<(S.goal||20)/100) out.push({l:"warn",en:`Savings rate <b>${Math.round(st.sr*100)}%</b> vs target ${S.goal||20}%. Auto-debit SIP within 2 days of income.`,te:`Savings ${Math.round(st.sr*100)}% మాత్రమే.`}); }
  if(s.C>0&&s.I===0&&day>10) out.push({l:"tip",en:"No investment this month. Open <b>Grow</b> for your exact SIP split.",te:"ఈ నెల పెట్టుబడి లేదు — Grow చూడండి."});
  if(s.E>2000){ const ws=st.wants/s.E; if(ws>.35) out.push({l:"warn",en:`Wants are <b>${Math.round(ws*100)}%</b> of spend (ideal ≤30%). Cutting frees ≈ <b>${inr((ws-.3)*s.E/day*days)}</b>/month.`,te:`అనవసర ఖర్చులు ${Math.round(ws*100)}%.`}); }
  if(st.small.length>=6){ const t=st.small.reduce((a,b)=>a+b.amount,0); out.push({l:"tip",en:`Small-spend leak: <b>${st.small.length}</b> small buys = ${inr(t)} → ≈ <b>${inr(t/day*365)}/year</b>.`,te:`చిన్న ఖర్చులు ఏడాదికి ${inr(t/day*365)}.`}); }
  const cashShare=s.E>0?(s.pc.cash||0)/s.E:0; if(cashShare>.4&&s.E>3000) out.push({l:"tip",en:`${Math.round(cashShare*100)}% of spending is <b>cash</b> — hardest to track. Speak cash spends immediately, or shift to UPI.`,te:"క్యాష్ ఖర్చులు వెంటనే చెప్పండి."});
  const old=dues().filter(d=>d.recv>0&&(Date.now()-new Date(d.last))/864e5>60); if(old.length) out.push({l:"warn",en:`<b>${old.map(d=>esc(d.name)).join(", ")}</b> owe ${inr(old.reduce((a,b)=>a+b.recv,0))} for 2+ months. Follow up.`,te:"పాత బాకీలు వసూలు చేయండి."});
  const rk={bad:0,warn:1,good:2,tip:3}; return out.sort((a,b)=>rk[a.l]-rk[b.l]).slice(0,6); }

/* ===================== PORTFOLIO & PLANNER ===================== */
const M=()=>{ const m=Object.assign({},MKT0); const f=AG.market&&AG.market.market;
  if(f){ const gc=S.goldCal||1,sc=S.silverCal||1; if(f.gold){ m.gold=f.gold.last*gc; if(f.gold.high52){ m.peakGold=f.gold.high52*gc; m.peakGoldDate="1-year high"; } }
    if(f.silver) m.silver=f.silver.last*sc; if(f.nifty) m.nifty=f.nifty.last; if(f.sensex) m.sensex=f.sensex.last; if(f.brent) m.brent=+(+f.brent.last).toFixed(1); if(f.usdinr) m.usdinr=+(+f.usdinr.last).toFixed(2);
    m.asOf=AG.market.updatedIST||m.asOf; m.live=!AG.market.seed; m.f=f; }
  if(S.mkt&&S.mkt.ts&&(!AG.market||S.mkt.ts>new Date(AG.market.updatedAt).getTime())) Object.assign(m,S.mkt);
  return m; };
function portfolio(){ const m=M(); const by={}; entries.filter(e=>e.type==="invest").forEach(e=>{ const c=e.category; by[c]=by[c]||{inv:0,grams:0}; by[c].inv+=e.amount; if(e.grams) by[c].grams+=e.grams; });
  let inv=0,value=0; const rows=Object.entries(by).map(([c,o])=>{ let v=o.inv,src="at cost";
    if(c==="Gold"&&o.grams){ v=o.grams*m.gold/10; src=`${o.grams}g × ${inr(m.gold/10)}/g`; } else if(c==="Silver"&&o.grams){ v=o.grams*m.silver/1000; src=`${o.grams}g × ${inr(m.silver/1000)}/g`; }
    else if(S.curVal[c]){ v=+S.curVal[c]; src="your update"; }
    inv+=o.inv; value+=v; return {c,inv:o.inv,value:v,src,grams:o.grams}; }).sort((a,b)=>b.value-a.value);
  return {rows,inv,value}; }
// asset class returns: [bear, base, bull] nominal % p.a.
const RET={eq:[8,11,13],mid:[7,12.5,15],debt:[6,6.8,7.5],ppf:[7,7.1,7.1],bond:[6.3,7,7.6],gold:[3,8,11],silver:[1,8,13],ipo:[-2,10,16],liq:[5.5,6.2,6.8]};
const ALLOC={
 safe:[["Nifty 50 index fund","eq",20,"Core India growth at lowest cost"],["Flexi-cap fund","eq",12,"Fund manager shifts large/mid/small"],["Mid-cap fund","mid",3,"Small dose of higher growth"],
  ["Short-duration debt fund / FD ladder","debt",25,"Rates are rising — keep debt short, re-lock higher later"],["PPF","ppf",15,"Tax-free, govt-backed, 15-yr"],["RBI Floating Rate Bond / G-sec","bond",10,"Rate resets up if RBI keeps hiking"],
  ["Gold ETF / gold fund","gold",12,"Hedge for war, oil and rupee shocks"],["Silver ETF","silver",3,"Industrial + hedge; very volatile"],["IPO / direct stocks","ipo",0,"Not for conservative profile"]],
 bal:[["Nifty 50 index fund","eq",30,"Core India growth at lowest cost"],["Flexi-cap fund","eq",15,"Manager-driven diversification"],["Mid-cap fund","mid",10,"Higher growth, higher swings"],
  ["Short-duration debt fund / FD ladder","debt",15,"Rates rising — stay short, re-lock later"],["PPF","ppf",10,"Tax-free, 15-yr, govt-backed"],["RBI Floating Rate Bond / G-sec","bond",5,"Coupon resets with rates"],
  ["Gold ETF / gold fund","gold",10,"Hedge; ~15% below May peak — buy monthly, not lumpsum"],["Silver ETF","silver",3,"Satellite metal; expect ±30% years"],["IPO / direct stocks","ipo",2,"Learning money only; hard cap 5%"]],
 agg:[["Nifty 50 index fund","eq",32,"Core India growth at lowest cost"],["Flexi-cap fund","eq",20,"Manager-driven diversification"],["Mid / small-cap fund","mid",15,"Long horizon can absorb 30–40% drops"],
  ["Short-duration debt fund / FD ladder","debt",8,"Shock absorber + rebalancing cash"],["PPF","ppf",7,"Tax-free safe base"],["RBI Floating Rate Bond / G-sec","bond",2,"Rate hedge"],
  ["Gold ETF / gold fund","gold",9,"Crisis hedge"],["Silver ETF","silver",4,"High-beta metal"],["IPO / direct stocks","ipo",3,"Cap 5%; only researched issues"]]};
const ACOL={eq:"#12715b",mid:"#2b8a3e",debt:"#3d5a80",ppf:"#5c940d",bond:"#6b6f68",gold:"#d4a440",silver:"#9aa0a6",ipo:"#e4572e"};
function fvSeries(monthly,years,r,step,lump){ const out=[lump]; let v=lump,m=monthly; for(let y=1;y<=years;y++){ for(let k=0;k<12;k++) v=v*(1+r/1200)+m; out.push(v); m*=1+step; } return out; }
function plan(){
  const st=monthStats(), inc=S.income||st.avgInc||st.incomeBase||0, spend=st.monthlySpend||0, emi=+S.emi||0;
  const surplus=Math.max(0,inc-spend-emi); const target=inc*(S.goal||20)/100;
  const investable=r500(Math.min(surplus*.9,Math.max(target,surplus*.8)));
  const efGap=Math.max(0,st.efTarget-efHave()); const debt=(+S.debt||0)+Math.max(0,st.pos.cardDue-Math.max(0,st.pos.liquid));
  let ef=0,dp=0; if(efGap>0) ef=r500(Math.min(investable*.5,efGap/6)); if(debt>0) dp=r500(Math.min((investable-ef)*.6,debt));
  const lt=Math.max(0,investable-ef-dp);
  const rows=ALLOC[S.risk||"bal"].map(([n,k,p,why])=>({n,k,p,why,amt:r500(lt*p/100)}));
  // fix rounding drift into the index fund
  const diff=lt-rows.reduce((a,b)=>a+b.amt,0); if(rows[0]) rows[0].amt=Math.max(0,rows[0].amt+diff);
  const blend=i=>{ const tot=rows.reduce((a,b)=>a+b.p,0)||1; return rows.reduce((a,b)=>a+RET[b.k][i]*b.p,0)/tot; };
  const rates=[blend(0),blend(1),blend(2)];
  const lump=portfolio().value; const yrsRet=Math.max(1,(S.ret||55)-(S.age||33));
  const need=spend*12*Math.pow(1.06,yrsRet)*28;
  return {st,inc,spend,emi,surplus,target,investable,ef,efGap,dp,debt,lt,rows,rates,lump,yrsRet,need}; }

/* ===================== CAN I BUY ===================== */
let qNeed="auto", qPay=null;
function checkSpend(){
  const item=$("#qItem").value.trim(),amt=+$("#qAmt").value; if(!amt){ toast("Enter amount"); $("#qAmt").focus(); return; }
  const cat=pickCat(item,KW,"Others"); let need=qNeed==="auto"?(NEEDS.has(cat)?"need":"want"):qNeed; const want=need==="want";
  const pay=qPay||S.defPay, aid=acctForPay(pay), acc=acctOf(aid); const st=monthStats(),{s,budget,pos}=st;
  const red=[],amber=[],green=[]; const isCard=acc&&acc.type==="card",accBal=balance(aid),liquidAfter=pos.liquid-(isCard?0:amt);
  if(!isCard&&accBal<amt) red.push(`${esc(acc.name)} has only ${inr(accBal)} — not enough there.`);
  if(isCard){ if(acc.limit&&pos.cardDue+amt>acc.limit) red.push(`Card limit ${inr(acc.limit)} would be crossed.`);
    if(pos.cardDue+amt>Math.max(0,pos.liquid)) red.push(`Card due becomes ${inr(pos.cardDue+amt)} — more than cash+bank ${inr(pos.liquid)}.`); else if(want) amber.push(`Card hides the pain — ${inr(pos.cardDue+amt)} must be paid in full on bill date.`); }
  const floor=st.monthlySpend||0;
  if(floor&&liquidAfter<floor) (want?red:amber).push(`Cash+bank after = ${inr(liquidAfter)}, under 1 month of expenses.`);
  else if(floor&&liquidAfter<floor*3&&want&&amt>2000) amber.push(`Cushion drops to ${(liquidAfter/floor).toFixed(1)} months (target ${st.efMult}).`);
  if(budget){ const rem=budget-s.E; if(amt>rem) (want?red:amber).push(`Only ${inr(Math.max(0,rem))} left in this month's limit.`);
    else if(want&&st.safeToday!=null&&amt>Math.max(st.safeToday,0)*3) amber.push(`Eats ${Math.round(amt/Math.max(1,rem/(st.days-st.day+1)))} days of your daily allowance.`); else green.push(`Fits this month's limit (${inr(rem)} → ${inr(rem-amt)}).`); }
  const lim=+S.cat[cat]||0,used=s.ec[cat]||0; if(lim){ if(used+amt>lim) amber.push(`${cat} limit ${inr(lim)} crossed (${inr(used+amt)}).`); else green.push(`${cat}: ${inr(used+amt)} of ${inr(lim)}.`); }
  const inc=S.income||st.incomeBase||0;
  if(inc&&want){ if(amt>.3*inc) red.push(`${Math.round(amt/inc*100)}% of monthly income. Make it a goal: save ${inr(amt/3)}/month × 3.`); else if(amt>.1*inc) amber.push(`Big-ticket (${Math.round(amt/inc*100)}% of income) — wait 72 hours.`); else if(amt>2000) amber.push("Wait 24 hours. Still want it tomorrow? Then buy."); }
  if(st.sr!==null&&st.incomeBase>0&&want){ const a=(st.incomeBase-s.E-amt)/st.incomeBase; if(a<(S.goal||20)/100) amber.push(`Savings rate drops to ${Math.round(a*100)}% (target ${S.goal||20}%).`); }
  if(pos.pay>0&&want&&amt>1000) amber.push(`You owe ${inr(pos.pay)} to others — clear that first.`);
  if(want){ const p=plan(); if(p.investable>0&&amt>p.investable*.5) amber.push(`This equals ${Math.round(amt/p.investable*100)}% of your monthly investing (${inr(p.investable)}). Invested for 15 yrs at ~11% it would be ≈ ${inr(amt*Math.pow(1.11,15))}.`); }
  if(!want) green.push("Need — essentials come first.");
  let v; if(red.length) v=["STOP","ఆపండి — ఇప్పుడు వద్దు","var(--exp-soft)","#b23c18","⛔"]; else if(amber.length>=2) v=["WAIT","ఆగండి — తర్వాత కొనండి","var(--warn-soft)","#8a5a00","⏸️"];
  else if(amber.length===1) v=["OK, CAREFULLY","కొనొచ్చు — జాగ్రత్తగా","var(--gold-soft)","#8a6114","🟡"]; else v=["GO","కొనొచ్చు","var(--em-soft)","var(--em)","✅"];
  const tips=[]; if(want&&v[0]!=="GO"){ tips.push("Look for a 20–30% cheaper option or wait for a sale."); tips.push(`Or save ${inr(amt/30)}/day for 30 days and buy it debt-free.`); }
  $("#verdict").innerHTML=`<div class="verdict" style="background:${v[2]}"><div class="h" style="color:${v[3]}">${v[4]} ${v[0]}</div><div class="te">${v[1]} · ${esc(item||cat)} ${inr(amt)} · ${want?"Want":"Need"} · ${PAY[pay][0]}</div>
    <ul>${red.map(x=>`<li><b>✖</b> ${x}</li>`).join("")}${amber.map(x=>`<li>⚠ ${x}</li>`).join("")}${green.map(x=>`<li>✓ ${x}</li>`).join("")}${tips.map(x=>`<li>💡 ${x}</li>`).join("")}</ul>
    <div class="after"><div>Month spend after<b>${inr(s.E+amt)}</b></div><div>Limit left after<b>${budget?inr(budget-s.E-amt):"—"}</b></div><div>Cash + bank after<b>${inr(liquidAfter)}</b></div><div>Cushion after<b>${floor?(liquidAfter/floor).toFixed(1)+" mo":"—"}</b></div></div>
    <div class="two" style="margin-top:4px">${sample&&navigator.onLine?`<button class="btn" id="qAsk">Ask advisor</button>`:""}<button class="btn pri" id="qBuy">Bought it → record</button></div></div>`;
  $("#qBuy").onclick=()=>openAdd({type:"expense",amount:amt,category:cat,note:item||cat,pay});
  const qa=$("#qAsk"); if(qa) qa.onclick=()=>{ $("#chatIn").value=`I want to spend ${inr(amt)} on "${item||cat}" (${want?"want":"need"}, paying by ${PAY[pay][0]}). Lekka's check: ${v[0]} — ${[...red,...amber].map(x=>x.replace(/<[^>]+>/g,"")).join(" ")}. Should I? Clear yes / no / wait with reasons.`; sendChat(); };
}
$("#qGo").onclick=checkSpend;
$("#qNeed").addEventListener("click",ev=>{ const b=ev.target.closest("button"); if(!b) return; qNeed=b.dataset.n; $$("#qNeed .chip").forEach(x=>x.classList.toggle("on",x===b)); });
$("#qPay").addEventListener("click",ev=>{ const b=ev.target.closest("button"); if(!b) return; qPay=b.dataset.p; $$("#qPay .chip").forEach(x=>x.classList.toggle("on",x===b)); });

/* ===================== CHAT ===================== */
function context(){ const st=monthStats(),p=plan(),hs=healthScore(st),m=M();
  return {today:ymd(new Date()),aboutMe:S.about||"(not filled)",profile:{age:S.age,retireAt:S.ret,incomeType:S.inc,healthInsurance:S.hi,termInsurance:S.ti,monthlyEMI:S.emi,highInterestDebt:S.debt,riskProfile:S.risk},
    plan:{monthlyIncome:S.income,savingsTargetPct:S.goal,spendingLimit:Math.round(st.budget),emergencyFundTarget:Math.round(st.efTarget),categoryLimits:S.cat},
    balances:st.pos.list.map(a=>({name:a.name,type:a.type,balance:Math.round(a.bal)})),liquid:Math.round(st.pos.liquid),cardDue:Math.round(st.pos.cardDue),
    owedToMe:dues().filter(d=>d.recv>0).map(d=>({person:d.name,amount:Math.round(d.recv),since:d.last})),iOwe:dues().filter(d=>d.pay>0).map(d=>({person:d.name,amount:Math.round(d.pay)})),
    thisMonth:{day:st.day,of:st.days,spent:Math.round(st.s.E),income:Math.round(st.s.C),invested:Math.round(st.s.I),byCategory:st.s.ec,byPayMode:st.s.pc,projectedSpend:Math.round(st.proj),needs:Math.round(st.needs),wants:Math.round(st.wants)},
    sameDaysLastMonth:{spent:Math.round(st.prevMTD.E),byCategory:st.prevMTD.ec},avgMonthlySpend:Math.round(st.monthlySpend),cushionMonths:st.cushion&&+st.cushion.toFixed(1),healthScore:hs.score,
    portfolio:portfolio().rows.map(r=>({asset:r.c,invested:Math.round(r.inv),value:Math.round(r.value)})),
    investmentPlan:{investablePerMonth:p.investable,emergencyTopUp:p.ef,debtPaydown:p.dp,longTerm:p.lt,split:p.rows.filter(r=>r.amt).map(r=>({item:r.n,pct:r.p,amount:r.amt})),assumedReturns:p.rates.map(x=>+x.toFixed(1))},
    marketSnapshot:m,recent:entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,25).map(e=>[e.date,e.type,e.category||e.person||"",e.pay||"",e.note,e.amount])}; }
const SYS=`You are Lekka's built-in advisor: the user's personal CA, financial planner and mentor in one. Indian context, Hyderabad, user is a self-employed civil/construction professional. Personality: ruthless, blunt, no sugarcoating, practical, step-by-step. Use their real numbers (JSON below). Always: verdict first, then 2-4 specific actions with ₹ amounts and dates. Warn loudly about risks (debt, no emergency fund, overspending, no insurance, chasing IPO/WhatsApp tips). Teach simply when they lack knowledge (they are new to markets). Prefer tables/bullets; under 200 words unless asked for detail. Reply in the user's language: Telugu script if they write Telugu, simple English or Telugu-English mix otherwise. Market data in the JSON is a dated snapshot — say so; you cannot see live prices. Recommend categories (index fund, liquid fund, gold ETF, PPF, term insurance), never specific stock picks or fund scheme names. Tax: general rules for Indian individuals/self-employed; tell them to confirm with their CA. Never claim to be licensed.`;
function md(t){ return esc(t).replace(/^#{1,4} (.*)$/gm,"<h4>$1</h4>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>")
  .replace(/^\|(.+)\|$/gm,(m,r)=>/^[\s|:-]+$/.test(r)?"":"<div style='display:flex;gap:8px;border-top:1px solid #ebe8e1;padding:4px 0'>"+r.split("|").map(c=>`<span style="flex:1">${c.trim()}</span>`).join("")+"</div>")
  .replace(/^(?:[-*•]|\d+\.) (.*)$/gm,"<li>$1</li>").replace(/(<li>.*<\/li>\n?)+/g,m=>"<ul>"+m+"</ul>").replace(/\n(?!<)/g,"<br>"); }
function renderChat(){ const on=!!(sample&&navigator.onLine); if(!HAS_CLAUDE) $("#chatOff").innerHTML="AI chat runs only inside Claude. Everything else — warnings, “Can I buy?”, the investment plan, agents and reports — works here without Claude."; $("#chatOff").classList.toggle("hide",on); $("#qchips").classList.toggle("hide",!on||chatLog.length>0); $("#chatIn").disabled=!on;
  $("#chat").innerHTML=chatLog.map(m=>`<div class="msg ${m.role==="user"?"u":"a"}">${m.role==="user"?esc(m.show||m.content):md(m.content)}</div>`).join("")+(!chatLog.length&&on?`<div class="msg a">Namaskaram Lokesh 🙏 I can see your balances, spending, portfolio and plan. Ask me anything — I'll be straight with you.</div>`:"");
  const c=$("#chat"); c.scrollTop=c.scrollHeight; }
let chatBusy=false;
async function sendChat(){ const q=$("#chatIn").value.trim(); if(!q||chatBusy||!sample) return; $("#chatIn").value=""; chatBusy=true;
  chatLog.push({role:"user",content:q,show:q.length>160?q.slice(0,160)+"…":q}); chatLog.push({role:"assistant",content:"_Thinking…_"}); renderChat();
  const hist=chatLog.slice(0,-1).slice(-10).map((m,i,a)=>({role:m.role,content:(i===a.length-1?`${SYS}\n\nMY DATA:\n${JSON.stringify(context())}\n\nMY QUESTION: `:"")+m.content}));
  while(hist.length&&hist[0].role!=="user") hist.shift();
  try{ const r=await sample(hist,{modelTier:"default",cache:false,onText:({text})=>{ chatLog[chatLog.length-1].content=text; renderChat(); }}); chatLog[chatLog.length-1].content=r.text||chatLog[chatLog.length-1].content; }
  catch(e){ chatLog[chatLog.length-1].content=e&&e.code==="not_granted"?"Advisor access not allowed here.":e&&e.code==="rate_limited"?"Too many questions — try in a minute.":"Couldn't reach the advisor (internet?)."; if(e&&e.code==="not_granted") sample=null; }
  chatBusy=false; lsSave(); renderChat(); }
$("#chatGo").onclick=sendChat; $("#chatIn").addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); sendChat(); } });
$("#qchips").addEventListener("click",ev=>{ if(ev.target.tagName==="BUTTON"){ $("#chatIn").value=ev.target.textContent; sendChat(); } });
$("#chatClear").onclick=()=>{ chatLog=[]; lsSave(); renderChat(); };

/* ===================== RENDER ===================== */
function renderAll(){ renderHome(); renderMoney(); renderStats(); renderGrow(); renderCoach(); renderPlan(); renderAgents(); renderSafety(); renderToolkit(); renderTool(); renderAutopilot(); renderWeather(); renderIPORadar(); const sc=$("#startCard"); if(sc) sc.classList.toggle("hide",!!S.wizDone); if(tab==="wiz"&&W&&!$("#wizNext")) renderWiz(); }
function ring(sc){ const r=36,c=2*Math.PI*r,col=sc>=70?"#12715b":sc>=45?"#c77d00":"#e4572e";
  return `<svg width="92" height="92" viewBox="0 0 92 92"><circle cx="46" cy="46" r="${r}" fill="none" stroke="#f1eee8" stroke-width="10"/><circle cx="46" cy="46" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c*sc/100} ${c}" transform="rotate(-90 46 46)"/><text x="46" y="49" text-anchor="middle" font-size="24" font-weight="800" fill="${col}" font-family="Manrope,system-ui,sans-serif">${sc}</text><text x="46" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#717a74" font-family="Manrope,system-ui,sans-serif">${sc>=70?"HEALTHY":sc>=45?"WATCH":"RISK"}</text></svg>`; }
const LV={bad:["#fdeee8","⚠️"],warn:["#fff4dc","👀"],good:["#e5f3ee","✅"],tip:["#f6f4ef","💡"]};
function entRow(e,showDate,runBal){
  const t=e.type,plus=["credit","collect","borrow"].includes(t)||(t==="adjust"&&e.amount>0); const [ic,bg]=catIcon(t,e.category);
  const color=t==="expense"?"#c2401b":t==="credit"||t==="collect"?"var(--em)":t==="invest"?"var(--inv)":"var(--ink)";
  const dd=new Date(e.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"}); let sub=catsFor(t)?esc(e.category):TYPES[t];
  if(t==="transfer") sub=`${esc((acctOf(acctId(e))||{}).name)} → ${esc((acctOf(e.to)||{}).name)}`; else if(e.person) sub+=" · "+esc(e.person);
  if(e.grams) sub+=` · ${+e.grams}g`; if(e.biz) sub+=" · 🧾"; const pt=e.pay&&PAY[e.pay]?`<span class="paytag" style="background:${PAY[e.pay][1]}18;color:${PAY[e.pay][1]}">${PAY[e.pay][0]}</span>`:"";
  return `<div class="ent" data-id="${esc(e.id)}"><div class="ic" style="background:${bg}">${ic}</div><div class="mid"><div class="t">${esc(e.note||e.category||TYPES[t])}</div><div class="d">${sub}${showDate?" · "+dd:""}${pt}</div></div>
    <div class="amt num" style="color:${color}">${t==="transfer"?"":plus?"+":"−"}${inr(Math.abs(e.amount))}${runBal!=null?`<span class="rb">bal ${inr(runBal)}</span>`:""}</div></div>`; }
function heroHTML(pos,withActs){ return `<div class="k">TOTAL MONEY WITH YOU</div><div class="big num">${inr(pos.liquid)}</div><div class="sub">Cash + bank${pos.invested?` · investments ${inr(pos.invested)}`:""}</div>
  <div class="row"><div><small>Card due</small><b class="num">${inr(pos.cardDue)}</b></div><div><small>Others owe me</small><b class="num">${inr(pos.recv)}</b></div><div><small>Net worth</small><b class="num">${kfmt(pos.net)}</b></div></div>
  ${withActs?`<div class="acts"><button class="b-gold" data-add="expense">＋ Add</button><button class="b-glass" data-tab="money">Accounts &amp; tally</button></div>`:""}`; }
function renderHome(){
  const st=monthStats(),{s,budget,days,day,pos}=st; const mName=new Date(st.y,st.m,1).toLocaleDateString("en-IN",{month:"long"});
  $("#hero").innerHTML=heroHTML(pos,true);
  const pct=budget?Math.min(100,s.E/budget*100):0,tp=day/days*100; const col=!budget?"var(--ink)":s.E>budget?"var(--exp)":pct>tp+8?"var(--warn)":"var(--em)";
  $("#spendCard").innerHTML=`<div class="ttl"><h3>${mName} spending</h3><span class="s">income ${inr(s.C)} · invested ${inr(s.I)}</span></div>
    <div class="big num">${inr(s.E)} ${budget?`<span class="of">of ${inr(budget)}</span>`:""}</div>
    ${budget?`<div class="track"><i style="width:${pct}%;background:${col}"></i><b style="left:${tp}%"></b></div><div class="split"><span>${Math.round(pct)}% used · ${Math.round(tp)}% of month gone</span><span><strong>${inr(budget-s.E)}</strong> left</span></div>
      <div class="safe"><div><div class="k">Safe to spend today</div><div class="hint" style="font-size:11.5px">${days-day} days left · month-end projection ${inr(st.proj)}</div></div><div class="v num" style="color:${st.safeToday>0?"var(--em)":"var(--exp)"}">${inr(Math.max(0,st.safeToday))}</div></div>`
    :`<div class="split" style="margin-top:10px"><span>No monthly limit yet</span><a class="lnk" data-scr="plan">Set plan →</a></div>`}`;
  const hs=healthScore(st); $("#scoreMonth").textContent=mName;
  $("#score").innerHTML=ring(hs.score)+`<div class="parts">${hs.parts.map(([n,p,mx,t])=>`<div class="p"><div class="l"><span>${n}</span><b>${t}</b></div><div class="mbar"><i style="width:${p/mx*100}%;background:${p/mx>.66?"#12715b":p/mx>.33?"#d4a440":"#e4572e"}"></i></div></div>`).join("")}</div>`;
  $("#insights").innerHTML=insights(st).map(i=>`<div class="ins"><div class="d" style="background:${LV[i.l][0]}">${LV[i.l][1]}</div><div><div class="tx">${i.en}</div><div class="te">${i.te}</div></div></div>`).join("")||`<div class="empty">All good.</div>`;
  const t=ymd(new Date()),tl=entries.filter(e=>e.date===t).sort((a,b)=>(b.ts||0)-(a.ts||0));
  $("#todayList").innerHTML=tl.length?tl.map(e=>entRow(e,false)).join(""):`<div class="empty">Nothing yet today — tap 🎤</div>`;
  const b=[],lastT=Math.max(0,...Object.values(S.tallies).map(x=>+new Date(x)));
  if(!lastT) b.push(["Set your real balances so Lekka matches your bank.","Tally","money"]); else if((Date.now()-lastT)/864e5>=7) b.push([`Last tally ${Math.floor((Date.now()-lastT)/864e5)} days ago.`,"Tally","money"]);
  const pmk=monthKey(new Date(st.y,st.m-1,1)); if(day<=5&&!(S.checklist[pmk]&&Object.values(S.checklist[pmk]).filter(Boolean).length>=CHECK.length)) b.push(["Close last month — 6-step checklist.","Open","coach"]);
  if(!HAS_CLAUDE&&!(FB&&FB.user)&&entries.length>5&&Date.now()-(+localStorage.getItem("lekka_lastbk")||0)>7*864e5) b.push(["No cloud sync yet — share a backup to Google Drive this week.","Backup","plan"]);
  if(new Date().getHours()>=20&&!tl.length) b.push(["No entries today. Any UPI or cash spends?","Add","+"]);
  $("#banners").innerHTML=b.map(([m,l,g])=>`<div class="banner"><span>${m}</span><button class="mini" ${g==="+"?'data-add="expense"':`data-tab="${g}"`}>${l}</button></div>`).join(""); }

function renderMoney(){
  const pos=position(); $("#hero2").innerHTML=heroHTML(pos,false);
  $("#accts").innerHTML=pos.list.map(a=>{ const card=a.type==="card",t=S.tallies[a.id];
    return `<div class="acct"><div class="ic" style="background:var(--soft)">${ACCT_TYPES[a.type]}</div><div class="mid"><div class="t">${esc(a.name)}${a.id===S.defAcct?' <span class="tag" style="background:var(--em-soft);color:var(--em)">default</span>':""}</div>
      <div class="d">${t?"tallied "+new Date(t).toLocaleDateString("en-IN",{day:"numeric",month:"short"}):"not tallied yet"}${card&&a.limit?" · limit "+inr(a.limit):""}</div></div>
      <div><div class="v num" style="color:${a.bal<0?"var(--exp)":"var(--ink)"}">${card?(a.bal<0?inr(-a.bal)+" due":inr(a.bal)):inr(a.bal)}</div><div style="display:flex;gap:5px;justify-content:flex-end;margin-top:5px"><button class="mini" data-tally="${a.id}">Tally</button><button class="mini" data-editacct="${a.id}">⋯</button></div></div></div>`; }).join("");
  const ds=dues(); $("#dues").innerHTML=ds.length?ds.map(d=>{ const r=d.recv>0,amt=r?d.recv:d.pay;
    return `<div class="acct"><div class="ic" style="background:${r?"var(--em-soft)":"var(--exp-soft)"}">${r?"📥":"📤"}</div><div class="mid"><div class="t">${esc(d.name)}</div><div class="d">${r?"owes you":"you owe"} · since ${new Date(d.last).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div></div>
      <div><div class="v num" style="color:${r?"var(--em)":"var(--exp)"}">${inr(amt)}</div><div style="text-align:right;margin-top:5px"><button class="mini" data-settle="${esc(d.name)}" data-kind="${r?"collect":"repay"}" data-amt="${amt}">Settle</button></div></div></div>`; }).join(""):`<div class="empty">No udhaar. Say “Ravi ki 2000 appu ichanu”.</div>`;
  const sel=$("#stmtAcct"); sel.innerHTML=`<option value="all">All</option>`+S.accounts.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join(""); sel.value=stmtAcct;
  if(stmtAcct==="all"){ const l=entries.slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0)).slice(0,60); $("#stmt").innerHTML=l.length?l.map(e=>entRow(e,true)).join(""):`<div class="empty">No entries</div>`; $("#stmtTitle").textContent="All transactions"; }
  else { const asc=entries.filter(e=>effect(e,stmtAcct)!==0).sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0)); let bal=+(acctOf(stmtAcct).opening)||0;
    const rows=asc.map(e=>{ bal+=effect(e,stmtAcct); return [e,bal]; }).reverse().slice(0,80);
    $("#stmt").innerHTML=rows.length?rows.map(([e,b])=>entRow(e,true,b)).join("")+`<div class="empty">Opening ${inr(+acctOf(stmtAcct).opening||0)}</div>`:`<div class="empty">No transactions</div>`; $("#stmtTitle").textContent="Statement · running balance"; } }
$("#stmtAcct").onchange=ev=>{ stmtAcct=ev.target.value; renderMoney(); };

/* stats */
function inPeriod(e,v=view,c=cursor){ if(v==="day") return e.date===ymd(c); if(v==="month") return e.date.slice(0,7)===ymd(c).slice(0,7); return e.date.slice(0,4)===String(c.getFullYear()); }
function prevCursor(){ const c=new Date(cursor); if(view==="day") c.setDate(c.getDate()-1); else if(view==="month") c.setMonth(c.getMonth()-1,1); else c.setFullYear(c.getFullYear()-1,0,1); return c; }
function plabel(){ if(view==="day"){ const t=ymd(new Date()),y=new Date(); y.setDate(y.getDate()-1); const s=ymd(cursor); return s===t?"Today":s===ymd(y)?"Yesterday":cursor.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}); }
  if(view==="month") return cursor.toLocaleDateString("en-IN",{month:"long",year:"numeric"}); return String(cursor.getFullYear()); }
function catBars(rows,total,map,prevMap,iconFn){
  if(!rows.length) return `<div class="empty">Nothing here yet</div>`;
  return rows.map(([c,v],i)=>{ const p=prevMap?prevMap[c]||0:0; let chg=""; if(prevMap){ if(p>0){ const d=Math.round((v-p)/p*100); chg=`<span class="chg" style="color:${d>0?"#c2401b":"var(--em)"}">${d>0?"▲":"▼"}${Math.abs(d)}%</span>`; } else chg=`<span class="chg mute">new</span>`; }
    const [ic,bg,colr]=iconFn(c,i); return `<div class="cat ${catFilter===c?"sel":""}" data-cat="${esc(c)}"><div class="row"><div class="lft"><span class="e" style="background:${bg}">${ic}</span><span>${esc(map&&map[c]?c:(PAY[c]?PAY[c][0]:c))}</span></div><b class="num">${inr(v)} <span class="mute" style="font-weight:600">${Math.round(v/total*100)}%</span>${chg}</b></div>
    <div class="bar"><i style="width:${Math.max(3,v/rows[0][1]*100)}%;background:${colr||PAL[i%PAL.length]}"></i></div></div>`; }).join(""); }
function barChart(series,labels,ref,colors){ const W=340,H=160,pb=18,pt=10,n=labels.length,max=Math.max(1,ref||0,...series.flat())*1.12,bw=W/n,inner=bw*(series.length>1?.36:.6);
  let s=`<line x1="0" y1="${H-pb}" x2="${W}" y2="${H-pb}" stroke="#ebe8e1"/>`;
  series.forEach((sr,si)=>sr.forEach((v,i)=>{ if(!v) return; const h=(H-pb-pt)*v/max,x=i*bw+(bw-inner*series.length)/2+si*inner; s+=`<rect x="${x.toFixed(1)}" y="${(H-pb-h).toFixed(1)}" width="${inner.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${colors[si]}"/>`; }));
  if(ref){ const y=H-pb-(H-pb-pt)*ref/max; s+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#15201c" stroke-dasharray="4 3" opacity=".5"/><text x="${W-2}" y="${y-4}" text-anchor="end" font-size="9" font-weight="700" fill="#717a74" font-family="Manrope,system-ui,sans-serif">limit ${kfmt(ref)}/day</text>`; }
  const step=Math.ceil(n/8); labels.forEach((l,i)=>{ if(i%step===0) s+=`<text x="${(i*bw+bw/2).toFixed(1)}" y="${H-4}" text-anchor="middle" font-size="9" font-weight="600" fill="#717a74" font-family="Manrope,system-ui,sans-serif">${l}</text>`; }); return s; }
function renderStats(){
  $("#plabel").textContent=plabel(); const list=entries.filter(e=>inPeriod(e)),s=sumOf(list),ps=sumOf(entries.filter(e=>inPeriod(e,view,prevCursor()))); const net=s.C-s.E-s.I;
  $("#rKpis").innerHTML=`<div class="kpi e"><div class="k">Spent</div><div class="v num">${inr(s.E)}</div><div class="s">${ps.E>0?(s.E>=ps.E?"▲":"▼")+Math.abs(Math.round((s.E-ps.E)/ps.E*100))+"% vs prev":"&nbsp;"}</div></div>
    <div class="kpi c"><div class="k">Income</div><div class="v num">${inr(s.C)}</div><div class="s">&nbsp;</div></div><div class="kpi i"><div class="k">Invested</div><div class="v num">${inr(s.I)}</div><div class="s">${s.C?Math.round(s.I/s.C*100)+"% of income":"&nbsp;"}</div></div>`;
  const cc=$("#chartCard");
  if(view==="month"){ const y=cursor.getFullYear(),m=cursor.getMonth(),n=dim(y,m),arr=Array(n).fill(0); list.forEach(e=>{ if(e.type==="expense") arr[+e.date.slice(8)-1]+=e.amount; });
    const cur=monthKey(cursor)===monthKey(new Date()); $("#chartTitle").textContent="Daily spend"; $("#chartSub").textContent="avg "+inr(s.E/(cur?new Date().getDate():n))+"/day";
    $("#chart").innerHTML=barChart([arr],arr.map((_,i)=>i+1),effBudget()?effBudget()/n:0,["#e4572e"]); cc.classList.remove("hide"); }
  else if(view==="year"){ const ex=Array(12).fill(0),cr=Array(12).fill(0); list.forEach(e=>{ const i=+e.date.slice(5,7)-1; if(e.type==="credit") cr[i]+=e.amount; else if(e.type==="expense") ex[i]+=e.amount; });
    $("#chartTitle").textContent="Month by month"; $("#chartSub").innerHTML=`<span style="color:#e4572e">■</span> spent <span style="color:#12715b">■</span> income`; $("#chart").innerHTML=barChart([ex,cr],["J","F","M","A","M","J","J","A","S","O","N","D"],0,["#e4572e","#12715b"]); cc.classList.remove("hide"); }
  else cc.classList.add("hide");
  let needs=0,wants=0; Object.entries(s.ec).forEach(([c,v])=>NEEDS.has(c)?needs+=v:wants+=v);
  if(view!=="day"&&s.E>0){ const tot=Math.max(s.C,s.E+s.I),left=Math.max(0,s.C-s.E-s.I);
    $("#nws").innerHTML=`<div class="nws"><i style="width:${needs/tot*100}%;background:#d4a440"></i><i style="width:${wants/tot*100}%;background:#e4572e"></i><i style="width:${s.I/tot*100}%;background:#6c4ab6"></i><i style="width:${left/tot*100}%;background:#12715b"></i></div>
      <div class="leg"><div><small>Needs</small><b>${Math.round(needs/tot*100)}%</b><small>${kfmt(needs)}</small></div><div><small>Wants</small><b>${Math.round(wants/tot*100)}%</b><small>${kfmt(wants)}</small></div><div><small>Invested</small><b>${Math.round(s.I/tot*100)}%</b><small>${kfmt(s.I)}</small></div><div><small>Unspent</small><b>${s.C?Math.round(left/tot*100)+"%":"—"}</b><small>${s.C?kfmt(left):"no income"}</small></div></div>`; $("#nwsCard").classList.remove("hide"); }
  else $("#nwsCard").classList.add("hide");
  $("#cmpLbl").textContent=view==="day"?"vs yesterday":view==="month"?"vs last month":"vs last year";
  $("#cats").innerHTML=catBars(Object.entries(s.ec).sort((a,b)=>b[1]-a[1]),s.E,EXP_CATS,ps.E>0?ps.ec:null,c=>EXP_CATS[c]||["•","#f1f0ec"]);
  $("#pays").innerHTML=catBars(Object.entries(s.pc).sort((a,b)=>b[1]-a[1]),s.E,null,ps.E>0?ps.pc:null,c=>[PAY[c]?PAY[c][0][0]:"•",(PAY[c]?PAY[c][1]:"#999")+"18",PAY[c]?PAY[c][1]:"#999"]);
  const crr=Object.entries(s.cc).sort((a,b)=>b[1]-a[1]); $("#crCard").classList.toggle("hide",!crr.length); $("#crs").innerHTML=catBars(crr,s.C,CR_CATS,null,c=>CR_CATS[c]||["•","#e5f3ee"]);
  const inv=Object.entries(s.ic).sort((a,b)=>b[1]-a[1]); $("#invCard").classList.toggle("hide",!inv.length); $("#invs").innerHTML=catBars(inv,s.I,INV_CATS,null,c=>INV_CATS[c]||["•","#f1ecfa"]);
  const fy=cursor.getMonth()>=3?cursor.getFullYear():cursor.getFullYear()-1,fyE=entries.filter(e=>e.date>=fy+"-04-01"&&e.date<=(fy+1)+"-03-31"),fs=sumOf(fyE);
  const biz=fyE.filter(e=>e.type==="expense"&&e.biz).reduce((a,b)=>a+b.amount,0),taxInv=(fs.ic["PPF / NPS"]||0)+fyE.filter(e=>e.type==="invest"&&/elss|tax/i.test(e.note||"")).reduce((a,b)=>a+b.amount,0);
  $("#fyLbl").textContent=`FY ${fy}-${String(fy+1).slice(2)}`;
  $("#tax").innerHTML=`<div class="kpis"><div class="kpi c"><div class="k">Receipts</div><div class="v num">${kfmt(fs.C)}</div></div><div class="kpi e"><div class="k">Business exp</div><div class="v num">${kfmt(biz)}</div></div><div class="kpi i"><div class="k">Tax-saving inv</div><div class="v num">${kfmt(taxInv)}</div></div></div>
    <div class="hint" style="margin-top:10px">Insurance premiums: <b>${inr(fs.ec["Insurance"]||0)}</b>. PPF/ELSS/insurance deductions help only under the <b>old tax regime</b> (₹1.5 lakh cap for the main investment deduction). As self-employed, your CA will compare presumptive taxation vs actual business expenses — keep bills for every 🧾 entry and send the CSV (⚙️ Plan) before filing.</div>`;
  const fl=list.filter(e=>!catFilter||e.category===catFilter||e.pay===catFilter).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0));
  $("#listTitle").textContent=catFilter?(PAY[catFilter]?PAY[catFilter][0]:catFilter)+" · "+inr(fl.reduce((a,b)=>a+b.amount,0)):"Entries ("+fl.length+")"; $("#clrFilter").classList.toggle("hide",!catFilter);
  $("#list").innerHTML=fl.length?fl.slice(0,100).map(e=>entRow(e,view!=="day")).join(""):`<div class="empty">No entries</div>`; }

/* grow */
function renderGrow(){
  const m=M(),p=plan();
  $("#mktAsOf").textContent=(m.live?"🟢 live · ":"")+m.asOf; const gp=(m.gold-m.peakGold)/m.peakGold*100; const F=m.f||{};
  const ch=o=>o&&o.chgPct!=null?`<span style="color:${o.chgPct>=0?"var(--em)":"#c2401b"}">${o.chgPct>=0?"▲":"▼"}${Math.abs(o.chgPct).toFixed(2)}% today</span>`:"";
  $("#mkt").innerHTML=`<div class="mk"><small>🥇 Gold 24K · 10g</small><b class="num">${inr(m.gold)}</b>${ch(F.gold)||""}<span style="display:block;color:#8a6114">${gp.toFixed(0)}% vs ${m.peakGoldDate}</span></div>
    <div class="mk"><small>🥈 Silver · 1 kg</small><b class="num">${inr(m.silver)}</b>${ch(F.silver)||'<span class="mute">estimate</span>'}</div>
    <div class="mk"><small>📈 Nifty 50</small><b class="num">${Math.round(m.nifty).toLocaleString("en-IN")}</b>${ch(F.nifty)}<span class="mute" style="display:block">${F.nifty&&F.nifty.offHighPct!=null?F.nifty.offHighPct.toFixed(1)+"% from 1-yr high":"Sensex "+Math.round(m.sensex).toLocaleString("en-IN")}</span></div>
    <div class="mk"><small>🏦 RBI repo</small><b class="num">${m.repo.toFixed(2)}%</b><span style="color:#c2401b">hiked Oct · tightening</span></div>
    <div class="mk"><small>🛢️ Brent crude</small><b class="num">$${m.brent}</b>${ch(F.brent)||'<span class="mute">per barrel</span>'}</div>
    <div class="mk"><small>₹ USD / INR</small><b class="num">₹${m.usdinr}</b>${ch(F.usdinr)||'<span class="mute">rupee per dollar</span>'}</div>`;
  $("#mktHint").innerHTML=HAS_CLAUDE?"Inside Claude this page can't reach live data. Open the installed Lekka app (your own link) for hourly agent updates."
    :m.live?`Updated by your market agent every hour. Gold/silver are India estimates (international price × ₹/$ × duty+GST); tap <b>Match my jeweller rate</b> once to calibrate to your city.`
    :"Showing starter data. Live agent data appears once your GitHub agents run (see README) and you're online.";
  const pf=portfolio();
  $("#port").innerHTML=pf.rows.length?`<div class="kpis" style="margin-bottom:10px"><div class="kpi i"><div class="k">Invested</div><div class="v num">${kfmt(pf.inv)}</div></div><div class="kpi c"><div class="k">Value</div><div class="v num">${kfmt(pf.value)}</div></div>
      <div class="kpi ${pf.value>=pf.inv?"c":"e"}"><div class="k">Gain</div><div class="v num">${pf.inv?((pf.value-pf.inv)/pf.inv*100).toFixed(1)+"%":"—"}</div></div></div>`
    +pf.rows.map(r=>{ const [ic,bg]=INV_CATS[r.c]||["•","#eee"]; const g=r.value-r.inv;
      return `<div class="acct"><div class="ic" style="background:${bg}">${ic}</div><div class="mid"><div class="t">${esc(r.c)}</div><div class="d">invested ${inr(r.inv)} · ${r.src}</div></div><div><div class="v num">${inr(r.value)}</div><div style="text-align:right;font-size:11.5px;font-weight:800;color:${g>=0?"var(--em)":"#c2401b"}">${g>=0?"+":""}${inr(g)}</div>
      ${!(r.grams&&(r.c==="Gold"||r.c==="Silver"))?`<div style="text-align:right;margin-top:4px"><button class="mini" data-curval="${esc(r.c)}">Update value</button></div>`:""}</div></div>`; }).join("")
    :`<div class="empty">No investments yet. Say “SIP 5000” or “Gold 2 grams 27000”.</div>`;
  $$("#risk button").forEach(b=>b.classList.toggle("on",b.dataset.r===(S.risk||"bal")));
  const st=p.st;
  $("#planInputs").innerHTML=`<table class="t"><tr><td>Monthly income</td><td class="r num"><b>${inr(p.inc)}</b></td></tr><tr><td>Monthly spending <span class="mute">(${st.nM?"3-mo avg":"this month's pace"})</span></td><td class="r num">− ${inr(p.spend)}</td></tr>
    <tr><td>EMIs</td><td class="r num">− ${inr(p.emi)}</td></tr><tr><td><b>Surplus</b></td><td class="r num"><b>${inr(p.surplus)}</b></td></tr><tr><td><b>Invest every month</b> <span class="mute">(keeps 10% buffer)</span></td><td class="r num"><b style="color:var(--em)">${inr(p.investable)}</b></td></tr></table>
    ${!p.inc?`<div class="banner" style="margin-top:10px"><span>Add your monthly income in Plan to get exact amounts.</span><button class="mini" data-scr="plan">Plan</button></div>`:""}
    ${p.inc&&p.investable<p.target?`<div class="hint" style="margin-top:8px">⚠ You can invest ${inr(p.investable)} but your ${S.goal||20}% target is ${inr(p.target)}. Close the ${inr(p.target-p.investable)} gap by cutting wants (see Stats) or raising income.</div>`:""}`;
  const steps=[]; const ok=(c)=>c?["✓","var(--em-soft)","var(--em)"]:["!","var(--exp-soft)","#c2401b"];
  steps.push([ok(p.efGap<=0),`Emergency fund ${inr(st.efTarget)}`,p.efGap>0?`Have ${inr(st.pos.liquid)}. Put <b>${inr(p.ef)}/month</b> in a liquid fund or sweep-in FD until full (≈${Math.ceil(p.efGap/Math.max(1,p.ef))} months).`:`Done — ${st.cushion?st.cushion.toFixed(1):"?"} months covered. Keep it untouched.`,`${st.efMult} months of expenses (${S.inc==="sal"?"salaried":"self-employed income is irregular"})`]);
  steps.push([ok(S.hi==="yes"),"Family health insurance",S.hi==="yes"?"Covered. Check sum insured ≥ ₹10 lakh.":"<b>Buy before investing.</b> A ₹10–15 lakh family floater; one hospital bill can wipe years of SIPs.","Premium counts as Insurance"]);
  steps.push([ok(S.ti!=="no"),"Term life cover",S.ti==="yes"?"Covered.":S.ti==="na"?"Not needed now — revisit when someone depends on you.":`Pure term plan ≈ <b>₹${kfmt((p.inc||0)*12*12)}</b> cover (12× yearly income) if family depends on you. Never mix insurance with investment.`,"Plain term, not ULIP/endowment"]);
  steps.push([ok(p.debt<=0),"High-interest debt",p.debt>0?`Clear ${inr(p.debt)} first — <b>${inr(p.dp)}/month</b>. Card/personal-loan interest (14–45%) beats any investment return.`:"None. Keep it that way.","Home-loan EMIs are fine — not this bucket"]);
  steps.push([["4","var(--inv-soft)","var(--inv)"],`Long-term SIPs: ${inr(p.lt)}/month`,`Split below by your <b>${({safe:"Conservative",bal:"Balanced",agg:"Aggressive"})[S.risk||"bal"]}</b> profile. Auto-debit within 2 days of income.`,"Step up SIPs 10% every April"]);
  $("#ladder").innerHTML=`<div class="lbl2">Priority ladder — fund in this order</div>`+steps.map(([[n,bg,c],h,b,s])=>`<div class="step"><div class="n" style="background:${bg};color:${c}">${n}</div><div class="b"><b>${h}</b><br>${b}<div class="s">${s}</div></div></div>`).join("");
  $("#sipTot").textContent=inr(p.lt)+"/month";
  $("#allocBar").innerHTML=p.rows.filter(r=>r.p).map(r=>`<i style="width:${r.p}%;background:${ACOL[r.k]}" title="${r.n}"></i>`).join("");
  $("#allocTbl").innerHTML=`<table class="t"><tr><th>Where</th><th class="r">%</th><th class="r">₹/mo</th></tr>${p.rows.filter(r=>r.p).map(r=>`<tr><td><span style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${ACOL[r.k]};margin-right:6px"></span><b>${r.n}</b><div class="mute" style="font-size:11.5px;font-weight:600;margin-top:2px">${r.why}</div></td><td class="r num">${r.p}</td><td class="r num"><b>${r.amt?inr(r.amt):"—"}</b></td></tr>`).join("")}</table>
    <div class="hint" style="margin-top:8px">Amounts round to ₹500 (usual SIP minimum). Use <b>direct plans</b> through any SEBI-registered broker or the fund house app. For gold/silver prefer exchange-traded ETFs/funds over unregulated “digital gold”. RBI bonds and G-secs: RBI Retail Direct.</div>`;
  const H=horizon,lt=p.lt||0,step=.10; const ser=[0,1,2].map(i=>fvSeries(lt,H,p.rates[i],step,p.lump)); const inv=[p.lump]; { let v=p.lump,mm=lt; for(let y=1;y<=H;y++){ v+=mm*12; inv.push(v); mm*=1+step; } }
  $("#projSub").textContent=`${inr(lt)}/mo · +10%/yr step-up`;
  const W=340,Ht=160,pb=18,pt=12,mx=Math.max(1,...ser[2])*1.05,X=i=>i/H*W,Y=v=>Ht-pb-(Ht-pb-pt)*v/mx; const path=a=>a.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(v).toFixed(1)).join("");
  let sv=`<line x1="0" y1="${Ht-pb}" x2="${W}" y2="${Ht-pb}" stroke="#ebe8e1"/><path d="${path(ser[2])} L${W},${Ht-pb} L0,${Ht-pb}Z" fill="#12715b" opacity=".07"/>`;
  sv+=`<path d="${path(inv)}" fill="none" stroke="#717a74" stroke-width="1.5" stroke-dasharray="3 3"/><path d="${path(ser[0])}" fill="none" stroke="#e4572e" stroke-width="2"/><path d="${path(ser[1])}" fill="none" stroke="#12715b" stroke-width="2.6"/><path d="${path(ser[2])}" fill="none" stroke="#d4a440" stroke-width="2"/>`;
  for(let y=0;y<=H;y+=5) sv+=`<text x="${Math.min(W-8,Math.max(8,X(y)))}" y="${Ht-4}" text-anchor="middle" font-size="9" font-weight="600" fill="#717a74" font-family="Manrope,system-ui,sans-serif">${y?y+"y":"now"}</text>`;
  sv+=`<text x="${W-2}" y="${Y(ser[2][H])-4}" text-anchor="end" font-size="10" font-weight="800" fill="#b8862a" font-family="Manrope,system-ui,sans-serif">${kfmt(ser[2][H])}</text><text x="${W-2}" y="${Y(ser[1][H])+12}" text-anchor="end" font-size="10" font-weight="800" fill="#12715b" font-family="Manrope,system-ui,sans-serif">${kfmt(ser[1][H])}</text>`;
  $("#projChart").innerHTML=sv;
  const infl=Math.pow(1.06,H); const yrs=[5,10,15,20,25].filter(y=>y<=H);
  $("#projTbl").innerHTML=`<div class="chips" style="font-size:11px;margin-bottom:6px;gap:12px"><span><b style="color:#e4572e">━</b> Bad decade ${p.rates[0].toFixed(1)}%</span><span><b style="color:#12715b">━</b> Base ${p.rates[1].toFixed(1)}%</span><span><b style="color:#d4a440">━</b> Good ${p.rates[2].toFixed(1)}%</span><span><b class="mute">┄</b> Invested</span></div>
    <table class="t"><tr><th>Year</th><th class="r">Invested</th><th class="r">Bad</th><th class="r">Base</th><th class="r">Good</th><th class="r">Base in today's ₹</th></tr>
    ${yrs.map(y=>`<tr><td>${y}</td><td class="r num">${kfmt(inv[y])}</td><td class="r num">${kfmt(ser[0][y])}</td><td class="r num"><b>${kfmt(ser[1][y])}</b></td><td class="r num">${kfmt(ser[2][y])}</td><td class="r num">${kfmt(ser[1][y]/Math.pow(1.06,y))}</td></tr>`).join("")}</table>
    <div class="hint" style="margin-top:8px">Math: monthly compounding, SIP rises 10% each year, starting from your current portfolio ${inr(p.lump)}. Returns are blended from long-run asset assumptions (equity 8/11/13%, debt ~6–7.5%, gold 3/8/11%, silver 1/8/13%), before tax. “Today's ₹” removes 6% inflation.</div>`;
  let cr=null; { const s2=fvSeries(lt,40,p.rates[1],step,p.lump); cr=s2.findIndex(v=>v>=1e7); }
  const retSer=fvSeries(lt,p.yrsRet,p.rates[1],step,p.lump),atRet=retSer[p.yrsRet];
  $("#goals").innerHTML=`<div class="lbl2">Milestones (base case)</div><table class="t">
    <tr><td>₹1 crore</td><td class="r"><b>${cr>0?`in ${cr} yrs (age ${(S.age||33)+cr})`:"not within 40 yrs at this SIP"}</b></td></tr>
    <tr><td>Retirement need at ${S.ret||55} <span class="mute">(28× yearly spend, inflated)</span></td><td class="r num"><b>${kfmt(p.need)}</b></td></tr>
    <tr><td>You'd have at ${S.ret||55}</td><td class="r num"><b style="color:${atRet>=p.need?"var(--em)":"#c2401b"}">${kfmt(atRet)}</b> ${atRet>=p.need?"✓ on track":`· gap ${kfmt(p.need-atRet)}`}</td></tr></table>
    ${atRet<p.need&&lt>0?`<div class="hint" style="margin-top:6px">To close the gap: raise the SIP to about <b>${inr(lt*p.need/Math.max(1,atRet))}/month</b>, or retire ${Math.min(10,Math.ceil(Math.log(p.need/Math.max(1,atRet))/Math.log(1+p.rates[1]/100)))} years later.</div>`:""}`;
  const MAC=[
    ["🛢️","Middle East war, oil & shipping","warn",`Brent now $${m.brent}. Earlier in 2026 it spiked above $105 on the Middle East war; peace talks and an expected supply surplus have cooled it, but tanker attacks continue.`,
     "Oil is India's biggest import. High oil = higher inflation, weaker rupee, pressure on stocks.","If peace holds and oil < $85 → equities and rupee rise, gold cools: keep SIPs, no extra gold. If escalation and oil > $110 → markets can fall 10–15%: <b>do not stop SIPs</b>; deploy extra from debt into Nifty only after a >10% fall."],
    ["🏦","RBI turned to rate hikes","bad","RBI raised repo 25 bps to 5.50% on 7 Oct 2026 and moved to “calibrated tightening”; it projects CPI ~6% this quarter. The US Fed also hiked in September.",
     "Rising rates: FDs/new bonds pay more; long-duration bond funds lose value; loans get costlier.","Keep debt <b>short</b> (short-duration fund, 1–3 yr FD ladder, floating-rate bonds). Shift to longer-duration only after RBI signals cuts. Prepay any floating-rate personal loan."],
    ["₹","Rupee near 94 per dollar","warn",`₹${m.usdinr} per dollar — very weak by historical standards, driven by oil and global rates.`,
     "Weak rupee makes gold/silver costlier in ₹ and helps IT/export companies; imported goods (phones, cars) rise.","Your gold/silver allocation is your rupee hedge — keep it at plan %. Check big imported purchases with “Can I buy?” first."],
    ["🥇","Gold corrected after a record","tip",`24K gold ≈ ${inr(m.gold)}/10g vs ${inr(m.peakGold)} (${m.peakGoldDate}) — ${Math.abs(gp).toFixed(0)}% ${gp<0?"lower":"higher"}.`,
     "Gold is a hedge, not a growth engine. Corrections are a chance to build the hedge slowly.","Buy monthly via gold ETF/fund (10% of SIP). Never lumpsum more than 1 month's gold allocation. If gold rallies >20% above your average, stop and rebalance."],
    ["📈","Indian stocks: recovering, fairly valued","good",`Nifty ${Math.round(m.nifty).toLocaleString("en-IN")}${m.f&&m.f.nifty?` (${m.f.nifty.offHighPct.toFixed(1)}% from 1-yr high)`:""}; foreign buying and crude are the swing factors.`,
     "No one can time the top or bottom; SIP + rebalancing beats prediction.","Every 6 months, or if any asset drifts ±5% from plan, rebalance. In a >15% crash, add 1–2 months of SIP extra from debt bucket."],
    ["🚀","IPO frenzy","warn","2026 is a record IPO year — about ₹1.58 lakh crore raised through 109 mainboard IPOs in Jan–Oct.",
     "Hot IPO markets often list high then fall. Many issues are OFS — promoters selling, company gets no new money.","IPO bucket stays ≤ 5% of portfolio. Apply only after reading the RHP: profit history, debt, valuation vs listed peers. Never borrow for IPOs, never apply because of “GMP” tips."]];
  $("#macro").innerHTML=MAC.map(([ic,h,lv,now,mean,act])=>`<div class="macro"><div class="h"><span>${ic}</span>${h} <span class="tag" style="background:${LV[lv][0]};color:${lv==="bad"?"#b23c18":lv==="warn"?"#8a5a00":lv==="good"?"var(--em)":"var(--ink)"}">${lv==="bad"?"risk":lv==="warn"?"watch":lv==="good"?"positive":"opportunity"}</span></div>
    <div style="margin-top:5px">${now}</div><div class="mute" style="margin-top:4px;font-weight:600">${mean}</div><div class="w"><b>Your rule:</b> ${act}</div></div>`).join("")
    +`<div class="hint" style="margin-top:8px">Re-check this section every month — ask the Coach “what changed in markets?” for a fresh read.</div>`;
  $("#ipo").innerHTML=`<table class="t"><tr><th>Issue</th><th>Status (mid-Nov 2026)</th></tr>
    <tr><td><b>Mahanadi Coalfields</b><div class="mute" style="font-size:11.5px">Coal India subsidiary</div></td><td>Opens 19 Nov, closes 23 Nov · offer for sale by Coal India (~10% stake)</td></tr>
    <tr><td><b>Crystal Crop Protection</b></td><td>Opening this week · ₹355 cr fresh issue + OFS</td></tr>
    <tr><td><b>Watrana Rentals</b></td><td>Opening this week</td></tr>
    <tr><td><b>Pipeline</b></td><td>Avaada Electro, Carlsberg India, OYO, Cult.fit (dates not fixed)</td></tr></table>
    <div class="lbl2">Before applying to any IPO — 5 checks</div><ol class="gd" style="padding-left:18px;font-size:13px"><li>Emergency fund full and no high-interest debt.</li><li>Fresh issue (growth money) or only OFS (owners selling)?</li><li>3+ years of profits and falling debt.</li><li>Price-to-earnings vs listed peers — not “GMP”.</li><li>Amount ≤ your IPO bucket (${inr((p.rows.find(r=>r.k==="ipo")||{}).amt||0)}/month).</li></ol>`;
  const A=[]; const today=new Date(); const nd=d=>{ const x=new Date(today.getFullYear(),today.getMonth(),d); if(x<today) x.setMonth(x.getMonth()+1); return x.toLocaleDateString("en-IN",{day:"numeric",month:"short"}); };
  if(!S.income) A.push("Enter monthly income, EMIs and insurance status in ⚙️ Plan (5 min).");
  if(!Object.keys(S.tallies).length) A.push("Tally Cash and Bank with real balances.");
  if(S.hi!=="yes") A.push("Shortlist 2–3 family-floater health plans (₹10–15 lakh). Buy within 2 weeks.");
  if(p.efGap>0) A.push(`Open a liquid fund / sweep-in FD and set auto-debit ${inr(p.ef)} on ${nd(5)}.`);
  A.push("Complete KYC with one SEBI-registered broker / fund app (PAN, Aadhaar, bank). Choose <b>Direct</b> plans.");
  if(p.lt>0) A.push(`Start SIPs on ${nd(5)}: ${p.rows.filter(r=>r.amt).slice(0,4).map(r=>`${r.n.split(" /")[0]} ${inr(r.amt)}`).join(", ")}${p.rows.filter(r=>r.amt).length>4?" …":""}.`);
  A.push("Record every SIP in Lekka the day it debits: say “SIP 5000”.");
  A.push("Set a calendar reminder: rebalance on 1 May and 1 Nov.");
  $("#actions").innerHTML=A.map((a,i)=>`<div class="step"><div class="n" style="background:var(--soft)">${i+1}</div><div class="b">${a}</div></div>`).join(""); }
$("#risk").addEventListener("click",async ev=>{ const b=ev.target.closest("button"); if(!b) return; S.risk=b.dataset.r; await saveS(); renderGrow(); });
$("#hz").addEventListener("click",ev=>{ const b=ev.target.closest("button"); if(!b) return; horizon=+b.dataset.h; $$("#hz button").forEach(x=>x.classList.toggle("on",x===b)); renderGrow(); });
$("#mktEdit").onclick=()=>{ const m=M(); modal(`<div class="grab"></div><h3>Update rates</h3><div class="hint">Check your broker / bullion app and type today's values.</div>
  ${[["gold","Gold 24K per 10g (₹)"],["silver","Silver per kg (₹)"],["nifty","Nifty 50"],["sensex","Sensex"]].map(([k,l])=>`<div class="field"><label>${l}</label><input id="mk_${k}" type="number" value="${m[k]}"></div>`).join("")}
  <div class="two"><button class="btn" id="mkReset">Reset to researched</button><button class="btn pri" id="mkSave">Save</button></div>`);
  $("#mkSave").onclick=async()=>{ const f=AG.market&&AG.market.market; const g=+$("#mk_gold").value, sv=+$("#mk_silver").value;
    if(f&&f.gold&&g) S.goldCal=g/f.gold.last; if(f&&f.silver&&sv) S.silverCal=sv/f.silver.last;
    const mk={ts:Date.now(),asOf:new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})+" (you)"}; ["nifty","sensex"].forEach(k=>{ const v=+$("#mk_"+k).value; if(v) mk[k]=v; }); if(!f){ if(g) mk.gold=g; if(sv) mk.silver=sv; }
    S.mkt=mk; closeSheet("#modal"); await saveS(); renderAll(); toast(f?"Calibrated — future agent prices follow your city rate":"Saved"); };
  $("#mkReset").onclick=async()=>{ S.mkt={}; S.goldCal=1; S.silverCal=1; closeSheet("#modal"); await saveS(); renderAll(); }; };

/* coach */
const CHECK=[["Tally every account with real balances","అన్ని accounts tally"],["Pay credit card bill in FULL","కార్డ్ బిల్ పూర్తిగా"],["SIPs debited & recorded in Lekka","SIP లు రికార్డ్"],["Stats: top 3 categories vs last month","Top 3 ఖర్చులు చూడండి"],["Follow up on money others owe you","బాకీలు వసూలు"],["Ask the Coach for a monthly review; adjust limits","Coach review"]];
function renderCoach(){
  $("#qPay").innerHTML=Object.entries(PAY).map(([k,[n,c]])=>`<button class="chip ${(qPay||S.defPay)===k?"on":""}" data-p="${k}"><span class="dot" style="background:${c}"></span>${n}</button>`).join("");
  renderChat();
  const now=new Date(),mk=now.getDate()<=10?monthKey(new Date(now.getFullYear(),now.getMonth()-1,1)):monthKey(now),done=S.checklist[mk]||{};
  $("#chkMonth").textContent=new Date(mk+"-01T00:00:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"});
  $("#checklist").innerHTML=CHECK.map(([en,te],i)=>`<label class="chk"><input type="checkbox" data-chk="${i}" data-mk="${mk}" ${done[i]?"checked":""}><span>${en}<br><span class="mute" style="font-size:12px">${te}</span></span></label>`).join(""); }
$("#checklist").addEventListener("change",async ev=>{ const i=ev.target.dataset.chk,mk=ev.target.dataset.mk; S.checklist[mk]=S.checklist[mk]||{}; S.checklist[mk][i]=ev.target.checked; await saveS(); renderHome(); });

/* plan */
function renderPlan(){
  if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#s-plan")) return;
  const set=(id,v)=>{ $(id).value=v==null?"":v; };
  set("#sIncome",S.income||""); set("#sGoal",S.goal||20); set("#sBudget",S.budget||""); set("#sEF",S.ef||""); set("#sAge",S.age||""); set("#sRet",S.ret||""); set("#sEmi",S.emi||""); set("#sDebt",S.debt||""); set("#sHI",S.hi); set("#sTI",S.ti); set("#sInc",S.inc); set("#sAbout",S.about||"");
  const st=monthStats(),eb=effBudget(); $("#sBudget").placeholder=eb?Math.round(eb):"0"; $("#sEF").placeholder=st.efTarget?Math.round(st.efTarget):"0";
  $("#catBud").innerHTML=Object.keys(EXP_CATS).map(c=>{ const lim=+S.cat[c]||0,v=st.s.ec[c]||0,p=lim?Math.min(100,v/lim*100):0,col=!lim?"#d6d2c8":v>lim?"var(--exp)":p>80?"var(--warn)":"var(--em)";
    return `<div class="cb"><div class="row"><span>${EXP_CATS[c][0]} ${c} <span class="mute" style="font-size:10.5px">${NEEDS.has(c)?"need":"want"}</span></span><input data-c="${esc(c)}" type="number" inputmode="numeric" placeholder="limit" value="${lim||""}"></div>
    <div class="meta">${inr(v)} spent${lim?` · ${v>lim?inr(v-lim)+" over":inr(lim-v)+" left"}`:""}${st.avg3[c]?` · 3-mo avg ${inr(st.avg3[c])}`:""}</div><div class="bar"><i style="width:${lim?Math.max(2,p):0}%;background:${col}"></i></div></div>`; }).join("");
  $("#storeInfo").innerHTML=(col?"Synced to your Claude account + kept on this phone.":"Stored on this phone (works offline). Take a backup weekly.")+` ${entries.length} entries.`; }
$("#saveSet").onclick=async()=>{ const n=id=>+$(id).value||0;
  Object.assign(S,{income:n("#sIncome"),goal:n("#sGoal")||20,budget:n("#sBudget"),ef:n("#sEF"),age:n("#sAge")||33,ret:n("#sRet")||55,emi:n("#sEmi"),debt:n("#sDebt"),hi:$("#sHI").value,ti:$("#sTI").value,inc:$("#sInc").value,about:$("#sAbout").value.trim()});
  $$("#catBud input").forEach(i=>{ const v=+i.value||0; if(v) S.cat[i.dataset.c]=v; else delete S.cat[i.dataset.c]; }); document.activeElement&&document.activeElement.blur(); await saveS(); renderAll(); toast("Plan saved"); };
$("#autoCat").onclick=()=>{ const st=monthStats(),eb=(+$("#sBudget").value)||((+$("#sIncome").value)*(1-((+$("#sGoal").value)||20)/100))||effBudget();
  let base={}; if(st.nM) base=st.avg3; else { const d=st.day||1; Object.entries(st.s.ec).forEach(([c,v])=>base[c]=v/d*st.days); }
  const tot=Object.values(base).reduce((a,b)=>a+b,0); if(!tot){ toast("Need some spending history first"); return; } const sc=eb&&tot>eb?eb/tot:1;
  $$("#catBud input").forEach(i=>{ const c=i.dataset.c; if(base[c]) i.value=Math.round(base[c]*sc*(!NEEDS.has(c)&&sc<1?.9:1)/50)*50; }); toast("Filled — tap Save"); };

/* accounts modals */
document.addEventListener("click",ev=>{
  const t=ev.target.closest("[data-tally]"); if(t){ const a=acctOf(t.dataset.tally),b=balance(a.id),card=a.type==="card";
    modal(`<div class="grab"></div><h3>Tally · ${esc(a.name)}</h3><div class="hint">Lekka says ${card?(b<0?inr(-b)+" due":inr(b)):inr(b)}. Open your ${card?"card app and type the outstanding":"bank app / wallet and type the real balance"}.</div>
      <div class="amtbox"><span>₹</span><input id="tVal" type="number" inputmode="decimal" placeholder="0"></div><div class="hint" id="tDiff" style="text-align:center"></div><div class="two"><button class="btn" data-close>Cancel</button><button class="btn pri" id="tGo">Match</button></div>`);
    $("#tVal").focus();
    $("#tVal").oninput=()=>{ const real=card?-(+$("#tVal").value||0):+$("#tVal").value,d=real-b; $("#tDiff").innerHTML=$("#tVal").value===""?"":Math.abs(d)<1?"✅ Matches perfectly.":`Difference <b>${inr(d)}</b> — ${d<0?"some spending wasn't recorded":"some income wasn't recorded"}.`; };
    $("#tGo").onclick=async()=>{ if($("#tVal").value==="") return; const real=card?-(+$("#tVal").value||0):+$("#tVal").value,d=real-b,noTx=!entries.some(e=>effect(e,a.id)!==0);
      if(Math.abs(d)>=1){ if(noTx) a.opening=(+a.opening||0)+d; else await addEntries([{date:ymd(new Date()),type:"adjust",amount:Math.round(d*100)/100,acct:a.id,note:d<0?"Unrecorded spend (tally)":"Unrecorded income (tally)"}]); }
      S.tallies[a.id]=new Date().toISOString(); closeSheet("#modal"); await saveS(); renderAll(); toast(Math.abs(d)<1?"Matched ✅":noTx?"Opening balance set":`Adjusted ${inr(d)}`); }; return; }
  const ea=ev.target.closest("[data-editacct]"); if(ea){ acctModal(acctOf(ea.dataset.editacct)); return; }
  const se=ev.target.closest("[data-settle]"); if(se){ openAdd({type:se.dataset.kind,amount:+se.dataset.amt,person:se.dataset.settle,pay:S.defPay}); return; }
  const cv=ev.target.closest("[data-curval]"); if(cv){ const c=cv.dataset.curval; modal(`<div class="grab"></div><h3>${esc(c)} · current value</h3><div class="hint">From your broker / fund app.</div><div class="amtbox"><span>₹</span><input id="cvIn" type="number" value="${S.curVal[c]||""}"></div><button class="btn pri" id="cvGo">Save</button>`);
    $("#cvGo").onclick=async()=>{ const v=+$("#cvIn").value; if(v) S.curVal[c]=v; else delete S.curVal[c]; closeSheet("#modal"); await saveS(); renderAll(); }; return; }
});
$("#addAcct").onclick=()=>acctModal(null);
function acctModal(a){ const isNew=!a; a=a||{name:"",type:"bank",limit:0};
  modal(`<div class="grab"></div><h3>${isNew?"Add account":"Edit account"}</h3><input class="fin" id="aName" style="width:100%;margin-top:10px" placeholder="Name: SBI, HDFC card, PhonePe wallet" value="${esc(a.name)}">
    <div class="lbl2">Type</div><div class="chips" id="aType">${Object.entries({cash:"💵 Cash",bank:"🏦 Bank",upi:"📱 UPI wallet",card:"💳 Credit card"}).map(([k,v])=>`<button class="chip ${k===a.type?"on":""}" data-at="${k}">${v}</button>`).join("")}</div>
    <input class="fin" id="aLimit" type="number" style="width:100%;margin-top:10px" placeholder="Card limit (cards only)" value="${a.limit||""}">
    <button class="btn pri" id="aGo">Save</button>${!isNew?`<div class="two"><button class="btn" id="aDef">Make default</button>${S.accounts.length>1?`<button class="btn dan" id="aDel">Remove</button>`:""}</div>`:""}`);
  let at=a.type; $("#aType").onclick=ev=>{ const b=ev.target.closest("button"); if(!b) return; at=b.dataset.at; $$("#aType .chip").forEach(x=>x.classList.toggle("on",x===b)); };
  $("#aGo").onclick=async()=>{ const name=$("#aName").value.trim(); if(!name){ toast("Enter a name"); return; }
    if(isNew) S.accounts.push({id:uid("a"),name,type:at,opening:0,limit:+$("#aLimit").value||0}); else Object.assign(acctOf(a.id),{name,type:at,limit:+$("#aLimit").value||0});
    closeSheet("#modal"); await saveS(); renderAll(); if(isNew) toast("Added — now tap Tally to set its balance"); };
  const df=$("#aDef"); if(df) df.onclick=async()=>{ S.defAcct=a.id; closeSheet("#modal"); await saveS(); renderAll(); };
  const dl=$("#aDel"); if(dl) dl.onclick=async()=>{ if(entries.some(e=>e.acct===a.id||e.to===a.id)){ toast("Has transactions — can't remove"); return; } S.accounts=S.accounts.filter(x=>x.id!==a.id); norm(); closeSheet("#modal"); await saveS(); renderAll(); }; }

/* ===================== NAV & EVENTS ===================== */
const SCR=["home","stats","grow","coach","money","plan"];
function showTab(t){ tab=t; SCR.forEach(x=>$("#s-"+x).classList.toggle("hide",x!==t)); $$(".bnav button[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===t)); window.scrollTo(0,0); renderAll(); }
document.addEventListener("click",ev=>{
  const tb=ev.target.closest("[data-tab],[data-scr]"); if(tb&&!tb.closest(".sheet")){ showTab(tb.dataset.tab||tb.dataset.scr); if(tb.dataset.focus==="ask") setTimeout(()=>$("#qItem").focus(),100); return; }
  const ad=ev.target.closest("[data-add]"); if(ad){ openAdd({type:ad.dataset.add}); return; }
  const en=ev.target.closest(".ent"); if(en&&!en.closest(".sheet")){ openEdit(en.dataset.id); return; }
  const ct=ev.target.closest("[data-cat]"); if(ct&&ct.closest("#s-stats")){ catFilter=catFilter===ct.dataset.cat?null:ct.dataset.cat; renderStats(); }
});
$("#clrFilter").onclick=()=>{ catFilter=null; renderStats(); };
$("#seg").addEventListener("click",ev=>{ const v=ev.target.dataset.v; if(!v) return; view=v; catFilter=null; $$("#seg button").forEach(b=>b.classList.toggle("on",b.dataset.v===v)); renderStats(); });
function shift(n){ if(view==="day") cursor.setDate(cursor.getDate()+n); else if(view==="month") cursor=new Date(cursor.getFullYear(),cursor.getMonth()+n,1); else cursor=new Date(cursor.getFullYear()+n,0,1); catFilter=null; renderStats(); }
$("#prev").onclick=()=>shift(-1); $("#next").onclick=()=>shift(1);

/* backup */
function dl(name,mime,text){ if(HAS_CLAUDE){ navigator.clipboard.writeText(text).then(()=>toast("Copied — paste into Excel / notes / WhatsApp")).catch(()=>toast("Copy blocked")); return; }
  try{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type:mime})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); toast("Saved "+name); }catch(e){ navigator.clipboard.writeText(text).then(()=>toast("Copied")).catch(()=>toast("Failed")); } }
const csvCell=v=>{ if(typeof v==="number") return v; let s=String(v==null?"":v); if(/^[=+\-@\t\r]/.test(s)) s="'"+s; return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; };
$("#csv").onclick=()=>{ const an=id=>(acctOf(id)||{}).name||"";
  const rows=[["Date","Type","Category","Need/Want","Paid via","Business","Account","To account","Person","Grams","Note","Amount"]].concat(entries.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,TYPES[e.type]||e.type,e.category||"",e.type==="expense"?(NEEDS.has(e.category)?"Need":"Want"):"",e.pay?PAY[e.pay][0]:"",e.biz?"Yes":"",an(acctId(e)),e.to?an(e.to):"",e.person||"",e.grams||"",e.note||"",e.amount]));
  dl("lekka-"+ymd(new Date())+".csv","text/csv","﻿"+rows.map(r=>r.map(csvCell).join(",")).join("\n")); };
$("#bk").onclick=()=>dl("lekka-backup-"+ymd(new Date())+".json","application/json",JSON.stringify({app:"lekka",v:4,entries,settings:S}));
$("#impBtn").onclick=()=>$("#impBox").classList.toggle("hide");
$("#impFile").onchange=ev=>{ const f=ev.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ $("#impTxt").value=r.result; }; r.readAsText(f); };
$("#impGo").onclick=async()=>{ try{ const d=JSON.parse($("#impTxt").value),rows=Array.isArray(d)?d:d.entries; if(!Array.isArray(rows)) throw 0; if(d.settings) d.settings=cleanSettings(d.settings);
  const ids=new Set(entries.map(e=>e.id)),add=rows.filter(e=>e&&e.id&&e.amount&&e.date).map(e=>migrate({...e})).filter(e=>e.amount&&!ids.has(e.id)&&ids.add(e.id));
  if(d.settings){ (d.settings.accounts||[]).forEach(a=>{ if(!acctOf(a.id)) S.accounts.push(a); }); ["income","goal","budget","ef","about","emi","age","ret"].forEach(k=>{ if(!S[k]&&d.settings[k]) S[k]=d.settings[k]; }); S.cat=Object.assign({},d.settings.cat||{},S.cat); norm(); }
  entries.push(...add); lsSave(); renderAll(); for(const e of add) await putEntry(e); await saveS(); $("#impTxt").value=""; $("#impBox").classList.add("hide"); toast(`Merged ${add.length} entries`); }catch(e){ toast("Not a valid backup"); } };
$("#wipe").onclick=async ev=>{ const b=ev.target; if(!b.dataset.sure){ b.dataset.sure=1; b.textContent="Tap again to erase everything"; setTimeout(()=>{ delete b.dataset.sure; b.textContent="Erase all data"; },3000); return; }
  const ids=[...new Set(entries.concat(trash).map(e=>e.id))],cloudLeft=!!(FB.cfg&&!FB.user); entries=[]; trash=[]; chatLog=[]; S=DEF(); norm(); await FB.wipe(ids);
  for(const k of (await Store.keys()).filter(k=>String(k).startsWith("snap-"))) await Store.del(k);
  lsSave(); renderAll(); if(col) for(const id of ids){ try{ await col.doc(id).delete(); }catch(e){} } await saveS(); await Store.flush(); b.textContent="Erase all data"; delete b.dataset.sure; toast(cloudLeft?"Erased on this phone. Cloud copy remains: sign in and erase again":"Erased"); };

/* ===================== VOICE ===================== */
function showLive(t){ const l=$("#live"); l.textContent=t; l.style.display=t?"block":"none"; }
let finalText="",listening=false,wsr=null; const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function setMic(on){ listening=on; $("#mic").classList.toggle("live",on); $("#mic").textContent=on?"■":"🎤"; }
function finish(){ showLive(""); if(finalText.trim()){ const t=finalText; finalText=""; handleText(t); } }
function startWeb(lang){ wsr=new SR(); wsr.lang=lang; wsr.interimResults=true; wsr.continuous=true; finalText="";
  wsr.onresult=ev=>{ let im=""; for(let i=ev.resultIndex;i<ev.results.length;i++){ const r=ev.results[i]; if(r.isFinal) finalText+=" "+r[0].transcript; else im+=r[0].transcript; } showLive("🎙 "+(finalText+" "+im).trim()); };
  wsr.onerror=ev=>{ if(["network","not-allowed","service-not-allowed"].includes(ev.error)){ voiceFallback(); } }; wsr.onend=()=>{ setMic(false); finish(); };
  try{ wsr.start(); setMic(true); showLive(lang==="te-IN"?"🎙 తెలుగులో చెప్పండి…":"🎙 Listening…"); }catch(e){ toast("Mic busy"); } }
function voiceFallback(){ openAdd({type:"expense"}); setTimeout(()=>{ const t=$("#dTalk"); if(t){ t.focus(); } },150); toast("Use your keyboard's 🎤 in the box (works offline with Gboard)"); }
$("#mic").onclick=()=>{
  if(listening){ if(dict) dict.stop().catch(()=>{}); if(wsr) wsr.stop(); return; }
  if(!navigator.onLine){ voiceFallback(); return; }
  if(dict){ finalText=""; dict.start().catch(err=>{ if(String((err&&(err.code||err.message))||err).includes("not_granted")){ dict=null; voiceFallback(); } }); return; }
  if(SR&&!HAS_CLAUDE){ let lang="en-IN"; try{ lang=localStorage.getItem("lekka_lang")||"en-IN"; }catch(e){}
    modal(`<div class="grab"></div><h3>Speak in</h3><div class="two" style="margin-top:12px"><button class="btn pri" data-lang="te-IN">తెలుగు</button><button class="btn pri" data-lang="en-IN">English</button></div><div class="hint" style="margin-top:8px;text-align:center">Mixed Telugu + English works in both.</div>`);
    $$("#modalPane [data-lang]").forEach(b=>b.onclick=()=>{ try{ localStorage.setItem("lekka_lang",b.dataset.lang); }catch(e){} closeSheet("#modal"); startWeb(b.dataset.lang); }); return; }
  voiceFallback(); };
function wireDictation(d){ dict=d; d.onPartial(({text})=>showLive("🎙 "+(finalText+" "+text).trim())); d.onFinal(({text})=>{ finalText=(finalText+" "+text).trim(); showLive("🎙 "+finalText); });
  d.onState(({state})=>{ const on=state==="listening"; setMic(on); if(on&&!finalText) showLive("🎙 Listening…"); if(!on) finish(); }); }

/* ===================== INDEPENDENT LAYER: storage · cloud · agents · safety ===================== */
let trash=[];
const Store={db:null,_t:null,
  open(){ return new Promise(res=>{ try{ const r=indexedDB.open("lekka",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onsuccess=()=>{ this.db=r.result; res(this.db); }; r.onerror=()=>res(null); }catch(e){ res(null); } }); },
  _req(mode,fn){ return new Promise(res=>{ if(!this.db) return res(null); try{ const tx=this.db.transaction("kv",mode),st=tx.objectStore("kv"),q=fn(st); tx.oncomplete=()=>res(q&&q.result!==undefined?q.result:true); tx.onerror=()=>res(null); }catch(e){ res(null); } }); },
  get(k){ return this._req("readonly",st=>st.get(k)); }, set(k,v){ return this._req("readwrite",st=>st.put(v,k)); },
  del(k){ return this._req("readwrite",st=>st.delete(k)); }, keys(){ return this._req("readonly",st=>st.getAllKeys()).then(r=>r||[]); },
  queue(){ try{ localStorage.setItem("lekka_trash",JSON.stringify(trash)); }catch(e){} clearTimeout(this._t); this._t=setTimeout(()=>this.flush(),400); },
  async flush(){ if(!this.db) return; await this.set("entries",JSON.parse(JSON.stringify(entries))); await this.set("settings",JSON.parse(JSON.stringify(S))); await this.set("trash",trash); await this.snapshot(); },
  async snapshot(){ const k="snap-"+ymd(new Date()); await this.set(k,{at:Date.now(),n:entries.length,entries:JSON.parse(JSON.stringify(entries)),settings:JSON.parse(JSON.stringify(S))});
    const ks=(await this.keys()).filter(x=>String(x).startsWith("snap-")).sort(); for(const x of ks.slice(0,-21)) await this.del(x); }
};
/* merge two entry lists: union by id, newest edit wins, never drops data */
function mergeEntries(list){ const map=new Map(entries.map(e=>[e.id,e])); const dead=new Set(trash.map(t=>t.id)); let added=0;
  (list||[]).forEach(r=>{ if(!r||!r.id||!r.amount||!r.date) return; if(dead.has(r.id)&&!map.has(r.id)) return; const l=map.get(r.id);
    if(!l){ map.set(r.id,migrate({...r})); added++; } else if((r.updatedAt||r.ts||0)>(l.updatedAt||l.ts||0)) map.set(r.id,migrate({...r})); });
  entries=[...map.values()]; return added; }

function loadScript(src){ return new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
const FB={cfg:null,user:null,db:null,err:null,
  async init(){ if(HAS_CLAUDE) return; try{ this.cfg=JSON.parse(localStorage.getItem("lekka_fb")||"null"); }catch(e){} if(!this.cfg||!navigator.onLine&&!window.firebase) { if(this.cfg) this.err="offline — will connect when online"; return; }
    try{ const v="vendor/firebase-13.5.1/"; await loadScript(v+"firebase-app-compat.js"); await loadScript(v+"firebase-auth-compat.js"); await loadScript(v+"firebase-firestore-compat.js");
      if(!firebase.apps.length) firebase.initializeApp(this.cfg); this.db=firebase.firestore(); try{ await this.db.enablePersistence({synchronizeTabs:true}); }catch(e){}
      firebase.auth().getRedirectResult().catch(e=>{ this.err=e.message; });
      firebase.auth().onAuthStateChanged(u=>{ if(u&&!this.sameOwner(u)){ this.signOut(); return; } this.user=u; this.err=null; setStatus(); renderSafety(); if(u) this.listen(); });
    }catch(e){ this.err="Could not load cloud sync: "+(e.message||e); renderSafety(); } },
  signIn(){ const p=new firebase.auth.GoogleAuthProvider(); const standalone=matchMedia("(display-mode: standalone)").matches;
    (standalone?firebase.auth().signInWithRedirect(p):firebase.auth().signInWithPopup(p).catch(()=>firebase.auth().signInWithRedirect(p))).catch(e=>{ this.err=e.message; renderSafety(); }); },
  /* this phone's entries belong to one Google account; ask before sending them to another */
  sameOwner(u){ const last=localStorage.getItem("lekka_uid"); if(last&&last!==u.uid&&(entries.length||trash.length)&&!confirm("This phone holds entries from a different Google account. Combine them with "+(u.email||"this account")+"?")) return false;
    localStorage.setItem("lekka_uid",u.uid); return true; },
  signOut(){ firebase.auth().signOut(); },
  col(){ return this.db.collection("users").doc(this.user.uid).collection("entries"); },
  meta(){ return this.db.collection("users").doc(this.user.uid).collection("meta").doc("settings"); },
  listen(){ let first=true;
    this.col().onSnapshot({includeMetadataChanges:false},snap=>{ const map=new Map(entries.map(e=>[e.id,e])); let changed=false; const rIds=new Set();
      snap.docs.forEach(d=>{ const r=d.data(); rIds.add(d.id); const l=map.get(d.id);
        if(r.deleted){ if(l&&(l.updatedAt||l.ts||0)<=(r.updatedAt||0)){ trash.unshift({...l,deletedAt:Date.now()}); map.delete(d.id); changed=true; } return; }
        if(!l||(l.updatedAt||l.ts||0)<(r.updatedAt||r.ts||0)){ map.set(d.id,migrate(r)); changed=true; } });
      if(first){ first=false; [...map.values()].forEach(e=>{ const d=snap.docs.find(x=>x.id===e.id); if(!rIds.has(e.id)||(d&&!d.data().deleted&&(e.updatedAt||e.ts||0)>(d.data().updatedAt||d.data().ts||0))) this.put(e); }); }
      if(changed){ entries=[...map.values()]; lsSave(); renderAll(); } localStorage.setItem("lekka_lastsync",Date.now()); setStatus(); renderSafety();
    },e=>{ this.err=e.message; renderSafety(); });
    this.meta().onSnapshot(d=>{ if(!d.exists){ this.putS(); return; } const r=d.data(); if((r.updatedAt||0)>(S.updatedAt||0)){ S=r; norm(); lsSave(); renderAll(); } else if((S.updatedAt||0)>(r.updatedAt||0)) this.putS(); },()=>{});
  },
  put(e){ if(this.user) this.col().doc(e.id).set(JSON.parse(JSON.stringify(e))).catch(()=>{}); },
  del(id){ if(this.user) this.col().doc(id).set({deleted:true,updatedAt:Date.now()}).catch(()=>{}); },
  async wipe(ids){ if(!this.user) return; try{ if(navigator.onLine){ const q=await this.col().get(); ids=[...new Set(ids.concat(q.docs.filter(d=>!d.data().deleted).map(d=>d.id)))]; } }catch(e){} ids.forEach(id=>this.del(id)); },
  putS(){ if(this.user) this.meta().set(JSON.parse(JSON.stringify(S))).catch(()=>{}); }
};

/* ---------- agents feed ---------- */
const AG={market:null,news:null,ipo:null,loading:false};
function dataUrl(){ const o=localStorage.getItem("lekka_dataurl"); if(o) return o; const m=location.hostname.match(/^([^.]+)\.github\.io$/);
  if(m){ const repo=location.pathname.split("/").filter(Boolean)[0]; if(repo&&!/\.html$/.test(repo)) return `https://raw.githubusercontent.com/${m[1]}/${repo}/main/data/`; } return "data/"; }
async function loadAgents(force){ try{ AG.market=AG.market||cleanFeed("market",JSON.parse(localStorage.getItem("lekka_ag_m")||"null")); AG.news=AG.news||cleanFeed("news",JSON.parse(localStorage.getItem("lekka_ag_n")||"null")); AG.ipo=AG.ipo||cleanFeed("ipo",JSON.parse(localStorage.getItem("lekka_ag_i")||"null")); }catch(e){}
  if(HAS_CLAUDE||!navigator.onLine||AG.loading){ renderAll(); return; } AG.loading=true; const base=dataUrl();
  for(const [k,f,ls] of [["market","market.json","lekka_ag_m"],["news","news.json","lekka_ag_n"],["ipo","ipo.json","lekka_ag_i"]]){
    try{ const r=await fetch(base+f+"?v="+Math.floor(Date.now()/(force?1:300000)),{cache:"no-store"}); if(r.ok){ const d=cleanFeed(k,await r.json()); if(d&&(!AG[k]||AG[k].direct||!AG[k].updatedAt||d.updatedAt>=AG[k].updatedAt)){ AG[k]=d; localStorage.setItem(ls,JSON.stringify(d)); } } }catch(e){} }
  if(!AG.market||AG.market.seed||Date.now()-new Date(AG.market.updatedAt)>6*3600e3) await directPrices();
  try{ const c=await caches.open("lekka-data"); await c.put("lekka-config",new Response(JSON.stringify({dataUrl:base}))); }catch(e){}
  AG.loading=false; renderAll(); notifyNew(); }
async function directPrices(){ try{ const j=u=>fetch(u,{cache:"no-store"}).then(r=>{ if(!r.ok) throw 0; return r.json(); });
  const [fx,g,sv]=await Promise.all([j("https://open.er-api.com/v6/latest/USD"),j("https://api.gold-api.com/price/XAU"),j("https://api.gold-api.com/price/XAG")]);
  const inr=fx.rates.INR,prem=(AG.market&&AG.market.premium)||1.09,old=Object.assign({},AG.market&&AG.market.market),pick=k=>old[k]||{};
  const mk={...old,usdinr:{...pick("usdinr"),last:inr},gold:{...pick("gold"),last:g.price*inr/31.1035*10*prem,usdOz:g.price},silver:{...pick("silver"),last:sv.price*inr/31.1035*1000*prem,usdOz:sv.price}};
  ["usdinr","gold","silver"].forEach(k=>{ delete mk[k].chgPct; });
  AG.market={...(AG.market||{}),agentAt:(AG.market&&(AG.market.agentAt||(!AG.market.seed&&AG.market.updatedAt)))||null,seed:false,direct:true,market:mk,updatedAt:new Date().toISOString(),updatedIST:new Date().toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})+" (direct)"};
  localStorage.setItem("lekka_ag_m",JSON.stringify(AG.market)); }catch(e){} }
function allAlerts(){ const A=((AG.market&&!AG.market.seed&&AG.market.alerts)||[]).slice(); const m=M();
  const g=entries.filter(e=>e.type==="invest"&&e.category==="Gold"&&e.grams); const gg=g.reduce((a,b)=>a+b.grams,0),gi=g.reduce((a,b)=>a+b.amount,0);
  if(gg>0){ const avg=gi/gg,now=m.gold/10; if(now>avg*1.2) A.push({id:"gold-rebal-"+monthKey(new Date()),level:"tip",title:`Gold ${Math.round((now/avg-1)*100)}% above your average buy price`,body:"Your rule: rebalance — sell the extra above your 10% gold share and move it to the Nifty index fund."});
    if(now<avg*.85) A.push({id:"gold-dip-"+monthKey(new Date()),level:"tip",title:`Gold ${Math.round((1-now/avg)*100)}% below your average`,body:"Keep the monthly gold SIP running; no panic, no lumpsum."}); }
  const st=monthStats(); if(st.budget&&st.proj>st.budget*1.1) A.push({id:"budget-"+ymd(new Date()),level:"bad",title:"Month-end spend heading over limit",body:`Projected ${inr(st.proj)} vs ${inr(st.budget)}. Keep daily spend under ${inr(Math.max(0,st.budget-st.s.E)/Math.max(1,st.days-st.day))}.`});
  return A; }
async function notifyNew(){ if(!("Notification" in window)||Notification.permission!=="granted") return; let seen=[]; try{ seen=JSON.parse(localStorage.getItem("lekka_seen")||"[]"); }catch(e){}
  const fresh=allAlerts().filter(a=>!seen.includes(a.id)); if(!fresh.length) return;
  try{ const reg=await navigator.serviceWorker.ready; for(const a of fresh.slice(0,3)) reg.showNotification("Lekka · "+a.title,{body:a.body,icon:"icons/icon-192.png",tag:a.id}); }catch(e){}
  localStorage.setItem("lekka_seen",JSON.stringify(seen.concat(fresh.map(a=>a.id)).slice(-300))); }
function old(iso){ return iso&&Date.now()-new Date(iso)>864e5?"⚠ old data, ":""; }
function ago(iso){ const m=Math.round((Date.now()-new Date(iso))/60000); return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" days ago"; }
function renderAgents(){
  const A=allAlerts(),card=$("#alertCard"); if(card){ card.classList.toggle("hide",!A.length);
    $("#alerts").innerHTML=A.map(a=>`<div class="ins"><div class="d" style="background:${(LV[a.level]||LV.tip)[0]}">${(LV[a.level]||LV.tip)[1]}</div><div><div class="tx"><b>${esc(a.title)}</b></div><div class="te">${esc(a.body)}</div></div></div>`).join("");
    const nb=$("#notifBtn"); nb.classList.toggle("hide",HAS_CLAUDE||!("Notification" in window)||Notification.permission==="granted"); }
  const N=AG.news,el=$("#news"); if(!el) return;
  $("#newsAsOf").textContent=N?(N.seed?"starter data":old(N.updatedAt)+"updated "+ago(N.updatedAt)):"";
  el.innerHTML=!N?`<div class="empty">${HAS_CLAUDE?"Open your own Lekka app link for live news.":"News appears after your agents run and you're online."}</div>`
   :N.topics.filter(t=>t.items&&t.items.length).map(t=>`<div class="macro"><div class="h"><span>${t.icon}</span>${esc(t.key.toUpperCase())} <span class="tag" style="background:${t.mood==="bad"?"#fdeee8":t.mood==="good"?"#e5f3ee":"#f6f4ef"};color:${t.mood==="bad"?"#b23c18":t.mood==="good"?"var(--em)":"var(--mute)"}">${t.mood==="bad"?"negative":t.mood==="good"?"positive":"mixed"}</span></div>
     ${t.items.slice(0,3).map(i=>`<div style="margin-top:6px"><a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener" style="color:var(--ink);font-weight:700;text-decoration:none">${esc(i.title)}</a><div class="mute" style="font-size:11.5px;font-weight:600">${esc(i.source||"")}${i.time?" · "+ago(i.time):""}</div></div>`).join("")}
     <div class="mute" style="margin-top:6px;font-weight:600">${esc(t.means)}</div><div class="w"><b>Your rule:</b> ${esc(t.rule)}</div></div>`).join(""); }
$("#notifBtn").onclick=async()=>{ try{ const p=await Notification.requestPermission(); if(p==="granted"){ toast("Notifications on"); try{ const reg=await navigator.serviceWorker.ready; if("periodicSync" in reg) await reg.periodicSync.register("lekka-agents",{minInterval:3*3600e3}); }catch(e){} notifyNew(); } renderAgents(); }catch(e){ toast("Not supported here"); } };
$("#mktRefresh").onclick=async()=>{ if(HAS_CLAUDE){ toast("Live refresh works in your own Lekka app"); return; } if(!navigator.onLine){ toast("Offline — showing last saved prices"); return; } toast("Refreshing…"); await loadAgents(true); toast("Updated"); };

/* ---------- data safety ---------- */
async function shareBackup(){ const json=JSON.stringify({app:"lekka",v:5,at:new Date().toISOString(),entries,trash,settings:S}); const name="lekka-backup-"+ymd(new Date())+".json";
  localStorage.setItem("lekka_lastbk",Date.now());
  try{ const file=new File([json],name,{type:"application/json"}); if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:"Lekka backup",text:"Lekka backup "+ymd(new Date())}); renderSafety(); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
  dl(name,"application/json",json); renderSafety(); }
async function renderSafety(){ const el=$("#safety"); if(!el) return;
  const persisted=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted().catch(()=>false):false;
  const snaps=(await Store.keys()).filter(k=>String(k).startsWith("snap-")).sort(); const lastBk=+localStorage.getItem("lekka_lastbk")||0, lastSync=+localStorage.getItem("lekka_lastsync")||0;
  const cloud=HAS_CLAUDE?(col?"on":"off"):(FB.user?"on":FB.cfg?"signin":"off");
  const L=[
    [true,"1 · Saved on this phone instantly","Every entry is written twice (IndexedDB + local copy) the moment you tap Save."+(persisted?" Browser promised not to auto-clear it.":" Install the app (Add to Home screen) so the browser never clears it."),""],
    [snaps.length>0,`2 · Daily restore points (${snaps.length}/21)`,snaps.length?`Latest: ${snaps[snaps.length-1].slice(5)}. If anything goes wrong, roll back to any of the last 21 days.`:"First restore point is made after your next entry.",snaps.length?`<button class="mini" id="sfSnap">Restore point</button>`:""],
    [cloud==="on",`3 · Cloud sync ${cloud==="on"?"ON":"OFF"}`,HAS_CLAUDE?(col?"Synced to your Claude account.":"Not available."):cloud==="on"?`Signed in as ${esc(FB.user.email||"you")}. Every device you sign in on shows the same data, live. Last sync ${lastSync?ago(new Date(lastSync)):"—"}.${FB.err?" ⚠ "+esc(FB.err):""}`
      :cloud==="signin"?"Cloud is set up — sign in with Google to start syncing."+(FB.err?" ⚠ "+esc(FB.err):""):"Free Google Firebase sync: survives phone loss, shows the same data on laptop and second phone. 10-minute one-time setup (README).",
      HAS_CLAUDE?"":cloud==="on"?`<button class="mini" id="sfOut">Sign out</button>`:cloud==="signin"?`<button class="mini" id="sfIn">Sign in</button>`:`<button class="mini" id="sfSetup">Set up</button>`],
    [lastBk&&Date.now()-lastBk<8*864e5,"4 · Weekly backup file",lastBk?`Last: ${ago(new Date(lastBk))}. Share it to Google Drive / WhatsApp “Message yourself”.`:"Never taken. Share one to Google Drive now.",`<button class="mini" id="sfBk">Share backup</button>`],
    [true,`5 · Recently deleted (${trash.length})`,"Deleted entries stay here for 90 days and can be restored.",trash.length?`<button class="mini" id="sfTrash">View</button>`:""],
    [PIN.on(),`6 · App PIN ${PIN.on()?"ON":"OFF"}`,PIN.on()?"Only you can open Lekka on this phone. Locks again after 1 minute in the background.":"Set a 4-digit PIN so nobody else can open your money app.",`<button class="mini" id="sfPin">${PIN.on()?"Change":"Set PIN"}</button>`]];
  const ok=L.filter(x=>x[0]).length; $("#safeScore").textContent=`${ok}/${L.length} layers active`;
  el.innerHTML=L.map(([o,h,b,btn])=>`<div class="step"><div class="n" style="background:${o?"var(--em-soft)":"var(--exp-soft)"};color:${o?"var(--em)":"#c2401b"}">${o?"✓":"!"}</div><div class="b"><b>${h}</b><div class="s">${b}</div></div><div>${btn}</div></div>`).join("");
  const on=(id,fn)=>{ const b=$(id); if(b) b.onclick=fn; };
  on("#sfBk",shareBackup); on("#sfPin",pinModal); on("#sfIn",()=>FB.signIn()); on("#sfOut",()=>{ FB.signOut(); toast("Signed out — data stays on this phone"); });
  on("#sfSetup",()=>{ modal(`<div class="grab"></div><h3>Cloud sync setup</h3><div class="hint">Create a free Firebase project (steps in README → “Cloud sync”), then paste its <b>firebaseConfig</b> here.</div><textarea id="fbCfg" placeholder='{"apiKey":"…","authDomain":"…","projectId":"…","appId":"…"}'></textarea><button class="btn pri" id="fbGo">Connect</button>`);
    $("#fbGo").onclick=async()=>{ let t=$("#fbCfg").value.trim(); try{ const c={}; for(const m of t.matchAll(/["']?\b(apiKey|authDomain|databaseURL|projectId|storageBucket|messagingSenderId|appId|measurementId)["']?\s*:\s*["']([^"'<>]+)["']/g)) c[m[1]]=m[2]; if(!c.apiKey||!c.projectId) throw 0; localStorage.setItem("lekka_fb",JSON.stringify(c)); closeSheet("#modal"); toast("Connecting…"); await FB.init(); renderSafety(); }catch(e){ toast("That doesn't look like a firebaseConfig"); } }; });
  on("#sfSnap",async()=>{ const ks=(await Store.keys()).filter(k=>String(k).startsWith("snap-")).sort().reverse(); const rows=[]; for(const k of ks){ const v=await Store.get(k); rows.push([k,v]); }
    modal(`<div class="grab"></div><h3>Restore points</h3><div class="hint">Restoring <b>merges</b> — it brings back anything missing and never deletes newer entries.</div>${rows.map(([k,v])=>`<div class="acct"><div class="mid"><div class="t">${k.slice(5)}</div><div class="d">${v.n} entries · saved ${new Date(v.at).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}</div></div><button class="mini" data-snap="${k}">Restore</button></div>`).join("")}`);
    $$("#modalPane [data-snap]").forEach(b=>b.onclick=async()=>{ const v=await Store.get(b.dataset.snap); const n=mergeEntries(v.entries); entries.forEach(e=>FB.put(e)); lsSave(); closeSheet("#modal"); renderAll(); toast(`Restored — ${n} missing entries brought back`); }); });
  on("#sfTrash",()=>{ modal(`<div class="grab"></div><h3>Recently deleted</h3>${trash.slice(0,100).map((t,i)=>`<div class="acct"><div class="mid"><div class="t">${esc(t.note||t.category)} · ${inr(t.amount)}</div><div class="d">${t.date} · deleted ${ago(new Date(t.deletedAt))}</div></div><button class="mini" data-un="${i}">Restore</button></div>`).join("")}`);
    $$("#modalPane [data-un]").forEach(b=>b.onclick=async()=>{ const t=trash.splice(+b.dataset.un,1)[0]; const {deletedAt,...e}=t; e.updatedAt=Date.now(); entries.push(e); lsSave(); FB.put(e); closeSheet("#modal"); renderAll(); toast("Restored"); }); }); }

async function bootIndependent(){
  await Store.open();
  const [ie,is,it]=await Promise.all([Store.get("entries"),Store.get("settings"),Store.get("trash")]);
  if(it&&it.length>trash.length) trash=list(it).map(cleanEntry);
  if(ie&&ie.length){ const n=mergeEntries(ie); if(n) console.log("recovered",n,"entries from IndexedDB"); }
  if(is&&(is.updatedAt||0)>(S.updatedAt||0)){ S=is; norm(); }
  if(!entries.length){ const ks=(await Store.keys()).filter(k=>String(k).startsWith("snap-")).sort(); if(ks.length){ const v=await Store.get(ks[ks.length-1]); if(v&&v.entries&&v.entries.length){ mergeEntries(v.entries); toast(`Recovered ${v.entries.length} entries from restore point`); } } }
  lsSave(); await Store.flush(); renderAll();
  try{ if(navigator.storage&&navigator.storage.persist) await navigator.storage.persist(); }catch(e){}
  if(!HAS_CLAUDE&&"serviceWorker" in navigator&&/^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(()=>{});
  FB.init(); loadAgents(); setInterval(()=>{ if(!document.hidden) loadAgents(); },2*60e3);
  if(location.hash==="#grow") showTab("grow");
}
window.addEventListener("pagehide",()=>{ lsSave(); Store.flush(); });
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ lsSave(); Store.flush(); } else loadAgents(); });
window.addEventListener("online",()=>{ if(FB.cfg&&!FB.db) FB.init(); loadAgents(); });

/* ===================== INVEST TOOLKIT (Lekka Invest Skills, inside the app) ===================== */
SCR.push("tool");
const AC_LABEL={eq:"Large / flexi equity",mid:"Mid / small equity",debt:"Short debt / FD",ppf:"PPF / NPS",bond:"Bonds / G-sec",gold:"Gold",silver:"Silver",ipo:"Stocks / IPO",liq:"Liquid (emergency)"};
const CAT2K={"Mutual fund SIP":"eq","Stocks":"ipo","Gold":"gold","Silver":"silver","Bonds":"bond","FD / RD":"debt","PPF / NPS":"ppf","IPO":"ipo","Other investment":"eq"};
const K2CAT={eq:"Mutual fund SIP",mid:"Mutual fund SIP",debt:"FD / RD",ppf:"PPF / NPS",bond:"Bonds",gold:"Gold",silver:"Silver",ipo:"Stocks",liq:"FD / RD"};
const VOL={eq:.18,mid:.25,debt:.02,ppf:0,bond:.03,gold:.15,silver:.28,ipo:.35,liq:.01};
const CAN_FETCH=()=>!HAS_CLAUDE&&navigator.onLine;
const TOOLS=[["tm","🕰️","SIP Time Machine","Past + 10,000 futures"],["scan","🔎","Fund Scanner","Rank Direct-Growth funds"],["deploy","💼","Lumpsum Deploy","Got ₹? Where & how"],["hold","📂","My Holdings","What you own"],
  ["rebal","⚖️","Rebalance","Back to plan, tax-aware"],["orders","🛡️","Orders & Guard","Check → yes → do"],["tax","🧾","Tax & Harvest","LTCG ₹1.25L tax-free"],["ipo","🚀","IPO Check","RHP report card"]];
let tool=null;
function openTool(t){ tool=t; const el=$("#toolBody"); if(el) el.dataset.cur=""; showTab("tool"); }
function toolHead(title,sub){ return `<div class="back"><button data-tab="grow">‹</button><div><h2>${title}</h2>${sub?`<div class="hint" style="margin-top:2px">${sub}</div>`:""}</div></div>`; }
function renderToolkit(){ const el=$("#toolkit"); if(!el) return; const no=S.orders||[]; const pend=no.filter(o=>!o.done).length;
  el.innerHTML=TOOLS.map(([k,ic,t,s])=>`<button class="tile" data-tool="${k}" style="padding:12px 4px"><span class="e">${ic}</span><b style="font-size:11.5px">${t}</b><span class="mute" style="font-size:10px;font-weight:600">${k==="orders"&&pend?pend+" pending":s}</span></button>`).join(""); }
document.addEventListener("click",ev=>{ const b=ev.target.closest("[data-tool]"); if(b&&!b.closest(".sheet")) openTool(b.dataset.tool); });

/* ---- holdings ---- */
const isLiq=e=>/liquid|emergency|sweep/i.test(e.note||"");
function liqInvested(){ return entries.filter(e=>e.type==="invest"&&isLiq(e)).reduce((a,e)=>a+(+e.amount||0),0); }
function efHave(){ return position().liquid+liqInvested(); }
function holdings(){ if(S.holdings&&S.holdings.length) return S.holdings.map(h=>({...h,value:+h.value||0}));
  const ratio={}; portfolio().rows.forEach(r=>ratio[r.c]=r.inv?r.value/r.inv:1); const by={};
  entries.filter(e=>e.type==="invest").forEach(e=>{ const k=isLiq(e)?"liq":CAT2K[e.category]||"eq"; by[k]=(by[k]||0)+(+e.amount||0)*(ratio[e.category]||1); });
  const liq=Math.max(0,position().liquid); const out=Object.entries(by).map(([k,v])=>({id:"auto-"+k,name:AC_LABEL[k]+" (from entries)",k,value:Math.round(v),auto:true}));
  if(liq) out.push({id:"auto-cash",name:"Cash + bank",k:"liq",value:Math.round(liq),auto:true}); return out; }
function targets(){ const t={}; ALLOC[S.risk||"bal"].forEach(([n,k,p])=>t[k]=(t[k]||0)+p/100); return t; }

/* ---- guard (port of lekka-guard) ---- */
const RISKY=new Set(["mid","ipo","silver"]);
function guardCheck(o,run){ const B=[],W=[],st=monthStats(),amt=+o.amount||0,k=o.k;
  if(amt<=0) B.push("amount must be positive");
  if(/f&?o|futures|options|intraday|margin|mtf|crypto/i.test((o.kind||"")+" "+(o.label||""))) B.push("F&O / intraday / margin / crypto are switched off — they lose most individual investors money");
  if(o.plan==="regular") B.push("Regular plan: commission eats ~0.5–1.5% a year. Use the Direct plan");
  if(/tip|telegram|whatsapp|\bnfo\b|gmp/i.test((o.label||"")+" "+(o.source||""))) B.push("tip / NFO / GMP — no research, no money");
  if(o.er!=null&&+o.er>1) B.push(`expense ratio ${o.er}% > 1% limit`);
  const exp=st.monthlySpend, have=efHave(), cover=exp?have/exp:null, need=exp*st.efMult;
  if(!["liq","debt","ppf","bond","payoff"].includes(k)&&o.kind!=="sell"){
    if(cover!=null&&cover<3&&RISKY.has(k)) B.push(`emergency fund covers only ${cover.toFixed(1)} months (need ≥3 before risky assets)`);
    else if(cover!=null&&have<need) W.push(`emergency fund ${kfmt(have)} of ${kfmt(need)} — keep filling it`);
    if(+S.debt>0) (RISKY.has(k)?B:W).push(`high-interest debt ${kfmt(+S.debt)} open — paying it is a guaranteed 14–45% return`);
    if(S.hi!=="yes"&&["eq","mid","ipo"].includes(k)) W.push("no health insurance — a hospital bill could force you to sell at a loss"); }
  const H=holdings(),tot=H.reduce((a,b)=>a+b.value,0)+run.total+amt;
  if(k==="ipo"&&tot>50000){ const same=H.filter(h=>h.name.toLowerCase()===String(o.label).toLowerCase()).reduce((a,b)=>a+b.value,0)+(run.names[String(o.label).toLowerCase()]||0)+amt;
    if(same/tot>.05) B.push(`${o.label} would be ${(same/tot*100).toFixed(1)}% of portfolio (limit 5%)`);
    const bucket=H.filter(h=>h.k==="ipo").reduce((a,b)=>a+b.value,0)+run.ipo+amt; if(bucket/tot>.05) B.push(`stocks/IPO bucket would be ${(bucket/tot*100).toFixed(1)}% (limit 5%)`); }
  if(S.income&&run.total+amt>S.income*.5&&o.kind!=="sell") W.push("this month's new money > 50% of income — is the cash really there?");
  return {B,W}; }
function guardAll(){ const run={total:0,ipo:0,names:{}}; return (S.orders||[]).map(o=>{ if(o.done) return {o,v:"DONE",B:[],W:[]}; const {B,W}=guardCheck(o,run);
  if(!B.length){ run.total+=+o.amount; if(o.k==="ipo") run.ipo+=+o.amount; run.names[String(o.label).toLowerCase()]=(run.names[String(o.label).toLowerCase()]||0)+ +o.amount; }
  return {o,v:B.length?"BLOCK":"PASS",B,W}; }); }
async function addOrders(list,src,replace){ S.orders=(replace?(S.orders||[]).filter(o=>o.done||o.src!==src):(S.orders||[])).concat(list.map(o=>({...o,id:uid("o"),src,created:ymd(new Date())}))); await saveS(); }
const STEPS={sip:["Open your broker / fund app (Groww, Zerodha Coin, Kuvera or the AMC app).","Search “{label}” → choose <b>Direct · Growth</b> (not Regular, not IDCW).","Check expense ratio and fund age ≥ 3 years.","SIP → {amount} → date {day} of every month → set UPI AutoPay / e-mandate.","Come back and tap <b>Done</b> — Lekka records it as an investment."],
  lumpsum:["Broker / fund app → “{label}” → Direct · Growth → one-time {amount}.","Pay from bank (never credit card).","Tap <b>Done</b>."],
  stp:["Put {amount} in a liquid fund of the same fund house.","Set STP {per} / month for {months} months into “{label}”.","Tap <b>Done</b>."],
  ipo:["Broker app or bank ASBA → IPO → “{label}”.","Bid at cut-off ≤ {amount} via UPI mandate from your own account.","Tap <b>Done</b> (if not allotted, delete the invest entry later)."],
  stock:["Broker app → “{label}” (NSE) → <b>Delivery/CNC</b> only, limit order ≤ {amount}.","Write one line on why you bought it in the note.","Tap <b>Done</b>."],
  sell:["Fund / broker app → “{label}” → Redeem {amount}.","Sell units held > 12 months first (lower tax). Money arrives in 1–3 days.","Tap <b>Done</b>, then record the money received as Income → Other income."],
  payoff:["Pay {amount} extra toward the highest-interest card / loan principal.","Tap <b>Done</b>."]};

/* ---- maths ---- */
function quant(a,q){ const s=[...a].sort((x,y)=>x-y); if(!s.length) return 0; const i=(s.length-1)*q,lo=Math.floor(i),hi=Math.min(lo+1,s.length-1); return s[lo]+(s[hi]-s[lo])*(i-lo); }
function rng(seed){ let s=seed>>>0||19; return ()=>{ s^=s<<13; s>>>=0; s^=s>>17; s^=s<<5; s>>>=0; return s/4294967296; }; }
function gauss(r){ let u=0,v=0; while(!u) u=r(); while(!v) v=r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function xirrJS(flows){ if(!flows.length) return null; const t0=flows[0][0]; const npv=r=>flows.reduce((a,[d,v])=>a+v/Math.pow(1+r,(d-t0)/31557600000),0);
  let lo=-.95,hi=5; if(npv(lo)*npv(hi)>0) return null; for(let i=0;i<120;i++){ const m=(lo+hi)/2; if(npv(lo)*npv(m)<=0) hi=m; else lo=m; } return (lo+hi)/2; }
function monthEnds(pts){ const m=new Map(); pts.forEach(([d,v])=>m.set(d.getFullYear()*12+d.getMonth(),[d,v])); return [...m.keys()].sort((a,b)=>a-b).map(k=>m.get(k)); }
function sipOn(mp,amt,step){ let u=0,inv=0,a=amt; const fl=[]; for(let i=0;i<mp.length-1;i++){ if(i&&i%12===0) a*=1+step; u+=a/mp[i][1]; inv+=a; fl.push([mp[i][0],-a]); } const val=u*mp[mp.length-1][1]; fl.push([mp[mp.length-1][0],val]); return {inv,val,x:xirrJS(fl)}; }
function fdVal(amt,months,rate,step){ let v=0,a=amt; for(let m=0;m<months;m++){ if(m&&m%12===0) a*=1+step; v=v*(1+rate/12)+a; } return v*(1+rate/12); }
async function mfHistory(code){ const r=await fetch("https://api.mfapi.in/mf/"+encodeURIComponent(code)); if(!r.ok) throw new Error("mfapi "+r.status); const d=await r.json();
  const pts=(d.data||[]).map(x=>{ const [dd,mm,yy]=x.date.split("-"); return [new Date(+yy,+mm-1,+dd),+x.nav]; }).filter(p=>p[1]>0).sort((a,b)=>a[0]-b[0]); return {meta:d.meta||{},pts}; }

/* ---- TIME MACHINE ---- */
const TM={amt:10000,yrs:15,step:10,fd:7,mode:"plan",code:""};
function tmModel(){ const p=plan(); let mu,sig,label;
  if(TM.mode==="plan"){ const rows=p.rows.filter(r=>r.p); const w=rows.map(r=>r.p/100); mu=rows.reduce((a,r)=>a+RET[r.k][1]/100*r.p/100,0);
    let v=0; rows.forEach((a,i)=>rows.forEach((b,j)=>{ v+=w[i]*w[j]*VOL[a.k]*VOL[b.k]*(i===j?1:.3); })); sig=Math.sqrt(v); label="Your plan mix ("+({safe:"Conservative",bal:"Balanced",agg:"Aggressive"})[S.risk||"bal"]+")"; }
  else { mu=RET[TM.mode][1]/100; sig=VOL[TM.mode]; label=AC_LABEL[TM.mode]; }
  return {mu,sig,label}; }
function simulate(mr,months,amt,step,replays,seed){ const r=rng(seed),fin=[],fan=[]; for(let y=0;y<=months/12;y++) fan.push([]);
  for(let n=0;n<replays;n++){ let v=0,a=amt; for(let m=0;m<months;m++){ if(m&&m%12===0) a*=1+step; v=(v+a)*(1+mr(r)); if((m+1)%12===0) fan[(m+1)/12].push(v); } fin.push(v); }
  return {fin,fan:fan.map(f=>f.length?[quant(f,.1),quant(f,.5),quant(f,.9)]:[0,0,0])}; }
function tmRun(hist){ const months=TM.yrs*12,step=TM.step/100,inv=(()=>{ let s=0,a=TM.amt; for(let m=0;m<months;m++){ if(m&&m%12===0) a*=1+step; s+=a; } return s; })(),fd=fdVal(TM.amt,months,TM.fd/100,step);
  let sim,label,histStats=null,crash;
  if(hist){ const mp=monthEnds(hist.pts); const rets=[]; for(let i=1;i<mp.length;i++) rets.push(mp[i][1]/mp[i-1][1]-1); label=hist.meta.scheme_name||TM.code;
    const n=Math.min(months,mp.length-2), xs=[]; for(let s=0;s+n<mp.length;s++){ const x=sipOn(mp.slice(s,s+n+1),TM.amt,step).x; if(x!=null) xs.push(x); }
    histStats={windows:xs.length,yrs:Math.round(n/12),worst:Math.min(...xs),p10:quant(xs,.1),med:quant(xs,.5),best:Math.max(...xs),beat:xs.filter(x=>x>TM.fd/100).length/xs.length,from:mp[0][0],to:mp[mp.length-1][0]};
    let blk=null,pos=0; sim=simulate(r=>{ if(!blk||pos>=12){ blk=Math.floor(r()*Math.max(1,rets.length-12)); pos=0; } return rets[blk+pos++]||0; },months,TM.amt,step,10000,19); }
  else { const {mu,sig,label:l}=tmModel(); label=l; const mm=Math.log(1+mu)/12-sig*sig/24, ms=sig/Math.sqrt(12);
    const crashP=sig>.1?.012:0; sim=simulate(r=>{ let x=Math.exp(mm+ms*gauss(r))-1; if(crashP&&r()<crashP) x-=.10; else if(crashP) x+=.10*crashP/(1-crashP); return x; },months,TM.amt,step,10000,19); }
  // crash lesson: a −35% fall over 12 months starting year 3, recovering over 24 months, base return otherwise
  { const base=Math.pow(1+(hist?0.11:tmModel().mu),1/12)-1; const path=[]; for(let m=0;m<months;m++){ path.push(m>=24&&m<36?Math.pow(.65,1/12)-1:m>=36&&m<60?Math.pow(1/.65,1/24)-1+base:base); }
    const go=(skip)=>{ let v=0,a=TM.amt,i=0; for(let m=0;m<months;m++){ if(m&&m%12===0) a*=1+step; if(!(skip&&m>=36&&m<48)){ v+=a; i+=a; } v*=1+path[m]; } return {v,i}; };
    crash={kept:go(false),stopped:go(true)}; }
  const fin=sim.fin; return {label,inv,fd,p5:quant(fin,.05),p25:quant(fin,.25),p50:quant(fin,.5),p75:quant(fin,.75),p95:quant(fin,.95),loss:fin.filter(f=>f<inv).length/fin.length,beat:fin.filter(f=>f>fd).length/fin.length,fan:sim.fan,hist:histStats,crash}; }
function tmChart(R){ const W=340,H=160,pb=18,pt=12,n=R.fan.length-1,mx=Math.max(1,...R.fan.map(f=>f[2]))*1.05,X=i=>i/n*W,Y=v=>H-pb-(H-pb-pt)*v/mx;
  const line=k=>R.fan.map((f,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(f[k]).toFixed(1)).join("");
  const band=R.fan.map((f,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(f[2]).toFixed(1)).join("")+[...R.fan].reverse().map((f,i)=>"L"+X(n-i).toFixed(1)+","+Y(f[0]).toFixed(1)).join("")+"Z";
  let s=`<line x1="0" y1="${H-pb}" x2="${W}" y2="${H-pb}" stroke="#ebe8e1"/><path d="${band}" fill="#12715b" opacity=".12"/><path d="${line(1)}" fill="none" stroke="#12715b" stroke-width="2.6"/><path d="${line(0)}" fill="none" stroke="#e4572e" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  for(let y=0;y<=n;y+=5) s+=`<text x="${Math.min(W-8,Math.max(8,X(y)))}" y="${H-4}" text-anchor="middle" font-size="9" font-weight="600" fill="#717a74" font-family="Manrope,system-ui">${y?y+"y":"now"}</text>`;
  return s+`<text x="${W-2}" y="${Y(R.fan[n][1])-5}" text-anchor="end" font-size="10" font-weight="800" fill="#12715b" font-family="Manrope,system-ui">${kfmt(R.fan[n][1])}</text>`; }
async function renderTM(){ const b=$("#toolBody");
  b.innerHTML=toolHead("🕰️ SIP Time Machine","Replay before you commit a rupee")+`<div class="card">
    <div class="frow" style="margin-top:0"><input class="fin" id="tmAmt" type="number" value="${TM.amt}" placeholder="₹/month"><input class="fin" id="tmYrs" type="number" value="${TM.yrs}" placeholder="years" style="max-width:80px"><input class="fin" id="tmStep" type="number" value="${TM.step}" placeholder="step-up %" style="max-width:90px"></div>
    <div class="hint" style="margin-top:4px">₹ per month · years · yearly SIP increase %</div>
    <div class="lbl2">Simulate</div><div class="chips" id="tmMode">${[["plan","My plan mix"],["eq","Nifty / large"],["mid","Mid-cap"],["gold","Gold"],["silver","Silver"],["debt","Debt / FD"],["fund","A real fund"]].map(([k,l])=>`<button class="chip ${TM.mode===k?"on":""}" data-m="${k}">${l}</button>`).join("")}</div>
    ${TM.mode==="fund"?`<div class="frow"><input class="fin" id="tmCode" placeholder="AMFI scheme code e.g. 120716" value="${esc(TM.code)}"></div><div class="hint">${CAN_FETCH()?"Uses the fund's real NAV history from mfapi.in (AMFI). Find codes with the Fund Scanner.":"Real fund history needs your installed Lekka app with internet. Inside Claude the page can't reach mfapi.in — pick a model above."}</div>`:""}
    <button class="btn pri" id="tmGo">Run 10,000 futures</button></div><div id="tmOut"></div>`;
  $("#tmMode").onclick=ev=>{ const x=ev.target.closest("button"); if(!x) return; tmRead(); TM.mode=x.dataset.m; renderTM(); };
  $("#tmGo").onclick=async()=>{ tmRead(); const out=$("#tmOut"); out.innerHTML=`<div class="card"><div class="empty">Running…</div></div>`; await new Promise(r=>setTimeout(r,30));
    let hist=null; if(TM.mode==="fund"){ if(!CAN_FETCH()){ out.innerHTML=`<div class="card"><div class="empty">Needs internet in your installed app.</div></div>`; return; } try{ hist=await mfHistory(TM.code); if(hist.pts.length<500) throw new Error("not enough history"); }catch(e){ out.innerHTML=`<div class="card"><div class="empty">Couldn't load fund ${esc(TM.code)}: ${esc(e.message)}</div></div>`; return; } }
    const R=tmRun(hist); const v=R.beat>=.8?"Strongly favours the SIP":R.beat>=.6?"Leans toward the SIP":R.beat>=.45?"Close to a coin flip vs FD":"FD-like options look safer";
    out.innerHTML=`<div class="card"><div class="ttl"><h3>${esc(R.label)}</h3><span class="s">${hist?"real history + bootstrap":"model, 10,000 paths"}</span></div>
      <svg class="chart" viewBox="0 0 340 160" preserveAspectRatio="none">${tmChart(R)}</svg><div class="hint">Green = typical · red dashed = bad case (10th pct) · band = 10th–90th</div>
      <table class="t" style="margin-top:8px"><tr><td>You invest</td><td class="r num"><b>${kfmt(R.inv)}</b></td></tr><tr><td>FD at ${TM.fd}%</td><td class="r num">${kfmt(R.fd)}</td></tr>
      <tr><td>Bad (5th pct)</td><td class="r num" style="color:#c2401b">${kfmt(R.p5)}</td></tr><tr><td>Weak (25th)</td><td class="r num">${kfmt(R.p25)}</td></tr><tr><td><b>Typical</b></td><td class="r num"><b style="color:var(--em)">${kfmt(R.p50)}</b></td></tr>
      <tr><td>Strong (75th)</td><td class="r num">${kfmt(R.p75)}</td></tr><tr><td>Great (95th)</td><td class="r num">${kfmt(R.p95)}</td></tr></table>
      <div class="verdict" style="background:${R.beat>=.6?"var(--em-soft)":"var(--gold-soft)"}"><div class="h" style="font-size:17px;color:${R.beat>=.6?"var(--em)":"#8a6114"}">${v}</div>
      <div class="te">${Math.round(R.beat*100)}% of futures beat a ${TM.fd}% FD · ${Math.round(R.loss*100)}% end below what you put in.</div></div></div>
      ${R.hist?`<div class="card"><div class="ttl"><h3>What really happened</h3><span class="s">${R.hist.windows} × ${R.hist.yrs}-yr SIPs</span></div><table class="t">
        <tr><td>Worst</td><td class="r num">${(R.hist.worst*100).toFixed(1)}%</td></tr><tr><td>Bad (10th)</td><td class="r num">${(R.hist.p10*100).toFixed(1)}%</td></tr><tr><td>Typical</td><td class="r num"><b>${(R.hist.med*100).toFixed(1)}%</b></td></tr>
        <tr><td>Best</td><td class="r num">${(R.hist.best*100).toFixed(1)}%</td></tr><tr><td>Beat FD</td><td class="r num">${Math.round(R.hist.beat*100)}% of start months</td></tr></table>
        <div class="hint">XIRR a year · data ${R.hist.from.toLocaleDateString("en-IN",{month:"short",year:"numeric"})} → ${R.hist.to.toLocaleDateString("en-IN",{month:"short",year:"numeric"})}</div></div>`:""}
      <div class="card"><div class="ttl"><h3>The crash lesson</h3><span class="s">−35% fall in year 3</span></div>
        <table class="t"><tr><th></th><th class="r">Invested</th><th class="r">Final value</th></tr><tr><td><b>Kept SIP going</b></td><td class="r num">${kfmt(R.crash.kept.i)}</td><td class="r num"><b style="color:var(--em)">${kfmt(R.crash.kept.v)}</b></td></tr>
        <tr><td>Stopped 12 months at the bottom</td><td class="r num">${kfmt(R.crash.stopped.i)}</td><td class="r num" style="color:#c2401b">${kfmt(R.crash.stopped.v)}</td></tr></table>
        <div class="hint" style="margin-top:6px">Stopping saved ${kfmt(R.crash.kept.i-R.crash.stopped.i)} of SIPs but cost ${kfmt(R.crash.kept.v-R.crash.stopped.v-(R.crash.kept.i-R.crash.stopped.i))} extra in final value — the cheapest units are bought in the worst months.</div></div>
      <div class="disc">${hist?"Built from this fund's own past monthly returns (12-month blocks).":"Model: long-run return and volatility assumptions per asset class with occasional crash months."} Not a prediction. Not SEBI-registered advice.</div>`; }; }
function tmRead(){ const n=id=>+($(id)||{}).value||0; TM.amt=n("#tmAmt")||TM.amt; TM.yrs=Math.min(40,Math.max(1,n("#tmYrs")||TM.yrs)); TM.step=Math.max(0,n("#tmStep")); const c=$("#tmCode"); if(c) TM.code=c.value.trim(); }

/* ---- FUND SCANNER ---- */
const SC={q:"nifty 50 index",rows:null};
async function renderScan(){ const b=$("#toolBody");
  b.innerHTML=toolHead("🔎 Fund Scanner","Direct · Growth funds ranked for long-term SIPs")+`<div class="card"><div class="typer" style="margin-top:0"><input id="scQ" value="${esc(SC.q)}" placeholder="e.g. nifty 50 index, flexi cap, gold etf fund"><button id="scGo">Scan</button></div>
    <div class="chips" style="margin-top:10px">${["nifty 50 index","nifty next 50 index","flexi cap","midcap 150 index","gold","short duration","liquid"].map(q=>`<button class="chip" data-q="${q}">${q}</button>`).join("")}</div>
    <div class="hint" style="margin-top:8px">${CAN_FETCH()?"Live data: mfapi.in (AMFI NAVs).":"Needs your installed Lekka app with internet — inside Claude the page can't reach mfapi.in."} Score = consistency 35 · typical 3-yr 25 · worst 3-yr 15 · max fall 15 · volatility 10.</div></div><div id="scOut"></div>`;
  $$("#toolBody [data-q]").forEach(x=>x.onclick=()=>{ $("#scQ").value=x.dataset.q; scan(); }); $("#scGo").onclick=scan; if(SC.rows) showScan(); }
async function scan(){ SC.q=$("#scQ").value.trim(); const out=$("#scOut"); if(!CAN_FETCH()){ out.innerHTML=`<div class="card"><div class="empty">Open your installed Lekka app (online) to scan live funds.</div></div>`; return; }
  out.innerHTML=`<div class="card"><div class="empty" id="scProg">Searching…</div></div>`;
  try{ const hits=await fetch("https://api.mfapi.in/mf/search?q="+encodeURIComponent(SC.q)).then(r=>r.json());
    const keep=hits.filter(h=>/direct/i.test(h.schemeName)&&/growth/i.test(h.schemeName)&&!/idcw|dividend|regular|bonus|payout|segregated/i.test(h.schemeName)).slice(0,12);
    if(!keep.length){ out.innerHTML=`<div class="card"><div class="empty">No Direct-Growth funds found.</div></div>`; return; }
    const rows=[]; for(const [i,h] of keep.entries()){ $("#scProg").textContent=`Reading ${i+1}/${keep.length}: ${h.schemeName.slice(0,40)}…`;
      try{ const {meta,pts}=await mfHistory(h.schemeCode); if(pts.length<300) continue; const mp=monthEnds(pts); const r3=[]; for(let s=0;s+36<mp.length;s++) r3.push(Math.pow(mp[s+36][1]/mp[s][1],1/3)-1);
        let peak=0,mdd=0; pts.forEach(([,v])=>{ if(v>peak) peak=v; mdd=Math.min(mdd,v/peak-1); }); const mr=[]; for(let s=1;s<mp.length;s++) mr.push(mp[s][1]/mp[s-1][1]-1);
        const mu=mr.reduce((a,b)=>a+b,0)/mr.length, vol=Math.sqrt(mr.reduce((a,b)=>a+(b-mu)**2,0)/(mr.length-1)*12);
        const cg=y=>{ const e=pts[pts.length-1],t=new Date(e[0]-y*31557600000),p=pts.filter(x=>x[0]<=t).pop(); return p?Math.pow(e[1]/p[1],1/y)-1:null; };
        rows.push({code:h.schemeCode,name:meta.scheme_name||h.schemeName,age:(pts[pts.length-1][0]-pts[0][0])/31557600000,med:r3.length?quant(r3,.5):null,min:r3.length?Math.min(...r3):null,gt10:r3.length?r3.filter(x=>x>.1).length/r3.length:null,mdd,vol,c5:cg(5)}); }catch(e){} }
    const rk=(key,hi)=>{ const v=rows.map(r=>r[key]).filter(x=>x!=null); rows.forEach(r=>{ r["_"+key]=r[key]==null||v.length<2?.5:(hi?v.filter(x=>x<r[key]).length:v.filter(x=>x>r[key]).length)/(v.length-1); }); };
    rk("gt10",1); rk("med",1); rk("min",1); rk("mdd",1); rk("vol",0);
    rows.forEach(r=>{ r.score=Math.round(100*(.35*r._gt10+.25*r._med+.15*r._min+.15*r._mdd+.1*r._vol)); r.flags=[r.age<3?"young fund":"",r.mdd<-.4?"fell >40% once":""].filter(Boolean); });
    SC.rows=rows.sort((a,b)=>b.score-a.score); showScan(); }catch(e){ out.innerHTML=`<div class="card"><div class="empty">Scan failed: ${esc(e.message)}</div></div>`; } }
function showScan(){ const p=v=>v==null?"—":(v*100).toFixed(1)+"%"; $("#scOut").innerHTML=`<div class="card"><div class="ttl"><h3>${SC.rows.length} funds</h3><span class="s">tap one to backtest</span></div>`+SC.rows.map((r,i)=>`<div class="acct" data-scode="${esc(r.code)}" style="cursor:pointer">
  <div class="ic" style="background:${i===0?"var(--em-soft)":"var(--soft)"};font-weight:800;font-size:14px">${r.score}</div><div class="mid"><div class="t" style="font-size:13px;white-space:normal">${esc(r.name)}</div>
  <div class="d">3y typical ${p(r.med)} · >10% ${r.gt10==null?"—":Math.round(r.gt10*100)+"%"} of time · worst 3y ${p(r.min)} · max fall ${p(r.mdd)} · ${r.age.toFixed(0)}y old${r.flags.length?" · ⚠ "+r.flags.join(", "):""}</div></div></div>`).join("")+`<div class="hint" style="margin-top:8px">Check on the factsheet before investing: expense ratio (index &lt; 0.3%, active &lt; 1%), AUM, manager tenure.</div></div>`;
  $$("#scOut [data-scode]").forEach(x=>x.onclick=()=>{ TM.mode="fund"; TM.code=x.dataset.scode; openTool("tm"); }); }

/* ---- LUMPSUM DEPLOY ---- */
function renderDeploy(){ const b=$("#toolBody"); const st=monthStats(),m=M(),f=m.f&&m.f.nifty,off=f&&f.offHighPct!=null?f.offHighPct/100:null;
  b.innerHTML=toolHead("💼 Lumpsum Deploy","Client payment, bonus, FD maturity — where and how")+`<div class="card"><div class="amtbox"><span>₹</span><input id="dpAmt" type="number" inputmode="numeric" placeholder="0"></div>
    <input class="fin" id="dpInto" style="width:100%" value="Nifty 50 index fund"><button class="btn pri" id="dpGo">Make the plan</button>
    <div class="hint" style="margin-top:8px">Nifty now: ${off==null?"no live data — assuming a normal market":(off*100).toFixed(1)+"% from its 1-year high"}.</div></div><div id="dpOut"></div>`;
  $("#dpGo").onclick=()=>{ let left=+$("#dpAmt").value; const into=$("#dpInto").value.trim()||"Nifty 50 index fund"; if(!left){ toast("Enter amount"); return; } const tot=left, steps=[], orders=[];
    const gap=Math.max(0,st.efTarget-efHave()); if(gap>0){ const x=Math.min(left,gap); left-=x; steps.push(["Emergency fund → liquid fund / sweep FD",x,`fills your ${st.efMult}-month cushion`]); orders.push({kind:"lumpsum",k:"liq",label:"Liquid fund (emergency)",amount:Math.round(x),plan:"direct"}); }
    if(+S.debt>0&&left>0){ const x=Math.min(left,+S.debt); left-=x; steps.push(["Clear high-interest debt",x,"guaranteed 14–45% saving"]); orders.push({kind:"payoff",k:"payoff",label:"High-interest debt",amount:Math.round(x)}); }
    if(left>0){ const [nowF,mo,why]=off!=null&&off<=-.2?[.6,3,"Market ≥20% below its high: 60% now, rest over 3 months."]:off!=null&&off<=-.1?[.4,4,"Market in a 10–20% correction: 40% now, rest over 4 months."]:[.25,6,"Normal market: 25% now, rest over 6 months via STP."];
      const now=Math.round(left*nowF),stp=Math.round(left-now); steps.push([`Invest now → ${into}`,now,why]); steps.push([`Liquid fund → STP into ${into}`,stp,`${inr(stp/mo)}/month × ${mo} months`]);
      orders.push({kind:"lumpsum",k:"eq",label:into,amount:now,plan:"direct"}); orders.push({kind:"stp",k:"eq",label:into,amount:stp,months:mo,plan:"direct"}); }
    $("#dpOut").innerHTML=`<div class="card"><div class="ttl"><h3>${inr(tot)} plan</h3></div>${steps.map(([s,x,w],i)=>`<div class="step"><div class="n" style="background:var(--em-soft);color:var(--em)">${i+1}</div><div class="b"><b>${s}</b> · ${inr(x)}<div class="s">${w}</div></div></div>`).join("")}
      <div class="hint">Never hold cash waiting for a crash — the STP only smooths the entry.</div><button class="btn gold" id="dpOrders">Send to Orders & Guard →</button></div>`;
    $("#dpOrders").onclick=async()=>{ await addOrders(orders,"deploy",true); openTool("orders"); }; }; }

/* ---- HOLDINGS ---- */
function renderHold(){ const b=$("#toolBody"),H=holdings(),tot=H.reduce((a,x)=>a+x.value,0),auto=!(S.holdings&&S.holdings.length);
  b.innerHTML=toolHead("📂 My Holdings",auto?"Auto-built from your Invest entries — add real holdings for accuracy":"Your holdings list")+`<div class="card"><div class="ttl"><h3>${kfmt(tot)}</h3><a id="hAdd">+ Add holding</a></div>
    ${H.map(h=>`<div class="acct"><div class="ic" style="background:var(--soft);font-size:11px;font-weight:800">${Math.round(h.value/(tot||1)*100)}%</div><div class="mid"><div class="t" style="font-size:13.5px">${esc(h.name)}</div><div class="d">${AC_LABEL[h.k]||h.k}${h.units?` · ${h.units} units`:""}${h.code?` · code ${esc(h.code)}`:""}${h.bought?` · since ${h.bought}`:""}</div></div><div><div class="v num">${inr(h.value)}</div>${h.auto?"":`<div style="text-align:right;margin-top:4px"><button class="mini" data-hedit="${h.id}">Edit</button></div>`}</div></div>`).join("")||`<div class="empty">Nothing yet.</div>`}
    ${CAN_FETCH()&&!auto&&H.some(h=>h.code&&h.units)?`<button class="btn" id="hRef">↻ Update values from latest NAV</button>`:""}</div>`;
  $("#hAdd").onclick=()=>holdModal(null); $$("#toolBody [data-hedit]").forEach(x=>x.onclick=()=>holdModal(S.holdings.find(h=>h.id===x.dataset.hedit)));
  const rf=$("#hRef"); if(rf) rf.onclick=async()=>{ toast("Updating…"); for(const h of S.holdings){ if(h.code&&h.units){ try{ const {pts}=await mfHistory(h.code); h.value=Math.round(pts[pts.length-1][1]*h.units); }catch(e){} } } await saveS(); renderHold(); toast("Updated"); }; }
function holdModal(h){ const n=!h; h=h||{name:"",k:"eq",value:"",units:"",code:"",bought:""};
  modal(`<div class="grab"></div><h3>${n?"Add holding":"Edit holding"}</h3><input class="fin" id="hN" style="width:100%;margin-top:10px" placeholder="Name (e.g. UTI Nifty 50 Index Direct)" value="${esc(h.name)}">
    <div class="lbl2">Type</div><div class="chips" id="hK">${Object.entries(AC_LABEL).map(([k,l])=>`<button class="chip ${k===h.k?"on":""}" data-k="${k}">${l}</button>`).join("")}</div>
    <div class="frow"><input class="fin" id="hV" type="number" placeholder="Current value ₹" value="${h.value}"><input class="fin" id="hU" type="number" placeholder="Units (optional)" value="${h.units||""}"></div>
    <div class="frow"><input class="fin" id="hC" placeholder="AMFI code (optional)" value="${esc(h.code||"")}"><input class="fin" id="hB" type="date" value="${h.bought||""}"></div>
    <button class="btn pri" id="hGo">Save</button>${n?"":`<button class="btn dan" id="hDel">Remove</button>`}`);
  let k=h.k; $("#hK").onclick=ev=>{ const x=ev.target.closest("button"); if(!x) return; k=x.dataset.k; $$("#hK .chip").forEach(c=>c.classList.toggle("on",c===x)); };
  $("#hGo").onclick=async()=>{ const o={id:h.id||uid("h"),name:$("#hN").value.trim()||AC_LABEL[k],k,value:+$("#hV").value||0,units:+$("#hU").value||undefined,code:$("#hC").value.trim()||undefined,bought:$("#hB").value||undefined};
    S.holdings=(S.holdings||[]).filter(x=>x.id!==o.id).concat([o]); closeSheet("#modal"); await saveS(); renderHold(); };
  const d=$("#hDel"); if(d) d.onclick=async()=>{ S.holdings=S.holdings.filter(x=>x.id!==h.id); closeSheet("#modal"); await saveS(); renderHold(); }; }

/* ---- REBALANCE ---- */
function renderRebal(){ const b=$("#toolBody"),H=holdings().filter(h=>h.k!=="liq"),tg=targets(),band=5,vals={}; H.forEach(h=>vals[h.k]=(vals[h.k]||0)+h.value);
  const tot=Object.values(vals).reduce((a,v)=>a+v,0),p=plan(),nm=p.lt||0,after=tot+nm,keys=[...new Set([...Object.keys(tg),...Object.keys(vals)])];
  const rows=keys.map(k=>({k,v:vals[k]||0,now:tot?(vals[k]||0)/tot:0,t:tg[k]||0})); const gaps={}; rows.forEach(r=>gaps[r.k]=Math.max(0,r.t*after-r.v)); const g=Object.values(gaps).reduce((a,v)=>a+v,0);
  const buys=rows.filter(r=>gaps[r.k]>0&&g>0).map(r=>({k:r.k,amt:r500(nm*gaps[r.k]/g)})).filter(x=>x.amt>0);
  const sells=rows.map(r=>({k:r.k,over:after?r.v/after-r.t:0})).filter(x=>x.over*100>2*band).map(x=>({k:x.k,amt:Math.round(x.over*after),over:x.over}));
  const need=rows.some(r=>Math.abs(r.now-r.t)*100>band);
  b.innerHTML=toolHead("⚖️ Rebalance",`Profile: ${({safe:"Conservative",bal:"Balanced",agg:"Aggressive"})[S.risk||"bal"]} · band ±${band}% · this month's SIP ${inr(nm)}`)+`<div class="card">
    ${tot?`<table class="t"><tr><th>Class</th><th class="r">Value</th><th class="r">Now</th><th class="r">Target</th><th class="r">Drift</th></tr>${rows.map(r=>`<tr><td>${AC_LABEL[r.k]||r.k}</td><td class="r num">${kfmt(r.v)}</td><td class="r num">${(r.now*100).toFixed(0)}%</td><td class="r num">${(r.t*100).toFixed(0)}%</td><td class="r num" style="color:${Math.abs(r.now-r.t)*100>band?"#c2401b":"var(--mute)"};font-weight:800">${((r.now-r.t)*100>0?"+":"")+((r.now-r.t)*100).toFixed(0)}</td></tr>`).join("")}</table>`:`<div class="empty">Add investments first (Invest entries or Holdings).</div>`}</div>
    ${tot?`<div class="card"><div class="ttl"><h3>What to do</h3></div>${need?"":`<div class="step"><div class="n" style="background:var(--em-soft);color:var(--em)">✓</div><div class="b"><b>Within ±${band}% everywhere.</b><div class="s">Do nothing — that IS the plan.</div></div></div>`}
      ${buys.length?`<div class="step"><div class="n" style="background:var(--em-soft);color:var(--em)">1</div><div class="b"><b>Route this month's ${inr(nm)} to under-weight classes</b><div class="s">${buys.map(x=>`${AC_LABEL[x.k]} ${inr(x.amt)}`).join(" · ")}</div></div></div>`:""}
      ${sells.map(s=>`<div class="step"><div class="n" style="background:var(--exp-soft);color:#c2401b">!</div><div class="b"><b>Trim ${AC_LABEL[s.k]} by ${inr(s.amt)}</b><div class="s">${(s.over*100).toFixed(0)} points over target. Sell units held &gt; 12 months first; equity LTCG up to ₹1.25 lakh a year is tax-free — check 🧾 Tax.</div></div></div>`).join("")}
      ${buys.length||sells.length?`<button class="btn gold" id="rbOrders">Send to Orders & Guard →</button>`:""}<div class="hint" style="margin-top:6px">Rebalance on 1 May and 1 Nov, or when any class drifts past the band.</div></div>`:""}`;
  const ro=$("#rbOrders"); if(ro) ro.onclick=async()=>{ await addOrders(buys.map(x=>({kind:"lumpsum",k:x.k,label:"Top up "+AC_LABEL[x.k],amount:x.amt,plan:"direct"})).concat(sells.map(s=>({kind:"sell",k:s.k,label:"Trim "+AC_LABEL[s.k],amount:s.amt}))),"rebalance",true); openTool("orders"); }; }

/* ---- ORDERS & GUARD & TICKETS ---- */
function renderOrders(){ const b=$("#toolBody"),G=guardAll(),act=G.filter(x=>x.v!=="DONE"),done=G.filter(x=>x.v==="DONE");
  b.innerHTML=toolHead("🛡️ Orders & Guard","Every investment passes the guard, then needs your “yes”. You do it in your app — Lekka never trades.")+
   `<div class="two" style="margin-bottom:12px"><button class="btn" id="oPlan" style="margin:0">+ From my SIP plan</button><button class="btn" id="oNew" style="margin:0">+ Check an investment</button></div>`+
   (act.length?act.map(({o,v,B,W})=>{ const fmt=s=>s.replace("{label}",esc(o.label)).replace(/\{amount\}/g,inr(o.amount)).replace("{day}",5).replace("{per}",inr(o.amount/(o.months||6))).replace("{months}",o.months||6);
     const key=o.kind==="ipo"?"ipo":(o.k==="ipo"&&o.kind!=="sell")?"stock":o.k==="payoff"?"payoff":o.kind; const steps=STEPS[key]||STEPS.lumpsum;
     return `<div class="card"><div class="ttl"><h3 style="font-size:14px">${esc(o.label)} · ${inr(o.amount)}</h3><span class="tag" style="background:${v==="PASS"?"var(--em-soft)":"var(--exp-soft)"};color:${v==="PASS"?"var(--em)":"#b23c18"}">${v==="PASS"?(o.approved?"APPROVED":"PASS"):"BLOCK"}</span></div>
       <div class="hint">${esc(o.kind.toUpperCase())} · ${AC_LABEL[o.k]||esc(o.k)}${o.src?" · from "+esc(o.src):""}</div>
       ${B.map(x=>`<div class="ins"><div class="d" style="background:#fdeee8">✖</div><div class="tx">${esc(x)}</div></div>`).join("")}${W.map(x=>`<div class="ins"><div class="d" style="background:#fff4dc">⚠</div><div class="tx">${esc(x)}</div></div>`).join("")}
       ${v==="PASS"?(o.approved?`<ol class="gd" style="padding-left:18px;margin-top:8px">${steps.map(s=>`<li>${fmt(s)}</li>`).join("")}</ol><div class="two"><button class="btn" data-oskip="${o.id}">Skip</button><button class="btn gold" data-odone="${o.id}">Done ✓</button></div>`
         :`<div class="typer"><input data-oyes="${o.id}" placeholder="Type “yes” to approve this one"><button data-oapp="${o.id}">Approve</button></div><button class="btn" data-oskip="${o.id}" style="margin-top:6px">Remove</button>`)
       :`<button class="btn" data-oskip="${o.id}">Remove</button>`}</div>`; }).join(""):`<div class="card"><div class="empty">No pending orders. Use the buttons above, Lumpsum Deploy or Rebalance.</div></div>`)+
   (done.length?`<div class="card"><div class="ttl"><h3>Done</h3></div>${done.slice(-10).reverse().map(({o})=>`<div class="acct"><div class="mid"><div class="t" style="font-size:13px">${esc(o.label)}</div><div class="d">${o.doneAt||""}</div></div><div class="v num" style="font-size:14px">${inr(o.amount)}</div></div>`).join("")}</div>`:"")+
   `<div class="disc">Guard rules: no F&O/intraday/margin/crypto · Direct plans only · no tips/NFOs/GMP · expense ratio ≤ 1% · risky assets only with ≥3 months emergency fund and no high-interest debt · single stock ≤ 5% · stocks/IPO bucket ≤ 5%.</div>`;
  $("#oPlan").onclick=async()=>{ const p=plan(); const L=[]; if(p.ef) L.push({kind:"sip",k:"liq",label:"Liquid fund (emergency fund)",amount:p.ef,plan:"direct"}); if(p.dp) L.push({kind:"payoff",k:"payoff",label:"High-interest debt payoff",amount:p.dp});
    p.rows.filter(r=>r.amt).forEach(r=>L.push({kind:"sip",k:r.k,label:r.n,amount:r.amt,plan:"direct"})); if(!L.length){ toast("Set income in ⚙️ Plan first"); return; } await addOrders(L,"plan",true); renderOrders(); };
  $("#oNew").onclick=()=>{ modal(`<div class="grab"></div><h3>Check an investment</h3><input class="fin" id="nL" style="width:100%;margin-top:10px" placeholder="What? e.g. XYZ Ltd IPO / Some Smallcap Fund"><div class="frow"><input class="fin" id="nA" type="number" placeholder="₹ amount"><input class="fin" id="nE" type="number" step="0.01" placeholder="Expense ratio % (funds)"></div>
    <div class="lbl2">Type</div><div class="chips" id="nK">${[["eq","Equity fund"],["mid","Mid/small fund"],["ipo","Stock / IPO"],["gold","Gold"],["silver","Silver"],["debt","Debt / FD"],["bond","Bond"]].map(([k,l],i)=>`<button class="chip ${i?"":"on"}" data-k="${k}">${l}</button>`).join("")}</div>
    <div class="lbl2">How</div><div class="chips" id="nH">${[["sip","Monthly SIP"],["lumpsum","One-time"],["ipo","IPO"]].map(([k,l],i)=>`<button class="chip ${i?"":"on"}" data-h="${k}">${l}</button>`).join("")}</div>
    <label class="chk" style="border:0"><input type="checkbox" id="nR"><span>It's a Regular plan / came from a tip</span></label><button class="btn pri" id="nGo">Check with Guard</button>`);
    let k="eq",h="sip"; $("#nK").onclick=ev=>{ const x=ev.target.closest("button"); if(!x) return; k=x.dataset.k; $$("#nK .chip").forEach(c=>c.classList.toggle("on",c===x)); }; $("#nH").onclick=ev=>{ const x=ev.target.closest("button"); if(!x) return; h=x.dataset.h; $$("#nH .chip").forEach(c=>c.classList.toggle("on",c===x)); };
    $("#nGo").onclick=async()=>{ const o={kind:h,k,label:$("#nL").value.trim()||"Investment",amount:+$("#nA").value||0,plan:$("#nR").checked?"regular":"direct",source:$("#nR").checked?"tip":undefined,er:$("#nE").value?+$("#nE").value:undefined}; if(!o.amount){ toast("Enter amount"); return; } closeSheet("#modal"); await addOrders([o],"manual",false); renderOrders(); }; };
  $$("#toolBody [data-oapp]").forEach(x=>x.onclick=async()=>{ const id=x.dataset.oapp,r=($(`[data-oyes="${id}"]`).value||"").trim().toLowerCase();
    if(/\?$/.test(r)||/\b(all|every|both)\b/.test(r)||!/^(yes|y|avunu|అవును)\b/.test(r)){ toast("Type “yes” (or avunu) for this one order"); return; }
    const o=S.orders.find(z=>z.id===id); o.approved=true; o.approvedAt=new Date().toISOString(); await saveS(); renderOrders(); });
  $$("#toolBody [data-oskip]").forEach(x=>x.onclick=async()=>{ S.orders=S.orders.filter(z=>z.id!==x.dataset.oskip); await saveS(); renderOrders(); });
  $$("#toolBody [data-odone]").forEach(x=>x.onclick=async()=>{ const o=S.orders.find(z=>z.id===x.dataset.odone); o.done=true; o.doneAt=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
    await saveS(); if(o.kind!=="sell"&&o.k!=="payoff") await addEntries([{date:ymd(new Date()),type:"invest",amount:+o.amount,category:K2CAT[o.k]||"Other investment",note:o.label,pay:"bank",acct:acctForPay("bank")}]);
    else if(o.k==="payoff") await addEntries([{date:ymd(new Date()),type:"expense",amount:+o.amount,category:"EMI / Loan",note:o.label,pay:"bank",acct:acctForPay("bank")}]);
    renderOrders(); toast(o.kind==="sell"?"Logged. Record the money received as Income.":"Done — recorded in Lekka"); }); }

/* ---- TAX & HARVEST ---- */
const LTD={equity:365,gold_etf:365,gold_fund:730,debt:null,other:730};
function txList(){ const fromEntries=entries.filter(e=>e.type==="invest"&&e.units&&e.price).map(e=>({date:e.date,name:(e.note||e.category).trim(),cls:e.category==="Gold"||e.category==="Silver"?"gold_etf":e.category==="FD / RD"||e.category==="Bonds"?"debt":"equity",type:"buy",units:+e.units,price:+e.price,src:"entry"}));
  return fromEntries.concat(S.tx||[]).sort((a,b)=>a.date.localeCompare(b.date)||(a.type==="buy"?-1:1)); }
function fifoJS(tx){ const lots={},real=[]; for(const t of tx){ const q=lots[t.name]=lots[t.name]||[]; if(t.type==="buy"){ q.push({...t}); continue; } let need=t.units;
  while(need>1e-9&&q.length){ const l=q[0],u=Math.min(need,l.units),days=(new Date(t.date)-new Date(l.date))/864e5,lim=LTD[l.cls]; real.push({name:t.name,cls:l.cls,fy:fyOf(t.date),gain:u*(t.price-l.price),term:lim!=null&&days>lim?"LT":"ST"}); l.units-=u; need-=u; if(l.units<=1e-9) q.shift(); } }
  return {lots,real}; }
function fyOf(d){ const x=new Date(d+"T00:00:00"),y=x.getMonth()>=3?x.getFullYear():x.getFullYear()-1; return y+"-"+String((y+1)%100).padStart(2,"0"); }
function renderTax(){ const b=$("#toolBody"),tx=txList(),{lots,real}=fifoJS(tx),fy=fyOf(ymd(new Date())),r=real.filter(x=>x.fy===fy);
  const eqL=r.filter(x=>x.cls==="equity"&&x.term==="LT").reduce((a,x)=>a+x.gain,0),eqS=r.filter(x=>x.cls==="equity"&&x.term==="ST").reduce((a,x)=>a+x.gain,0),oL=r.filter(x=>x.cls.startsWith("gold")&&x.term==="LT").reduce((a,x)=>a+x.gain,0),sl=r.filter(x=>x.cls==="debt"||(x.cls!=="equity"&&x.term==="ST")).reduce((a,x)=>a+x.gain,0);
  const slab=S.slab||30,taxv=(Math.max(0,eqL-125000)*.125+Math.max(0,eqS)*.2+Math.max(0,oL)*.125+Math.max(0,sl)*slab/100)*1.04,left=Math.max(0,125000-Math.max(0,eqL));
  const names=Object.keys(lots).filter(n=>lots[n].some(l=>l.units>1e-9));
  b.innerHTML=toolHead("🧾 Tax & Harvest",`Tax year ${fy} · Income-tax Act 2025 rates`)+`<div class="card"><table class="t">
    <tr><td>Equity LTCG (&gt;12 months)</td><td class="r num">${inr(eqL)}</td></tr><tr><td>Tax-free allowance left</td><td class="r num"><b style="color:var(--em)">${inr(left)}</b></td></tr>
    <tr><td>Equity STCG @20%</td><td class="r num">${inr(eqS)}</td></tr><tr><td>Gold/silver LTCG @12.5%</td><td class="r num">${inr(oL)}</td></tr><tr><td>Slab-rate gains (debt, short gold)</td><td class="r num">${inr(sl)}</td></tr>
    <tr><td><b>Estimated tax</b> <span class="mute">(incl. 4% cess, slab ${slab}%)</span></td><td class="r num"><b>${inr(taxv)}</b></td></tr></table></div>
    <div class="card"><div class="ttl"><h3>Harvest plan</h3><span class="s">book gains tax-free, buy back</span></div>
    ${names.length?names.map(n=>`<div class="field"><label style="font-size:13px">${esc(n)}<small>${lots[n].reduce((a,l)=>a+l.units,0).toFixed(2)} units · avg ${inr(lots[n].reduce((a,l)=>a+l.units*l.price,0)/lots[n].reduce((a,l)=>a+l.units,0))}</small></label><input data-hp="${esc(n)}" type="number" step="0.01" placeholder="today's NAV" value="${(S.navs||{})[n]||""}"></div>`).join("")+`<button class="btn pri" id="hvGo">Make harvest plan</button><div id="hvOut"></div>`
      :`<div class="empty">No lots with units yet. Add <b>units + NAV</b> when you record an Invest entry, or add trades below.</div>`}</div>
    <div class="card"><div class="ttl"><h3>Trades</h3><a id="txAdd">+ Add buy / sell</a></div>${tx.slice(-15).reverse().map(t=>`<div class="acct"><div class="mid"><div class="t" style="font-size:13px">${t.type==="buy"?"Buy":"Sell"} · ${esc(t.name)}</div><div class="d">${t.date} · ${t.units} @ ${t.price} · ${t.cls}${t.src?" · from entries":""}</div></div><div class="v num" style="font-size:14px">${inr(t.units*t.price)}</div></div>`).join("")||`<div class="empty">None</div>`}</div>
    <div class="disc">Equity LTCG 12.5% above ₹1.25 lakh/yr after 12 months, STCG 20%; listed gold/silver ETF 12.5% after 12 months; debt funds at slab. India has no wash-sale rule. Surcharge, grandfathering and loss set-off not modelled — confirm with your CA.</div>`;
  const hv=$("#hvGo"); if(hv) hv.onclick=async()=>{ S.navs=S.navs||{}; $$("#toolBody [data-hp]").forEach(i=>{ if(+i.value) S.navs[i.dataset.hp]=+i.value; }); await saveS(); let rem=left; const plan=[]; const now=new Date();
    for(const n of names){ const p=S.navs[n]; if(!p) continue; for(const l of lots[n]){ if(l.cls!=="equity"||(now-new Date(l.date))/864e5<=365||rem<=0) continue; const g=(p-l.price)*l.units; if(g<=0) continue; const take=Math.min(1,rem/g); plan.push({n,u:l.units*take,g:g*take,d:l.date}); rem-=g*take; } }
    $("#hvOut").innerHTML=plan.length?`<div class="verdict" style="background:var(--em-soft)"><div class="h" style="font-size:16px;color:var(--em)">Book ${inr(plan.reduce((a,x)=>a+x.g,0))} tax-free</div><ul>${plan.map(x=>`<li>Sell ${x.u.toFixed(3)} units of ${esc(x.n)} (bought ${x.d}) and buy back the same day</li>`).join("")}</ul><div class="te">Saves up to ${inr(plan.reduce((a,x)=>a+x.g,0)*.13)} of future tax. Do it before 31 March. Check exit load.</div></div>`:`<div class="hint" style="margin-top:8px">No long-term equity gains to harvest right now.</div>`; };
  $("#txAdd").onclick=()=>{ modal(`<div class="grab"></div><h3>Add trade</h3><div class="chips" id="tT" style="margin-top:10px"><button class="chip on" data-t="buy">Buy</button><button class="chip" data-t="sell">Sell</button></div>
    <input class="fin" id="tN" style="width:100%;margin-top:10px" placeholder="Fund / share name (same spelling every time)"><div class="frow"><input class="fin" id="tU" type="number" step="any" placeholder="Units"><input class="fin" id="tP" type="number" step="any" placeholder="NAV / price"></div>
    <div class="frow"><input class="fin" id="tD" type="date" value="${ymd(new Date())}"><select class="fin" id="tC"><option value="equity">Equity / equity fund</option><option value="gold_etf">Gold/silver ETF</option><option value="gold_fund">Gold/silver FoF</option><option value="debt">Debt fund</option><option value="other">Other</option></select></div><button class="btn pri" id="tGo">Save</button>`);
    let t="buy"; $("#tT").onclick=ev=>{ const x=ev.target.closest("button"); if(!x) return; t=x.dataset.t; $$("#tT .chip").forEach(c=>c.classList.toggle("on",c===x)); };
    $("#tGo").onclick=async()=>{ const o={id:uid("t"),date:$("#tD").value,name:$("#tN").value.trim(),cls:$("#tC").value,type:t,units:+$("#tU").value,price:+$("#tP").value}; if(!o.name||!o.units||!o.price){ toast("Fill name, units, price"); return; }
      S.tx=(S.tx||[]).concat([o]); closeSheet("#modal"); await saveS(); renderTax(); }; }; }

/* ---- IPO CHECK ---- */
const IPOF=[["name","Company name","text"],["price_upper","Price band upper ₹"],["eps_latest","Latest EPS ₹"],["peer_pe","Peer P/Es (comma separated)","text"],["revenue_3y","Revenue last 3 yrs ₹cr (old→new)","text"],["pat_3y","Profit (PAT) last 3 yrs ₹cr","text"],["debt","Total debt ₹cr"],["net_worth","Net worth ₹cr"],["roe_pct","ROE %"],["fresh_issue_cr","Fresh issue ₹cr"],["ofs_cr","Offer for sale ₹cr"],["promoter_post_pct","Promoter holding after IPO %"]];
function ipoCard(m){ const C=[],add=(n,ok,d,w)=>C.push({n,r:ok===true?"PASS":ok===false?"FAIL":"N/A",d,w}); const L=s=>String(s||"").split(/[,\s]+/).map(Number).filter(x=>!isNaN(x)&&x!==0);
  const pe=m.price_upper&&m.eps_latest>0?m.price_upper/m.eps_latest:null,peers=L(m.peer_pe),pm=peers.length?quant(peers,.5):null,cg=xs=>xs.length>1&&xs[0]>0&&xs[xs.length-1]>0?Math.pow(xs[xs.length-1]/xs[0],1/(xs.length-1))-1:null;
  const rev=L(m.revenue_3y),pat=String(m.pat_3y||"").split(/[,\s]+/).filter(Boolean).map(Number),rc=cg(rev),pc=cg(pat),de=m.debt!==""&&m.net_worth?+m.debt/+m.net_worth:null,fr=+m.fresh_issue_cr||0,of=+m.ofs_cr||0;
  add("Profitable",m.eps_latest===""?null:+m.eps_latest>0,"EPS "+(m.eps_latest||"—"),2); add("Valuation vs peers",pe==null||pm==null?null:pe<=pm*1.1,pe&&pm?`P/E ${pe.toFixed(1)} vs peers ${pm.toFixed(1)}`:"need price, EPS, peers",3);
  add("Revenue growing ≥12%/yr",rc==null?null:rc>=.12,rc==null?"—":(rc*100).toFixed(0)+"%/yr",2); add("Profit growing ≥12%/yr",pc==null?null:pc>=.12,pc==null?"—":(pc*100).toFixed(0)+"%/yr",2);
  add("Profit every year",pat.length?pat.every(x=>x>0):null,pat.join(", ")||"—",2); add("Debt/equity ≤ 0.5",de==null?null:de<=.5,de==null?"—":de.toFixed(2),2); add("ROE ≥ 15%",m.roe_pct===""?null:+m.roe_pct>=15,(m.roe_pct||"—")+"%",2);
  add("Money goes to company (OFS ≤ 50%)",fr+of?of/(fr+of)<=.5:null,fr+of?`OFS ${Math.round(of/(fr+of)*100)}%`:"—",2); add("Promoters keep ≥ 50%",m.promoter_post_pct===""?null:+m.promoter_post_pct>=50,(m.promoter_post_pct||"—")+"%",1);
  const k=C.filter(c=>c.r!=="N/A"),sc=Math.round(100*k.filter(c=>c.r==="PASS").reduce((a,c)=>a+c.w,0)/Math.max(1,k.reduce((a,c)=>a+c.w,0))),cov=k.reduce((a,c)=>a+c.w,0)/C.reduce((a,c)=>a+c.w,0);
  return {C,sc,cov,v:cov<.6?["INCOMPLETE","Fill more numbers from the RHP."]:sc>=75?["APPLY","Only from your IPO bucket (≤5% of portfolio), through the Guard."]:sc>=55?["OPTIONAL","Fair business, not cheap. Skipping costs nothing."]:["SKIP","Numbers don't justify the price. GMP is not a reason."]}; }
function renderIPO(){ const b=$("#toolBody"),m=S.ipo||{};
  b.innerHTML=toolHead("🚀 IPO Check","From the RHP: “Basis for Issue Price” + “Financial Information”. Ignores GMP on purpose.")+`<div class="card">${IPOF.map(([k,l,t])=>`<div class="field"><label style="font-size:13px">${l}</label><input data-ipo="${k}" ${t?"":'type="number" step="any"'} value="${esc(m[k]==null?"":m[k])}" style="width:${t?"150px":"110px"}"></div>`).join("")}<button class="btn pri" id="ipGo">Score it</button></div><div id="ipOut"></div>`;
  $("#ipGo").onclick=async()=>{ const m={}; $$("#toolBody [data-ipo]").forEach(i=>m[i.dataset.ipo]=i.value.trim()); S.ipo=m; await saveS(); const r=ipoCard(m),good=r.v[0]==="APPLY";
    $("#ipOut").innerHTML=`<div class="card"><div class="verdict" style="background:${good?"var(--em-soft)":r.v[0]==="SKIP"?"var(--exp-soft)":"var(--gold-soft)"};margin-top:0"><div class="h" style="color:${good?"var(--em)":r.v[0]==="SKIP"?"#b23c18":"#8a6114"}">${r.v[0]} · ${r.sc}/100</div><div class="te">${r.v[1]} Data coverage ${Math.round(r.cov*100)}%.</div></div>
      <table class="t" style="margin-top:10px">${r.C.map(c=>`<tr><td>${c.n}</td><td style="font-weight:800;color:${c.r==="PASS"?"var(--em)":c.r==="FAIL"?"#c2401b":"var(--mute)"}">${c.r}</td><td class="mute" style="font-size:11.5px">${esc(c.d)}</td></tr>`).join("")}</table>
      ${good?`<div class="frow"><input class="fin" id="ipAmt" type="number" placeholder="₹ to apply"><button class="btn gold" id="ipOrd" style="margin:0;width:auto">To Guard →</button></div>`:""}</div>`;
    const io=$("#ipOrd"); if(io) io.onclick=async()=>{ const a=+$("#ipAmt").value; if(!a){ toast("Enter amount"); return; } await addOrders([{kind:"ipo",k:"ipo",label:(m.name||"IPO")+" IPO",amount:a}],"ipo",false); openTool("orders"); }; }; }

function renderTool(){ const el=$("#toolBody"); if(!el||tab!=="tool") return; if(el.dataset.cur===tool&&el.innerHTML) return; el.dataset.cur=tool;
  ({tm:renderTM,scan:renderScan,deploy:renderDeploy,hold:renderHold,rebal:renderRebal,orders:renderOrders,tax:renderTax,ipo:renderIPO}[tool]||renderTM)(); }

/* ===================== AUTOPILOT · WEATHER · IPO RADAR ===================== */
const IPO_SEED={updatedIST:"20 Nov 2026 (starter)",seed:true,ipos:[{name:"Mahanadi Coalfields",status:"open",sme:false,open:"19 Nov",close:"23 Nov",listing:"27 Nov",price_low:129,price_high:136,lot:110,min_amount:14960,size_cr:8981,ofs_pct:100,psu:true,
  note:"Coal India subsidiary. Entire issue is an offer for sale by Coal India. Valuation ≈ ₹90,000 cr at ₹136.",score:40,verdict:"SKIP",guess:"unknown until bids come in",
  reasons:["100% offer-for-sale: the company gets no new money; existing owners are selling","very large issue: listing pop usually smaller","no subscription data in this starter copy","government-owned: steady dividends usually, slower growth"],
  headlines:[{title:"Mahanadi Coalfields IPO sets ₹129-136 price band for ₹8,981 crore offer",link:"https://www.kotakneo.com/news/ipos/mahanadi-coalfields-ipo-price-band/",when:"16 Nov"}]}]};
function eqSip(p){ return p.rows.filter(r=>r.k==="eq"||r.k==="mid").reduce((a,r)=>a+r.amt,0); }
function weather(){ const f=(AG.market&&AG.market.market)||{},n=f.nifty||{},v=f.vix,b=f.brent,p=plan(),eq=eqSip(p),off=n.offHighPct,st=p.st;
  const efOk=efHave()>=st.monthlySpend*3; let w;
  if(off!=null&&off<=-20) w={lvl:"good",ic:"🟢",title:`Big sale: Nifty ${Math.abs(off).toFixed(0)}% below its 1-year high`,act:`Rule: add 2 extra months of equity SIP from your debt bucket.`,extra:2*eq};
  else if(off!=null&&off<=-10) w={lvl:"good",ic:"🟢",title:`Correction: Nifty ${Math.abs(off).toFixed(0)}% below its 1-year high`,act:`Rule: add 1 extra month of equity SIP.`,extra:eq};
  else if(v&&v.last>=20) w={lvl:"warn",ic:"🟡",title:`Stormy: fear index (VIX) ${v.last.toFixed(0)}`,act:"SIPs continue. No new lumpsum this week. Don't sell.",extra:0};
  else if(b&&b.last>=110) w={lvl:"bad",ic:"🔴",title:`Oil shock: Brent $${b.last.toFixed(0)}`,act:"SIPs continue. Avoid new loans. Keep debt short.",extra:0};
  else if(off!=null&&off>-2&&n.chg30Pct>6) w={lvl:"warn",ic:"🟡",title:"Hot market: near record high",act:"Don't chase. Any lumpsum goes in over 12 months (STP).",extra:0};
  else w={lvl:"calm",ic:"⚪",title:"Normal market",act:"Stick to the plan. Nothing extra to do.",extra:0};
  if(w.extra&&!efOk){ w.act+=" (Skipped for you: emergency fund under 3 months.)"; w.extra=0; }
  w.extra=r500(w.extra); return w; }
function autopilotLines(){ const p=plan(),L=[];
  if(p.ef) L.push({key:"ef",label:"Liquid fund — emergency fund",amt:p.ef,k:"liq",kind:"sip"});
  if(p.dp) L.push({key:"debt",label:"Extra payment on high-interest debt",amt:p.dp,k:"payoff",kind:"payoff"});
  const ipoAmt=p.rows.filter(r=>r.k==="ipo").reduce((a,r)=>a+r.amt,0); let first=true;
  p.rows.filter(r=>r.amt&&r.k!=="ipo").forEach(r=>{ const amt=r.amt+(first&&r.k==="eq"?ipoAmt:0); if(r.k==="eq") first=false; L.push({key:r.k+":"+r.n,label:r.n,amt,k:r.k,kind:"sip"}); });
  const w=weather(); if(w.extra) L.push({key:"extra",label:"Extra: Nifty 50 index fund (market sale)",amt:w.extra,k:"eq",kind:"lumpsum",why:w.title});
  const run={total:0,ipo:0,names:{}}; L.forEach(l=>{ const g=guardCheck({kind:l.kind,k:l.k,label:l.label,amount:l.amt,plan:"direct"},run); l.block=g.B[0]; if(!l.block) run.total+=l.amt; });
  return {p,L}; }
function renderAutopilot(){ const el=$("#autoCard"); if(!el) return; const mk=monthKey(new Date()); S.auto=S.auto||{}; const done=S.auto[mk]||{};
  const {p,L}=autopilotLines();
  if(!p.inc){ el.innerHTML=`<div class="ttl"><h3>🤖 Autopilot</h3></div><div class="hint">Tell Lekka your monthly income, EMIs and savings target once. Then this card tells you exactly where every rupee goes each month.</div><button class="btn gold" data-scr="plan">Set my numbers (2 min)</button>`; return; }
  const act=L.filter(l=>!l.block),tot=act.reduce((a,l)=>a+l.amt,0),dn=act.filter(l=>done[l.key]).reduce((a,l)=>a+l.amt,0);
  const base=fvSeries(p.lt,10,p.rates[1],.10,p.lump)[10],bad=fvSeries(p.lt,10,p.rates[0],.10,p.lump)[10],good=fvSeries(p.lt,10,p.rates[2],.10,p.lump)[10];
  el.innerHTML=`<div class="ttl"><h3>🤖 This month: invest ${inr(tot)}</h3><span class="s">${dn>=tot&&tot?"✅ all done":"by the 5th"}</span></div>
    <div class="track" style="margin:0 0 10px"><i style="width:${tot?dn/tot*100:0}%;background:var(--em)"></i></div>
    ${L.map(l=>`<div class="acct" data-ap="${esc(l.key)}" style="cursor:pointer;${l.block?"opacity:.55":""}"><div class="ic" style="background:${done[l.key]?"var(--em-soft)":"var(--soft)"};font-size:15px">${l.block?"🔒":done[l.key]?"✅":"○"}</div>
      <div class="mid"><div class="t" style="font-size:13.5px;white-space:normal">${esc(l.label)}</div><div class="d">${l.block?"Locked: "+esc(l.block):l.why?esc(l.why):AC_LABEL[l.k]||"Debt payoff"}</div></div><div class="v num" style="font-size:15px">${inr(l.amt)}</div></div>`).join("")}
    <div class="safe" style="margin-top:10px"><div><div class="k">Keep doing this for 10 years</div><div class="hint" style="font-size:11.5px">bad ${kfmt(bad)} · good ${kfmt(good)} · SIP +10%/yr</div></div><div class="v num" style="color:var(--em)">${kfmt(base)}</div></div>
    <div class="hint" style="margin-top:8px">✔ Safe to follow without thinking: diversified, rules-based, guard-checked. Tap a line for the exact steps.</div>`;
  $$("#autoCard [data-ap]").forEach(x=>x.onclick=()=>{ const l=L.find(z=>z.key===x.dataset.ap); if(!l) return;
    if(l.block){ modal(`<div class="grab"></div><h3>🔒 ${esc(l.label)}</h3><div class="hint" style="margin-top:8px">${esc(l.block)}.<br><br>It unlocks automatically once the reason is fixed. Until then that money stays in the safer lines above.</div><button class="btn" data-close>OK</button>`); return; }
    const key=l.kind==="payoff"?"payoff":l.kind==="lumpsum"?"lumpsum":"sip"; const steps=(STEPS[key]||STEPS.sip).map(s=>s.replace("{label}",esc(l.label)).replace(/\{amount\}/g,inr(l.amt)).replace("{day}",5).replace(/ — Lekka records it as an investment\.|Tap <b>Done<\/b>\.?/g,""));
    modal(`<div class="grab"></div><h3>${esc(l.label)} · ${inr(l.amt)}</h3><ol class="gd" style="padding-left:18px;margin-top:10px">${steps.filter(s=>s.trim()).map(s=>`<li>${s}</li>`).join("")}</ol>
      ${done[l.key]?`<button class="btn" id="apUndo">Mark not done</button>`:`<button class="btn gold" id="apDone">I did it ✓</button>`}<button class="btn" data-close>Close</button>`);
    const d=$("#apDone"); if(d) d.onclick=async()=>{ S.auto[mk]=Object.assign({},S.auto[mk],{[l.key]:true}); await saveS(); closeSheet("#modal");
      if(l.k==="payoff") await addEntries([{date:ymd(new Date()),type:"expense",amount:l.amt,category:"EMI / Loan",note:l.label,pay:"bank",acct:acctForPay("bank")}]);
      else await addEntries([{date:ymd(new Date()),type:"invest",amount:l.amt,category:K2CAT[l.k]||"Mutual fund SIP",note:l.label,pay:"bank",acct:acctForPay("bank")}]);
      toast("Done — recorded"); };
    const u=$("#apUndo"); if(u) u.onclick=async()=>{ delete S.auto[mk][l.key]; await saveS(); closeSheet("#modal"); renderAll(); toast("Unmarked (delete the invest entry from Today if needed)"); }; }); }
function renderWeather(){ const el=$("#wxCard"); if(!el) return; const w=weather(),m=M(),F=m.f||{},al=allAlerts().length;
  const ch=o=>o&&o.chgPct!=null?`<span style="color:${o.chgPct>=0?"var(--em)":"#c2401b"};font-size:11px;font-weight:800">${o.chgPct>=0?"▲":"▼"}${Math.abs(o.chgPct).toFixed(1)}%</span>`:"";
  el.innerHTML=`<div class="ttl"><h3>🌦️ Market weather</h3><span class="s">${HAS_CLAUDE?"snapshot":m.live?`<span style="color:var(--em)">●</span> ${AG.market&&AG.market.agentAt&&old(AG.market.agentAt)?"⚠ Nifty is old, "+ago(AG.market.agentAt):AG.market&&AG.market.updatedAt?ago(AG.market.updatedAt):"live"}`:"starter data"}</span></div>
    <div class="verdict" style="margin-top:0;background:${w.lvl==="good"?"var(--em-soft)":w.lvl==="bad"?"var(--exp-soft)":w.lvl==="warn"?"var(--warn-soft)":"var(--soft)"}"><div class="h" style="font-size:16px">${w.ic} ${esc(w.title)}</div><div class="te" style="margin-top:4px">${esc(w.act)}${w.extra?` <b>Added ${inr(w.extra)} to Autopilot.</b>`:""}</div></div>
    <div class="kpis" style="margin-top:10px"><div class="kpi"><div class="k">Nifty</div><div class="v num" style="font-size:14px">${Math.round(m.nifty).toLocaleString("en-IN")}</div>${ch(F.nifty)}</div>
      <div class="kpi g"><div class="k">Gold 10g</div><div class="v num" style="font-size:14px">${kfmt(m.gold)}</div>${ch(F.gold)}</div><div class="kpi"><div class="k">₹ / $</div><div class="v num" style="font-size:14px">${m.usdinr}</div>${ch(F.usdinr)}</div></div>
    <div class="two" style="margin-top:4px"><button class="btn" data-tab="grow" style="margin-top:8px">Full market &amp; news</button>${al?`<button class="btn" id="wxAl" style="margin-top:8px">🔔 ${al} alert${al>1?"s":""}</button>`:""}</div>`;
  const a=$("#wxAl"); if(a) a.onclick=()=>{ const d=$("#moreBox"); if(d){ d.open=true; d.scrollIntoView({behavior:"smooth"}); } }; }
function ipoBucket(){ const H=holdings(),tot=H.filter(h=>h.k!=="liq").reduce((a,h)=>a+h.value,0)+Math.max(0,plan().lt)*12,have=H.filter(h=>h.k==="ipo").reduce((a,h)=>a+h.value,0); return Math.max(0,tot*.05-have); }
function personalIPO(x){ const st=monthStats(),cover=st.monthlySpend?efHave()/st.monthlySpend:0,lot=x.min_amount||(x.price_high&&x.lot?x.price_high*x.lot:15000),room=ipoBucket();
  if(x.sme) return {v:"AVOID",c:"#b23c18",bg:"var(--exp-soft)",why:"SME issue — not for your plan",amt:0};
  if(cover<3) return {v:"SKIP",c:"#b23c18",bg:"var(--exp-soft)",why:`Your emergency fund covers ${cover.toFixed(1)} months — IPOs only after 3`,amt:0};
  if(+S.debt>0) return {v:"SKIP",c:"#b23c18",bg:"var(--exp-soft)",why:"Clear high-interest debt first",amt:0};
  if(/^CONSIDER/.test(x.verdict||"")&&x.source!=="NSE") return {v:"OPTIONAL",c:"#8a6114",bg:"var(--gold-soft)",why:"Based on a news headline only. Confirm on NSE/BSE first",amt:0};
  if(/^CONSIDER/.test(x.verdict||"")){ if(lot>room) return {v:"SKIP",c:"#8a5a00",bg:"var(--warn-soft)",why:`Your 5% IPO bucket is ${inr(room)} — one lot (${inr(lot)}) is too big`,amt:0};
    return {v:"APPLY 1 LOT",c:"var(--em)",bg:"var(--em-soft)",why:`Within your 5% bucket (${inr(room)} room)`,amt:lot}; }
  if((x.verdict||"")==="OPTIONAL") return {v:"OPTIONAL",c:"#8a6114",bg:"var(--gold-soft)",why:"Average screen — skipping costs nothing",amt:0};
  return {v:x.verdict||"SKIP",c:"#b23c18",bg:"var(--exp-soft)",why:(x.reasons||[])[0]||"Weak screen",amt:0}; }
function renderIPORadar(){ const el=$("#ipoCard"); if(!el) return; const D=AG.ipo||IPO_SEED,list=(D.ipos||[]).filter(x=>x.status!=="closed").slice(0,5);
  el.innerHTML=`<div class="ttl"><h3>🚀 IPO radar</h3><span class="s">${D.seed?"starter":old(D.updatedAt)+"updated "+(D.updatedAt?ago(D.updatedAt):"")}</span></div>`+
   (list.length?list.map((x,i)=>{ const pv=personalIPO(x); return `<div class="acct" data-ipoi="${i}" style="cursor:pointer"><div class="ic" style="background:${pv.bg};font-size:11px;font-weight:800;color:${pv.c}">${x.score??"–"}</div>
     <div class="mid"><div class="t" style="font-size:13.5px">${esc(x.name)}${x.sme?' <span class="tag" style="background:var(--exp-soft);color:#b23c18">SME</span>':""}</div><div class="d">${x.status==="open"?"OPEN":"Upcoming"}${x.close?" · closes "+esc(x.close):""}${x.price_high?" · ₹"+(x.price_low||"")+"–"+x.price_high:""}</div></div>
     <span class="tag" style="background:${pv.bg};color:${pv.c}">${pv.v}</span></div>`; }).join(""):`<div class="empty">No open or upcoming mainboard IPOs right now.</div>`)+
   `<div class="hint" style="margin-top:8px">⚠ Not for blind trust: IPO screens and listing guesses are rough. Max 5% of your money, ever.</div>`;
  $$("#ipoCard [data-ipoi]").forEach(r=>r.onclick=()=>{ const x=list[+r.dataset.ipoi],pv=personalIPO(x);
    modal(`<div class="grab"></div><h3>${esc(x.name)}</h3><div class="hint">${x.status==="open"?"Open now":"Upcoming"}${x.open?" · "+esc(x.open):""}${x.close?" → "+esc(x.close):""}${x.listing?" · lists "+esc(x.listing):""}</div>
      <div class="verdict" style="background:${pv.bg}"><div class="h" style="font-size:18px;color:${pv.c}">For you: ${pv.v}</div><div class="te">${esc(pv.why)}</div></div>
      <table class="t" style="margin-top:10px">${[["Price band",x.price_high?`₹${x.price_low}–${x.price_high}`:"—"],["Min. application",x.min_amount?inr(x.min_amount):"—"],["Issue size",x.size_cr?`₹${Math.round(x.size_cr).toLocaleString("en-IN")} cr`:"—"],["Fresh vs OFS",x.ofs_pct!=null?`${x.ofs_pct}% offer-for-sale`:"—"],["Subscription",x.subscription!=null?x.subscription.toFixed(1)+"×":"not yet"],["Agent screen",`${x.verdict||"—"} (${x.score??"–"}/100)`],["Listing guess",x.guess||"—"]].map(([a,b])=>`<tr><td>${a}</td><td class="r"><b>${esc(b)}</b></td></tr>`).join("")}</table>
      ${x.note?`<div class="hint" style="margin-top:8px">${esc(x.note)}</div>`:""}<ul class="gd" style="padding-left:18px;margin-top:8px">${(x.reasons||[]).map(r=>`<li>${esc(r)}</li>`).join("")}</ul>
      ${(x.headlines||[]).map(h=>`<div style="margin-top:6px;font-size:12.5px"><a href="${esc(safeUrl(h.link))}" target="_blank" rel="noopener" style="color:var(--ink);font-weight:700">${esc(h.title)}</a> <span class="mute">${esc(h.when||"")}</span></div>`).join("")}
      <div class="two" style="margin-top:6px"><button class="btn" id="ipFull">Full RHP check</button>${pv.amt?`<button class="btn gold" id="ipApply">Apply ${inr(pv.amt)} →</button>`:""}</div>
      <div class="disc" style="margin-top:8px">The listing guess is a rough range from how heavily similar IPOs were subscribed. It is not a prediction. Never apply with borrowed money or because of GMP.</div>`);
    $("#ipFull").onclick=()=>{ S.ipo=Object.assign({},S.ipo,{name:x.name,price_upper:x.price_high||"",ofs_cr:x.ofs_pct===100&&x.size_cr?Math.round(x.size_cr):"",fresh_issue_cr:x.ofs_pct===100?0:""}); closeSheet("#modal"); openTool("ipo"); };
    const ap=$("#ipApply"); if(ap) ap.onclick=async()=>{ await addOrders([{kind:"ipo",k:"ipo",label:x.name+" IPO",amount:pv.amt}],"ipo",false); closeSheet("#modal"); openTool("orders"); }; }); }

/* ===================== START-HERE WIZARD ===================== */
SCR.push("wiz");
let W=null, wstep=0;
const WSTEPS=["Welcome","About you","Income","Spending & EMIs","Money right now","Protection","Debt","Goal & risk","Your plan"];
function startWizard(){ const a=S.accounts; W={name:S.name||"",age:S.age||33,ret:S.ret||55,inc:S.inc||"self",dep:S.dep||"yes",income:S.income||"",spend:S.spendEst||"",emi:S.emi||"",rent:S.rentEst||"",
  cash:"",bank:"",card:"",liq:S.liqHave||"",hi:S.hi||"no",ti:S.ti||"no",debt:S.debt||"",goal:S.goal||25,q1:"b",q2:"b",q3:"b"}; wstep=0; showTab("wiz"); }
function wizField(id,label,hint,val,ph){ return `<div class="field"><label>${label}${hint?`<small>${hint}</small>`:""}</label><input id="${id}" type="number" inputmode="numeric" value="${esc(val)}" placeholder="${ph||"0"}"></div>`; }
function wizChips(id,label,opts,val){ return `<div class="lbl2">${label}</div><div class="chips" data-wchips="${id}">${opts.map(([k,l])=>`<button class="chip ${val===k?"on":""}" data-v="${k}">${l}</button>`).join("")}</div>`; }
function wizRead(){ $$("#wizBody input").forEach(i=>{ W[i.id.slice(2)]=i.type==="number"?(i.value===""?"":+i.value):i.value; }); }
function wizRisk(){ const sc={a:0,b:1,c:2}; const t=sc[W.q1]+sc[W.q2]+sc[W.q3]; return t<=1?"safe":t>=5?"agg":"bal"; }
function renderWiz(){ const el=$("#wizBody"); if(!el) return; const n=WSTEPS.length,i=wstep;
  const prog=`<div class="track" style="margin:0 0 6px"><i style="width:${(i+1)/n*100}%;background:var(--em)"></i></div><div class="hint">Step ${i+1} of ${n} · ${WSTEPS[i]}</div>`;
  let body="";
  if(i===0) body=`<h2 style="font-size:22px;margin:14px 0 6px">Namaskaram 🙏</h2><div class="hint" style="font-size:14px">8 short questions, about 5 minutes. Lekka then builds your full money plan: emergency fund, insurance, debt, and exactly how much to invest where every month.<br><br>Keep ready: your monthly income, your bank balance, credit card due (if any), and your EMIs.</div>
    <div class="field" style="margin-top:12px"><label>Your name</label><input id="w_name" value="${esc(W.name)}" placeholder="Lokesh" style="text-align:left;width:150px"></div>`;
  if(i===1) body=wizField("w_age","Your age","",W.age,"33")+wizField("w_ret","Retire at age","when you want work to be optional",W.ret,"55")
    +wizChips("inc","Your income is",[["self","Self-employed / changes month to month"],["sal","Salary / fixed"]],W.inc)+wizChips("dep","Does anyone depend on your income?",[["yes","Yes (parents / spouse / kids)"],["no","No"]],W.dep);
  if(i===2) body=wizField("w_income","Average monthly income (₹)","after tax · self-employed: average of the last 6–12 months",W.income)
    +`<div class="hint" style="margin-top:8px">Irregular income? Use a number you're sure of in a bad month, not your best month. Lekka will plan safely on it.</div>`;
  if(i===3) body=wizField("w_spend","Monthly household spending (₹)","food, bills, fuel, rent, shopping — everything except EMIs",W.spend)+wizField("w_emi","Total EMIs per month (₹)","home, car, personal loans",W.emi)
    +`<div class="hint" style="margin-top:8px">Not sure? Give a rough number now. After 1–3 months of recording, Lekka uses your real average automatically.</div>`;
  if(i===4) body=`<div class="hint">Open your bank app and wallet now. These set Lekka's starting balances.</div>`+wizField("w_cash","Cash in hand (₹)","",W.cash)+wizField("w_bank","Bank balance today (₹)","savings + current, all banks together",W.bank)
    +wizField("w_card","Credit card due today (₹)","0 if you don't use one",W.card)+wizField("w_liq","Already kept aside for emergencies (₹)","FD / liquid fund you won't touch",W.liq);
  if(i===5) body=wizChips("hi","Family health insurance (not only office cover)?",[["yes","Yes, ₹5 lakh+"],["no","No / only office cover"]],W.hi)+wizChips("ti","Term life insurance (pure term, not LIC endowment)?",[["yes","Yes"],["no","No"],["na","Not needed — nobody depends on me"]],W.ti);
  if(i===6) body=wizField("w_debt","High-interest debt (₹)","credit card not cleared in full, personal loan, gold loan, chit/udhaar with interest",W.debt)
    +`<div class="hint" style="margin-top:8px">Home and car loans are not counted here — they are in EMIs.</div>`;
  if(i===7) body=wizChips("goal","How much of income to save + invest?",[[20,"20% · start"],[25,"25% · good"],[30,"30% · strong"]],W.goal)
    +wizChips("q1","If your investments fell 20% in a year, you would…",[["a","Sell to stop the loss"],["b","Wait"],["c","Invest more"]],W.q1)
    +wizChips("q2","When do you need most of this money?",[["a","Within 3 years"],["b","3–7 years"],["c","7+ years"]],W.q2)
    +wizChips("q3","Your investing experience",[["a","None"],["b","Some FD / SIP"],["c","Years of stocks / funds"]],W.q3);
  if(i===8){ const p=wizPreview(); body=`<h2 style="font-size:19px;margin:12px 0 4px">${esc(W.name||"Your")} plan</h2>
    <table class="t"><tr><td>Income</td><td class="r num">${inr(+W.income||0)}</td></tr><tr><td>Spending + EMIs</td><td class="r num">− ${inr((+W.spend||0)+(+W.emi||0))}</td></tr><tr><td><b>Surplus every month</b></td><td class="r num"><b>${inr(p.surplus)}</b></td></tr>
      <tr><td><b>Invest every month</b></td><td class="r num"><b style="color:var(--em)">${inr(p.investable)}</b></td></tr><tr><td>Emergency fund target</td><td class="r num">${inr(p.efTarget)} (${p.efM} months)</td></tr>
      <tr><td>Risk profile</td><td class="r"><b>${({safe:"Conservative",bal:"Balanced",agg:"Aggressive"})[p.risk]}</b></td></tr><tr><td>Monthly spending limit</td><td class="r num">${inr(p.budget)}</td></tr></table>
    <div class="lbl2">Fund in this order</div>${p.steps.map((s,k)=>`<div class="step"><div class="n" style="background:${s[0]?"var(--em-soft)":"var(--exp-soft)"};color:${s[0]?"var(--em)":"#c2401b"}">${s[0]?"✓":k+1}</div><div class="b"><b>${s[1]}</b><div class="s">${s[2]}</div></div></div>`).join("")}
    ${p.surplus<=0?`<div class="banner" style="background:var(--exp-soft)"><span>Spending + EMIs are more than income. First job: cut costs — Lekka will show where your money goes after 2 weeks of recording.</span></div>`:""}
    <div class="hint">Tap <b>Finish</b>. Home → 🤖 Autopilot then shows each month's exact lines.</div>`; }
  el.innerHTML=`<div class="back"><button id="wizX">✕</button><h2>Start here</h2></div><div class="card">${prog}${body}<div class="two" style="margin-top:14px">${i?`<button class="btn" id="wizPrev">‹ Back</button>`:""}<button class="btn gold" id="wizNext">${i===n-1?"Finish ✓":"Next ›"}</button></div></div>`;
  $$("#wizBody [data-wchips]").forEach(g=>g.onclick=ev=>{ const b=ev.target.closest("button"); if(!b) return; const k=g.dataset.wchips; W[k]=k==="goal"?+b.dataset.v:b.dataset.v; $$(`[data-wchips="${k}"] .chip`).forEach(c=>c.classList.toggle("on",c===b)); });
  $("#wizX").onclick=()=>{ showTab("home"); };
  const pv=$("#wizPrev"); if(pv) pv.onclick=()=>{ wizRead(); wstep--; renderWiz(); window.scrollTo(0,0); };
  $("#wizNext").onclick=async()=>{ wizRead(); if(i===2&&!(+W.income>0)){ toast("Enter your monthly income"); return; } if(i===3&&W.spend===""){ toast("Give a rough monthly spending"); return; }
    if(i<n-1){ wstep++; renderWiz(); window.scrollTo(0,0); return; } await wizFinish(); }; }
function wizPreview(){ const inc=+W.income||0,spend=+W.spend||0,emi=+W.emi||0,surplus=Math.max(0,inc-spend-emi),target=inc*W.goal/100,investable=r500(Math.min(surplus*.9,Math.max(target,surplus*.8)));
  const efM=W.inc==="self"?9:6,efTarget=spend*efM,have=(+W.liq||0)+Math.max(0,(+W.cash||0)+(+W.bank||0)-(+W.card||0)),risk=wizRisk();
  const steps=[[have>=efTarget,`Emergency fund ${inr(efTarget)}`,have>=efTarget?"Done — keep it untouched.":`You have ${inr(have)}. Lekka puts part of each month's investing here until it's full.`],
    [W.hi==="yes","Family health insurance","₹10–15 lakh family floater before any equity."],[W.ti!=="no","Term life cover",W.ti==="na"?"Not needed now.":`About ₹${kfmt(inc*144).replace("₹","")} cover (12× yearly income).`],
    [!(+W.debt>0),"High-interest debt",+W.debt>0?`Clear ${inr(+W.debt)} first — up to 60% of investing goes here.`:"None."],[false,"Long-term SIPs","Index funds, debt, PPF, gold — split by your risk profile."]];
  return {surplus,investable,efM,efTarget,risk,budget:Math.round(inc*(1-W.goal/100)),steps}; }
async function wizFinish(){ const p=wizPreview();
  Object.assign(S,{name:W.name,age:+W.age||33,ret:+W.ret||55,inc:W.inc,dep:W.dep,income:+W.income||0,spendEst:+W.spend||0,emi:+W.emi||0,debt:+W.debt||0,hi:W.hi,ti:W.ti,goal:W.goal,risk:p.risk,liqHave:+W.liq||0,wizDone:new Date().toISOString()});
  const setBal=(type,val,name)=>{ if(val===""||val==null) return; let a=S.accounts.find(x=>x.type===type); if(!a){ a={id:uid("a"),name,type,opening:0,limit:0}; S.accounts.push(a); }
    const want=type==="card"?-(+val):+val; const now=balance(a.id); a.opening=(+a.opening||0)+(want-now); S.tallies[a.id]=new Date().toISOString(); };
  setBal("cash",W.cash,"Cash"); setBal("bank",W.bank,"Bank"); if(+W.card>0) setBal("card",W.card,"Credit card");
  if(+W.liq>0&&!entries.some(e=>e.type==="invest"&&/emergency/i.test(e.note||""))) await addEntries([{date:ymd(new Date()),type:"invest",amount:+W.liq,category:"FD / RD",note:"Emergency fund (liquid / FD) — starting balance",pay:"bank",acct:acctForPay("bank"),opening:true}]);
  await saveS(); showTab("home"); toast("Plan ready — see 🤖 Autopilot"); }
/* opening invest entries must not move the bank balance */
const _eff0=effect; effect=function(e,aid){ if(e.opening) return 0; return _eff0(e,aid); };

document.addEventListener("click",ev=>{ if(ev.target.closest("#startBtn")||ev.target.closest("#wizAgain")) startWizard(); if(ev.target.closest("#pinBtn")) pinModal(); });
/* ===================== PIN LOCK (only you) ===================== */
async function pinHash(pin){ const salt=localStorage.getItem("lekka_salt")||(()=>{ const s=uid("s"); localStorage.setItem("lekka_salt",s); return s; })();
  try{ const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+":"+pin)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
  catch(e){ let h=5381; for(const c of salt+":"+pin) h=((h<<5)+h+c.charCodeAt(0))>>>0; return "d"+h; } }
const PIN={on:()=>!!localStorage.getItem("lekka_pin"),hiddenAt:0,get fails(){ return +localStorage.getItem("lekka_pf")||0; },set fails(n){ localStorage.setItem("lekka_pf",n); },get until(){ return +localStorage.getItem("lekka_pu")||0; },set until(t){ localStorage.setItem("lekka_pu",t); }};
function showLock(){ if(!PIN.on()||$("#lock")) return; const d=document.createElement("div"); d.id="lock";
  d.style.cssText="position:fixed;inset:0;z-index:99;background:radial-gradient(120% 120% at 100% 0%,#2a6b58,#0f2a24 60%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font-family:Manrope,system-ui";
  d.innerHTML=`<div class="logo" style="width:56px;height:56px;font-size:28px">ల</div><div style="font-weight:800;font-size:18px">Lekka is locked</div><div id="lkDots" style="display:flex;gap:12px">${"<i style='width:14px;height:14px;border-radius:50%;border:2px solid #e7bf62;display:block'></i>".repeat(4)}</div><div id="lkMsg" style="font-size:13px;opacity:.8;height:16px"></div>
    <div style="display:grid;grid-template-columns:repeat(3,72px);gap:14px">${[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map(k=>k===""?"<span></span>":`<button data-k="${k}" style="height:72px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:24px;font-weight:700">${k}</button>`).join("")}</div>`;
  document.body.appendChild(d); let v="";
  const dots=()=>$$("#lkDots i").forEach((x,i)=>x.style.background=i<v.length?"#e7bf62":"transparent");
  d.onclick=async ev=>{ const b=ev.target.closest("[data-k]"); if(!b) return; if(Date.now()<PIN.until){ $("#lkMsg").textContent=`Wait ${Math.ceil((PIN.until-Date.now())/1000)}s`; return; }
    const k=b.dataset.k; if(k==="⌫"){ v=v.slice(0,-1); dots(); return; } if(v.length<4){ v+=k; dots(); }
    if(v.length===4){ if(await pinHash(v)===localStorage.getItem("lekka_pin")){ PIN.fails=0; d.remove(); } else { PIN.fails++; v=""; dots(); $("#lkMsg").textContent=PIN.fails>=5?"Too many tries — wait 30s":"Wrong PIN"; if(PIN.fails>=5){ PIN.until=Date.now()+30000; PIN.fails=0; } } } }; }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) PIN.hiddenAt=Date.now(); else if(PIN.hiddenAt&&Date.now()-PIN.hiddenAt>60000) showLock(); });
function pinModal(){ const on=PIN.on();
  modal(`<div class="grab"></div><h3>${on?"Change or remove PIN":"Set a 4-digit PIN"}</h3><div class="hint" style="margin-top:6px">Lekka asks for it when you open the app and after 1 minute in the background. It stops a casual look only. Your data is not encrypted, so keep a strong phone screen lock too. Forgot it? Restore from your backup / cloud on a fresh install.</div>
    ${on?`<input class="fin" id="pinOld" type="password" inputmode="numeric" maxlength="4" placeholder="Current PIN" style="width:100%;margin-top:10px">`:""}
    <input class="fin" id="pinNew" type="password" inputmode="numeric" maxlength="4" placeholder="New 4-digit PIN" style="width:100%;margin-top:10px"><input class="fin" id="pinNew2" type="password" inputmode="numeric" maxlength="4" placeholder="Repeat new PIN" style="width:100%;margin-top:10px">
    <button class="btn pri" id="pinGo">Save PIN</button>${on?`<button class="btn dan" id="pinOff">Remove PIN</button>`:""}`);
  const check=async()=>{ if(!on) return true; if(await pinHash($("#pinOld").value)!==localStorage.getItem("lekka_pin")){ toast("Current PIN is wrong"); return false; } return true; };
  $("#pinGo").onclick=async()=>{ const a=$("#pinNew").value,b=$("#pinNew2").value; if(!/^\d{4}$/.test(a)){ toast("PIN must be 4 digits"); return; } if(a!==b){ toast("PINs don't match"); return; } if(!(await check())) return;
    localStorage.setItem("lekka_pin",await pinHash(a)); closeSheet("#modal"); renderSafety(); toast("PIN set — only you can open Lekka"); };
  const off=$("#pinOff"); if(off) off.onclick=async()=>{ if(!(await check())) return; localStorage.removeItem("lekka_pin"); closeSheet("#modal"); renderSafety(); toast("PIN removed"); }; }

/* ===================== BOOT ===================== */
window.addEventListener("online",()=>{ setStatus(); renderAll(); }); window.addEventListener("offline",()=>{ setStatus(); renderAll(); });
showLock(); lsLoad(); try{ trash=list(JSON.parse(localStorage.getItem("lekka_trash")||"[]")).map(cleanEntry); }catch(e){ trash=[]; } setStatus(); renderAll(); bootIndependent();
if(HAS_CLAUDE){ initCloud(); (async()=>{ try{ const d=await claude.use("dictation"); if(d) wireDictation(d); }catch(e){} try{ sample=await claude.use("sample"); renderAll(); }catch(e){ sample=null; } })(); }
