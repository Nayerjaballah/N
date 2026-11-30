const $=id=>document.getElementById(id);
const PAIRS=["BTCUSDT","ETHUSDT","SOLUSDT","BNBUSDT"];
const KEY="tradix_demo_v1";
let state=JSON.parse(localStorage.getItem(KEY)||"null")||{balance:10000,trades:[],running:false};
function save(){localStorage.setItem(KEY,JSON.stringify(state));render();}
function money(n){return Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});}
function pnl(){return state.trades.reduce((s,t)=>s+t.pnl,0);}
function render(){
 $("balance").innerHTML=money(state.balance)+' <small>USDT</small>';
 $("pnl").innerHTML=(pnl()>=0?"+":"")+money(pnl())+' <small>USDT</small>';
 $("pnl").className=pnl()>=0?"green":"red";
 $("trade-count").textContent=state.trades.length;
 $("bot-pill").textContent=state.running?"نشط":"متوقف";
 $("bot-pill").className="status "+(state.running?"running":"stopped");
 $("bot-status")?.textContent;
 $("bot-detail").textContent=state.running?"وضع المحاكاة نشط":"متوقف";
 $("bot-detail").style.color=state.running?"var(--green)":"var(--red)";
 $("bot-detail-msg").textContent=state.running?"البوت في وضع مراقبة تجريبي؛ لا ينفذ أوامر حقيقية.":"لم يتم تشغيل وضع المحاكاة.";
 $("bot-message").textContent=state.running?"وضع المراقبة التجريبي نشط. لا توجد أوامر حقيقية.":"البوت متوقف. التشغيل هنا يفعّل وضع المحاكاة فقط.";
 $("history-body").innerHTML=state.trades.length?state.trades.map(t=>`<tr><td>${t.symbol}</td><td>${t.side}</td><td>${money(t.amount)} USDT</td><td class="${t.pnl>=0?'green':'red'}">${t.pnl>=0?'+':''}${money(t.pnl)}</td><td>${t.date}</td></tr>`).join(""):'<tr><td colspan="5" class="empty">لا توجد صفقات بعد.</td></tr>';
}
function show(view){
 document.querySelectorAll(".view").forEach(x=>x.classList.add("hidden"));
 $(view).classList.remove("hidden");
 document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
 $("heading").textContent=({dashboard:"لوحة التداول",markets:"الأسواق",bot:"بوت التداول",history:"سجل الصفقات"})[view];
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.goto)));
$("start").addEventListener("click",()=>{state.running=true;save();});
$("stop").addEventListener("click",()=>{state.running=false;save();});
$("reset").addEventListener("click",()=>{if(confirm("هل تريد حذف سجل المحاكاة وإعادة الرصيد إلى 10,000 USDT؟")){state={balance:10000,trades:[],running:false};save();}});
function simulateTrade(){
 const symbol=$("pair").value, amount=Number($("amount").value);
 if(!state.running){alert("شغّل وضع المحاكاة أولاً.");return;}
 if(!Number.isFinite(amount)||amount<5||amount>1000||amount>state.balance){alert("أدخل مبلغاً من 5 إلى 1,000 USDT ولا يتجاوز رصيدك.");return;}
 const side=Math.random()>.5?"BUY":"SELL";
 // محاكاة عشوائية فقط، لا تستخدم هذه القيمة كتوقع سوق أو توصية.
 const result=Number((amount*(Math.random()*.04-.02)).toFixed(4));
 state.balance=Number((state.balance+result).toFixed(4));
 state.trades.unshift({symbol,side,amount,pnl:result,date:new Date().toLocaleString("ar-TN")});
 save();
}
const tradeBtn=document.createElement("button");
tradeBtn.className="btn primary";tradeBtn.textContent="تسجيل صفقة محاكاة";
tradeBtn.addEventListener("click",simulateTrade);
$("start").parentElement.insertBefore(tradeBtn,$("start").nextSibling);
async function getTicker(symbol){
 try{const r=await fetch("https://api.bybit.com/v5/market/tickers?category=spot&symbol="+symbol);const j=await r.json();if(j.retCode!==0)throw Error();return j.result.list[0];}catch(e){return null;}
}
async function loadMarkets(){
 const results=await Promise.all(PAIRS.map(getTicker));
 const html=results.filter(Boolean).map(x=>`<div class="marketrow"><span>${x.symbol.replace("USDT"," / USDT")}</span><b>${Number(x.lastPrice).toLocaleString("en-US",{maximumFractionDigits:4})} USDT</b><span class="${Number(x.price24hPcnt)>=0?'green':'red'}">${(Number(x.price24hPcnt)*100).toFixed(2)}%</span></div>`).join("")||'<p>تعذر تحميل الأسعار. تحقق من اتصال الإنترنت.</p>';
 $("market-list").innerHTML=html;$("all-markets").innerHTML=html;
}
$("refresh").addEventListener("click",loadMarkets);
render();loadMarkets();setInterval(loadMarkets,20000);
