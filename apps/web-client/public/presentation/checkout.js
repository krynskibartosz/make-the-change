'use strict';

const scenarios={
  boutique:{label:'Boutique partenaire',name:'Miel d’Eucalyptus',detail:'Ilanga Nature · pot de 140 g',description:'D’un panier invité à la livraison, au paiement et au récapitulatif de commande.',img:'miel-250.webp',entry:'/fr/products/miel-eucalyptus-ilanga',steps:['Panier','Livraison','Paiement','Vérification'],base:700,ref:'LIS-2048'},
  producteur:{label:'Soutien producteur',name:'Oliveraie toscane',detail:'Sassari · Sardaigne',description:'Soutenez l’oliveraie avec ou sans contrepartie, puis retrouvez votre contribution dans le récapitulatif.',img:'oliveraie.webp',entry:'/fr/projects/oliviers-sardaigne',steps:['Soutien','Contact','Paiement','Vérification'],base:4000,ref:'SOU-1064'},
  terrain:{label:'Soutien terrain',name:'Restauration des récifs coralliens',detail:'Île de Cilik · Indonésie',description:'Choisissez un montant pour le projet de terrain, payez et retrouvez la confirmation du soutien.',img:'cilik.webp',entry:'/fr/projects/recifs-coraux-karimunjawa',steps:['Montant','Contact','Paiement','Vérification'],base:2000,ref:'SOU-1065'}
};
const tiers=[
  {id:'libre',name:'Soutenir l’oliveraie',detail:'Sans contrepartie',cents:4000},
  {id:'bouteille',name:'Bouteille d’huile d’olive',detail:'Une bouteille et les nouvelles du projet',cents:8000},
  {id:'coffret',name:'Coffret de l’oliveraie',detail:'Une sélection du producteur et les nouvelles du projet',cents:15000}
];
const addresses=[
  {name:'Camille Dupont',line:'12 rue des Jardins',town:'1000 Bruxelles · Belgique',email:'camille@example.com'},
  {name:'Camille Dupont',line:'8 avenue des Tilleuls',town:'1348 Louvain-la-Neuve · Belgique',email:'camille@example.com'}
];
const formats={140:{label:'140 g',cents:550,img:'miel.webp'},250:{label:'250 g',cents:700,img:'miel-250.webp'}};
const contacts=['camille@example.com','camille.dupont@example.com'];
const storageKey='lisiaro-presentation-v2';
const queries=new URLSearchParams(location.search);
const deliveries=[
  {id:'domicile',name:'Livraison à domicile',detail:'Livraison estimée sous 3 à 5 jours ouvrables',cents:650},
  {id:'relais',name:'Retrait en point relais',detail:'Disponible sous 3 à 5 jours ouvrables',cents:450}
];
const payments=[{id:'card',name:'Carte bancaire',detail:'Visa · •••• 4242'},{id:'bank',name:'Bancontact',detail:'Compte bancaire · •••• 0204'}];
const root=document.querySelector('#content');
const restart=document.querySelector('#restart');
const money=(n)=>new Intl.NumberFormat('fr-BE',{style:'currency',currency:'EUR'}).format(n/100);
const wantsDecline=queries.get('etat')==='refus';
let state=null, timer=0;
const icon=(mark)=>'<span aria-hidden="true">'+mark+'</span>';
const currentTier=()=>tiers.find(t=>t.id===state.tier);
const isShop=()=>state.kind==='boutique';
const requiresAddress=()=>isShop()||(state.kind==='producteur'&&state.tier!=='libre');
const delivery=()=>deliveries.find(d=>d.id===state.delivery);
const address=()=>addresses[state.address];
const payment=()=>payments.find(p=>p.id===state.payment);
const email=()=>contacts[state.contact];
const format=()=>formats[state.format];
const itinerary=()=>state.kind==='producteur'&&requiresAddress()?['Soutien','Livraison','Paiement','Vérification']:scenarios[state.kind].steps;
const amount=()=>isShop()?format().cents*state.quantity:(state.kind==='producteur'?currentTier().cents:state.cents);
const shipping=()=>requiresAddress()?(isShop()?delivery().cents:0):0;
const full=()=>amount()+shipping();
const text=(label,content)=>'<div class="line"><span>'+label+'</span><span>'+content+'</span></div>';
const primary=(label,action='next',extra='')=>'<button type="button" class="primary" data-action="'+action+'" '+extra+'>'+label+'</button>';
const option=(name,detail,action,val,selected,price='')=>'<button class="option'+(selected?' selected':'')+'" type="button" data-action="'+action+'" data-val="'+val+'" aria-pressed="'+selected+'"><span class="radio" aria-hidden="true"></span><span><strong>'+name+'</strong>'+(detail?'<small>'+detail+'</small>':'')+'</span>'+(price?'<span class="amount">'+price+'</span>':'')+'</button>';
function start(kind, fixture={}){
  if(!Object.hasOwn(scenarios,kind))return;
  state={kind,step:0,quantity:1,format:fixture.format==='140'?'140':'250',
    tier:tiers.some(t=>t.id===fixture.tier)?fixture.tier:'libre',
    address:0,contact:0,delivery:'domicile',payment:'card',cents:2000,error:false,declined:false,
    pending:false,done:false,edit:false,news:false,account:null};
  render(true);
}
function home(){
  clearTimeout(timer);
  state=null;
  clearPresentation();
  render(true);
}
function clearPresentation(){
  try { sessionStorage.removeItem(storageKey); } catch {}
}
function browse(kind){
  if(!Object.hasOwn(scenarios,kind))return;
  if(queries.get('direct')==='1'||wantsDecline){start(kind);return;}
  try { sessionStorage.setItem(storageKey,JSON.stringify({kind,since:Date.now(),status:'browse'})); }
  catch { start(kind);return; }
  location.assign(scenarios[kind].entry);
}
function restoredCheckout(){
  if(queries.get('continuer')!=='1')return null;
  try {
    const m=JSON.parse(sessionStorage.getItem(storageKey)??'null');
    if(m?.status==='checkout'&&Object.hasOwn(scenarios,m.kind)&&Number.isSafeInteger(m.since)&&m.since<=Date.now()&&Date.now()-m.since<=3600_000)return m;
  }catch{}
  return null;
}
function cover(){
  return '<section class="intro"><div><p class="eyebrow">Espace de présentation</p><h1 id="page-title" tabindex="-1">Soutenir, à votre façon.</h1><p class="lead">Du panier aux projets de terrain, découvrez trois façons de contribuer avec Lisiaro.</p></div><p class="entry-note">Vous entrez dans la démo Lisiaro. Les coordonnées sont fictives et aucun paiement ni aucune commande ne seront envoyés.</p></section><div class="choices">'+Object.entries(scenarios).map(([key,v])=>'<button class="case" type="button" data-action="start" data-val="'+key+'"><img src="/presentation/'+v.img+'" alt="" width="360" height="210"><span class="case-body"><span class="eyebrow">'+v.label+'</span><strong>'+v.name+'</strong><span class="muted">'+v.description+'</span><span class="presenter-link">Voir la fiche '+icon('↗')+'</span></span></button>').join('')+'</div>';
}
function summary(){
  const s=scenarios[state.kind];
  const sub=isShop()?state.quantity+' × '+format().label+' · Ilanga Nature':s.detail;
  const priceLabel=isShop()?'Articles':'Soutien';
  const deliveryLabel=requiresAddress()?(isShop()?text('Livraison',money(shipping())):text('Livraison de la contrepartie','Incluse')):'';
  return '<aside class="summary" aria-label="Récapitulatif"><p class="eyebrow">'+s.label+'</p><h2>'+ (state.done?'Votre récapitulatif':'Récapitulatif')+'</h2><div class="summary-head"><img src="/presentation/'+(isShop()?format().img:s.img)+'" alt="" width="68" height="64"><div><strong>'+s.name+'</strong><small>'+sub+'</small></div></div>'+text(priceLabel,money(amount()))+deliveryLabel+'<div class="total"><span>'+(state.done?'Montant':'Total')+'</span><strong data-total>'+money(full())+'</strong></div></aside>';
}
function stepper(){
  return '<ol class="progress" aria-label="Étapes">'+itinerary().map((n,i)=>'<li class="'+(i===state.step?'current':i<state.step?'completed':'')+'"'+(i===state.step?' aria-current="step"':'')+'><span class="step-dot" aria-hidden="true">'+(i<state.step?'✓':i+1)+'</span>'+n+'</li>').join('')+'</ol>';
}
const addressBlock=()=>'<address class="address"><strong>'+address().name+'</strong><br>'+address().line+'<br>'+address().town+'</address>';
function contactChoices(){
  return '<section class="section"><p class="section-label">E-mail de confirmation</p>'+
    contacts.map((mail,i)=>option(mail,i===0?'Adresse de contact':'Autre adresse de contact','contact',i,state.contact===i)).join('')+
    '<p class="payment-hint">Utilisé pour le récapitulatif et les informations liées à votre '+(isShop()?'commande':'soutien')+'. Aucun compte nécessaire.</p></section>';
}
function selectStep(step){
  if(step==='Panier') return '<div class="panel"><div class="row"><div><strong>Miel d’Eucalyptus · '+format().label+'</strong><p class="muted">Ilanga Nature</p></div><strong>'+money(format().cents)+'</strong></div><div class="quantity" aria-label="Quantité"><button type="button" data-action="minus" aria-label="Diminuer la quantité" '+(state.quantity<=1?'disabled':'')+'>−</button><strong data-qty>'+state.quantity+'</strong><button type="button" data-action="plus" aria-label="Augmenter la quantité" '+(state.quantity>=5?'disabled':'')+'>+</button></div></div>';
  if(step==='Soutien') return '<p class="section-label">Choisir une formule</p>'+tiers.map(t=>option(t.name,t.detail,'tier',t.id,state.tier===t.id,money(t.cents))).join('');
  if(step==='Montant') return '<p class="section-label">Choisir un montant</p>'+[2000,5000,10000,15000].map(v=>option(money(v),null,'amount',v,state.cents===v)).join('');
  if(step==='Contact')return contactChoices();
  if(step==='Livraison'){
    const modes=isShop()?'<section class="section"><p class="section-label">Mode de livraison</p>'+deliveries.map(d=>option(d.name,d.detail,'delivery',d.id,state.delivery===d.id,money(d.cents))).join('')+'</section>':'<section class="section"><p class="section-label">Mode de livraison</p><div class="panel"><strong>Livraison à domicile incluse</strong><p class="muted">Le producteur expédie votre contrepartie.</p></div></section>';
    return contactChoices()+'<section class="section"><p class="section-label">Adresse pour '+(isShop()?'la commande':'la contrepartie')+'</p>'+addresses.map((a,i)=>option(a.line,a.town,'address',i,state.address===i)).join('')+'</section>'+modes;
  }
  if(step==='Paiement') return '<p class="section-label">Moyen de paiement</p>'+payments.map(p=>option(p.name,p.detail,'payment',p.id,state.payment===p.id)).join('')+(state.error?'<p role="alert" class="notice-error">Le paiement a été refusé. Sélectionnez de nouveau votre moyen de paiement, puis réessayez.</p>':'');
  if(step==='Vérification'){
    const item=isShop()?state.quantity+' × '+scenarios.boutique.name:scenarios[state.kind].name;
    const type=state.kind==='producteur'?currentTier().name:scenarios[state.kind].label;
    const change=label=>'<button type="button" class="edit" data-action="edit" data-val="'+label+'">Modifier<span class="skip"> '+label+'</span></button>';
    return '<div class="panel row"><div><strong>'+item+'</strong><p class="muted">'+type+'</p></div>'+change(itinerary()[0])+'</div>'+
    (requiresAddress()?'<div class="panel row"><div><p class="section-label">'+(isShop()?delivery().name:'Livraison de la contrepartie')+'</p>'+addressBlock()+'</div>'+change('Livraison')+'</div>':'')+
    '<div class="panel row"><div><p class="section-label">E-mail de confirmation</p><strong>'+email()+'</strong></div>'+change(requiresAddress()?'Livraison':'Contact')+'</div>'+
    '<div class="panel row"><div><p class="section-label">Paiement</p><strong>'+payment().name+'</strong><p class="muted">'+payment().detail+'</p></div>'+change('Paiement')+'</div>';
  }
  return '';
}
function heading(step){
  return ({Panier:['Votre panier','Vérifiez votre sélection avant de passer à la livraison.'],Soutien:['Choisir votre soutien','Avec ou sans contrepartie, à vous de choisir.'],Montant:['Votre contribution','Choisissez le montant que vous souhaitez consacrer à ce projet.'],Contact:['Votre e-mail','Retrouvez votre confirmation et les informations liées à votre soutien. Aucun compte n’est nécessaire.'],Livraison:['Coordonnées et livraison','Sélectionnez l’adresse et vérifiez les modalités de livraison.'],Paiement:['Moyen de paiement','Sélectionnez le moyen de paiement à utiliser.'],Vérification:[isShop()?'Vérifier la commande':'Vérifier le soutien','Relisez le récapitulatif avant de confirmer.']})[step];
}
function flow(){
  const i=itinerary(),step=i[state.step], [title,subtitle]=heading(step);
  const cta=state.pending?'Paiement en cours…':step==='Vérification'?'Payer '+money(full()):state.edit?'Enregistrer et revenir':step==='Panier'?'Continuer sans compte':step==='Paiement'?'Vérifier et continuer':step==='Livraison'?'Continuer vers le paiement':'Continuer';
  return '<section class="flow" aria-busy="'+state.pending+'"><button class="back" type="button" data-action="back" '+(state.pending?'disabled':'')+'>'+icon('←')+' Retour</button>'+stepper()+'<h1 id="page-title" tabindex="-1">'+title+'</h1><p class="lead">'+subtitle+'</p><div class="layout"><div class="main-col">'+selectStep(step)+'<div class="action-row">'+primary(cta,step==='Vérification'?'pay':'next',state.pending?'disabled':'')+'</div>'+(state.pending?'<p role="status" class="payment-hint">Validation du paiement…</p>':'')+'</div>'+summary()+'</div></section>';
}
function done(){
  const s=scenarios[state.kind];
  const subject=isShop()?'la commande':'le soutien';
  return '<section class="confirmation"><div class="success-mark" aria-hidden="true">✓</div><p class="eyebrow">'+(isShop()?'Commande '+s.ref:'Soutien '+s.ref)+'</p><h1 tabindex="-1" id="page-title">'+(isShop()?'Commande confirmée.':'Merci pour votre soutien.')+'</h1><p class="lead">'+(isShop()?'Votre commande est enregistrée. Retrouvez ci-dessous les informations de livraison et votre moyen de paiement.':'Votre contribution à ce projet est enregistrée. Retrouvez les détails du soutien ci-dessous.')+'</p><div class="layout"><div class="main-col"><div class="panel receipt-main"><p class="section-label">Montant payé</p><strong>'+money(full())+'</strong><p class="muted">'+payment().name+' · '+payment().detail.split(' · ').at(-1)+'</p></div>'+
    (requiresAddress()?'<div class="panel"><p class="section-label">'+(isShop()?delivery().name:'Livraison de la contrepartie')+'</p>'+addressBlock()+'</div>':'')+
    '<div class="panel"><p class="section-label">E-mail de confirmation</p><strong>'+email()+'</strong></div>'+
    (!isShop()?'<div class="panel"><div class="row"><div><strong>Nouvelles du projet</strong><p class="muted">Recevoir les actualités de ce projet par e-mail.</p></div><button type="button" class="edit" aria-pressed="'+state.news+'" data-action="news">'+(state.news?'Désactiver':'Activer')+'</button></div></div>':'')+
    '<div class="panel account-panel"><p class="eyebrow">Votre espace Lisiaro</p><h2>Tout retrouver au même endroit.</h2><p class="muted">Suivez '+subject+', retrouvez l’historique de vos actions et découvrez vos avantages partenaires.</p>'+
    '<div class="action-row">'+primary('Créer mon compte','register')+'<button type="button" class="edit" data-action="signin">Se connecter</button></div></div>'+
    '<div class="action-row"><button type="button" class="edit" data-action="home">Voir les autres parcours</button></div></div>'+summary()+'</div></section>';
}
function account(){
  const isNew=state.account==='register';
  const complete=state.account==='complete';
  return '<section class="flow"><button type="button" class="back" data-action="receipt">← Retour à la confirmation</button><p class="eyebrow">Votre espace Lisiaro</p><h1 tabindex="-1" id="page-title">'+(complete?'Votre espace personnel.':isNew?'Créer votre compte.':'Retrouver votre compte.')+'</h1><p class="lead">'+(complete?'L’historique et vos avantages se retrouvent dans le même espace.':'Réutilisez l’e-mail de confirmation pour retrouver votre historique et vos avantages.')+'</p><div class="layout"><div class="main-col"><div class="panel"><p class="section-label">E-mail</p><strong>'+email()+'</strong></div><div class="action-row">'+primary(complete?'Retour à la confirmation':isNew?'Continuer avec cet e-mail':'Recevoir un lien de connexion',complete?'receipt':'account-confirm')+'</div></div>'+summary()+'</div></section>';
}
function render(focus=false, retainAction=''){
  restart.hidden=!state;
  restart.disabled=!!state?.pending;
  root.innerHTML=state?(state.account?account():state.done?done():flow()):cover();
  if(focus){document.querySelector('#page-title')?.focus();window.scrollTo(0,0);}
  if(retainAction){const node=Array.from(root.querySelectorAll('button[data-action]')).find(el=>el.dataset.action===retainAction&&!el.disabled);node?.focus({preventScroll:true});}
}
function select(action,val){
  if(action==='tier')state.tier=tiers.find(t=>t.id===val)?.id??state.tier;
  if(action==='address')state.address=Number(val)===1?1:0;
  if(action==='delivery')state.delivery=val==='relais'?'relais':'domicile';
  if(action==='contact')state.contact=Number(val)===1?1:0;
  if(action==='payment'){state.payment=val==='bank'?'bank':'card';state.error=false;}
  if(action==='amount')state.cents=[2000,5000,10000,15000].includes(Number(val))?Number(val):state.cents;
  render();
  Array.from(root.querySelectorAll('button[data-action]')).find(el=>el.dataset.action===action&&el.dataset.val===val)?.focus({preventScroll:true});
}
restart.addEventListener('click',home);
root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(!b||b.disabled)return;
  const {action,val}=b.dataset;
  if(action==='start'){browse(val);return;}
  if(!state||state.pending)return;
  if(action==='home'){home();return;}
  if(state.done&&action==='news'){state.news=!state.news;render(false,'news');return;}
  if(state.done&&['register','signin','receipt','account-confirm'].includes(action)){
    state.account=action==='receipt'?null:action==='account-confirm'?'complete':action;
    render(true);return;
  }
  if(action==='minus'||action==='plus'){
    state.quantity=Math.min(5,Math.max(1,state.quantity+(action==='plus'?1:-1)));
    render(false,action);return;
  }
  if(['tier','address','delivery','payment','amount','contact'].includes(action)){select(action,val);return;}
  if(action==='back'){
    if(state.edit){state.edit=false;state.step=itinerary().length-1;}
    else if(state.step>0)state.step--;
    else {home();return;}
    render(true);return;
  }
  if(action==='edit'){
    const newStep=itinerary().indexOf(val);
    if(newStep>=0){state.edit=true;state.step=newStep;render(true);}
    return;
  }
  if(action==='next'){
    if(state.edit){state.edit=false;state.step=itinerary().length-1;}
    else state.step=Math.min(itinerary().length-1,state.step+1);
    render(true);return;
  }
  if(action==='pay'&&itinerary()[state.step]==='Vérification'){
    state.pending=true;render();
    timer=setTimeout(()=>{
      if(!state)return;
      state.pending=false;
      if(wantsDecline&&!state.declined){state.declined=true;state.error=true;state.step=itinerary().indexOf('Paiement');render(true);return;}
      state.done=true;render(true);
    },520);
  }
});
document.querySelectorAll('[data-exit]').forEach(a=>a.addEventListener('click',clearPresentation));
const restored=restoredCheckout();
if(restored) start(restored.kind,restored);else render();
