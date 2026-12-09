'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Crown, Coins, ShieldCheck, PlayCircle, ShoppingBag, Trophy, BarChart3, Megaphone, LockKeyhole } from 'lucide-react';

const plans = [{name:'Rookie+',price:'₦2,500',period:'month',features:['Exclusive profile badge','Extra daily missions','Bonus cosmetic drops']},{name:'Elite+',price:'₦24,000',period:'year',features:['Everything in Rookie+','Season-exclusive outfit','Priority tournament entry']}];
const items = [{name:'EMBER MASK',kind:'Rare face cosmetic',price:500},{name:'NIGHT OPS',kind:'Epic outfit',price:1200},{name:'VOLT WRAP',kind:'Weapon cosmetic',price:750}];
export default function MonetizationPanel({admin=false}:{admin?:boolean}) {
 const [notice,setNotice]=useState(''); const [period,setPeriod]=useState('30 days'); const [report,setReport]=useState<any>(null); const [reportError,setReportError]=useState('');
 useEffect(()=>{if(!admin)return; fetch('/api/admin/revenue').then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||'Admin access required');setReport(d)}).catch(e=>setReportError(e.message));},[admin]);
 const action=async(kind:string,details:string)=>{setNotice(`${kind}: ${details}. This feature needs its provider/account configuration before it can go live.`)};
 const checkout=async(code:string)=>{try{setNotice('Opening secure Paystack checkout…');const r=await fetch('/api/payments/paystack/initialize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Checkout unavailable');window.location.assign(d.authorizationUrl);}catch(e){setNotice(e instanceof Error?e.message:'Checkout unavailable.')}};
 return <section className="content-page monetization-page">
  <p className="eyebrow">{admin?'OWNER CONTROL CENTER':'BATTLE X ECONOMY'}</p>
  <h1>{admin?'REVENUE ':'EARN MORE. '}<em>{admin?'OVERVIEW':'PLAY YOUR WAY.'}</em></h1>
  <p className="muted">{admin?'Demo analytics are labelled clearly; connect verified payment and ad-provider events before treating figures as real revenue.':'Optional purchases and ads help support the servers. Core gameplay never requires a purchase.'}</p>
  {notice&&<div className="notice-box" role="status">{notice}</div>}
  {admin?<>
   <div className="revenue-filter"><label>REPORTING PERIOD</label><select value={period} onChange={e=>setPeriod(e.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select><span className="demo-label">VERIFIED PROVIDER REPORTS</span></div>
   <div className="revenue-grid">
    {[[report?`₦${(report.totalKobo/100).toLocaleString()}`:'—','TOTAL REVENUE',BarChart3],[report?`₦${(report.adsKobo/100).toLocaleString()}`:'—','AD REVENUE',PlayCircle],[report?`₦${(report.shopKobo/100).toLocaleString()}`:'—','SHOP PURCHASES',ShoppingBag],[report?`₦${(report.subscriptionsKobo/100).toLocaleString()}`:'—','MEMBERSHIPS',Crown]].map(([v,l,I])=><div className="revenue-card" key={String(l)}><I/><strong>{v}</strong><span>{l}</span></div>)}
   </div>
   {reportError&&<div className="notice-box">{reportError}. Sign in with an administrator account to see live figures.</div>}<div className="revenue-summary muted">{report?`${report.users} registered players · ${report.activeSubscriptions} active memberships · ${report.verifiedAdRewards} verified rewarded ads`:'Revenue figures load from verified server-side records after admin sign-in.'}</div><div className="panel admin-table"><div className="panel-title"><div><p className="eyebrow">PAYMENT MONITOR</p><h2>RECENT TRANSACTIONS</h2></div><span className="demo-label">LATEST VERIFIED PAYMENTS</span></div>
    <div className="transaction-row transaction-head"><span>REFERENCE</span><span>TYPE</span><span>AMOUNT</span><span>STATUS</span></div>
    {(report?.transactions??[]).map((r:any)=><div className="transaction-row" key={r.reference}><span>{r.reference}</span><span>{r.purpose}</span><span>₦{(r.amountKobo/100).toLocaleString()}</span><span>Verified</span></div>)}{report&&!report.transactions.length&&<p className="muted">No verified payments yet.</p>}
   </div>
   <div className="panel admin-checklist"><h2>REVENUE INTEGRATION STATUS</h2><p><ShieldCheck/> Paystack webhook signature verification: implemented in server route; configure secret.</p><p><ShieldCheck/> Sponsorship and ad revenue are only included after verified provider reports are recorded.</p><p><ShieldCheck/> Reward callback signature verification: implemented; connect approved ad network.</p><p><LockKeyhole/> Admin authentication: protect dashboard at deployment using server-side admin session.</p><p><Megaphone/> Ad revenue: import provider reports; do not estimate earnings from raw impressions.</p></div>
  </>:<>
   <div className="ad-slot"><span>ADVERTISEMENT</span><b>Sponsored space for approved partners</b><small>Ads are clearly labelled. Provider creatives will appear here only after an ad network is configured.</small></div><div className="monetize-grid">
    <article className="panel monetize-card"><div className="monetize-icon"><PlayCircle/></div><p className="eyebrow">OPTIONAL REWARD</p><h2>WATCH & EARN</h2><p className="muted">Watch a short sponsored video and receive game coins after the ad provider confirms completion.</p><button className="primary-btn" onClick={()=>action('Rewarded ad','No ad network is connected yet')}><PlayCircle size={16}/> WATCH AD</button><small>Ads are optional. No background data collection or hidden usage.</small></article>
    <article className="panel monetize-card"><div className="monetize-icon"><Crown/></div><p className="eyebrow">MEMBERSHIP</p><h2>PREMIUM ACCESS</h2><p className="muted">Support development and unlock optional cosmetic perks. Membership never gives combat advantages.</p><div className="plan-list">{plans.map(p=><div className="plan-row" key={p.name}><div><b>{p.name}</b><small>{p.period}ly billing</small></div><strong>{p.price}</strong><button onClick={()=>checkout(p.name==='Rookie+'?'rookie-monthly':'elite-yearly')}>SELECT</button></div>)}</div></article>
   </div>
   <div className="panel shop-panel"><div className="panel-title"><div><p className="eyebrow">COSMETIC MARKETPLACE</p><h2>THE STYLE VAULT</h2></div><ShoppingBag/></div><div className="shop-grid">{items.map((it,i)=><div className="shop-item" key={it.name}><div className={'item-art item-'+i}>{['◉','⬟','ϟ'][i]}</div><b>{it.name}</b><small>{it.kind}</small><span>₦{it.price.toLocaleString()}</span><button onClick={()=>checkout(['ember-mask','night-ops','volt-wrap'][i])}>BUY SECURELY</button></div>)}</div></div>
   <div className="sponsor-banner"><div><p className="eyebrow">PARTNER WITH BATTLE X</p><h2>SPONSOR A TOURNAMENT.</h2><p>Reach competitive players through clearly labelled sponsored events.</p></div><button className="outline-btn" onClick={()=>action('Sponsorship enquiry','Contact form not connected yet')}>BECOME A SPONSOR <ArrowUpRight size={16}/></button></div>
   <div className="privacy-note"><ShieldCheck/><div><b>YOUR PRIVACY COMES FIRST</b><p>We do not convert mobile data usage into revenue, secretly meter connections, or sell personal browsing data. Your network provider charges for data. Advertising and tracking must be disclosed and consented to where required.</p></div></div>
  </>}
 </section>
}
