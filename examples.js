// Public, standalone teaching examples. No connection to the private applications.
'use strict';
const fr = document.documentElement.lang.startsWith('fr');
const t = (en, qc) => fr ? qc : en;
const promptText = document.querySelector('#prompt');
const controls = document.querySelector('#actions');
const result = document.querySelector('#readout');
const row = (a,b) => '<div class="row"><b>'+a+'</b><span>'+b+'</span></div>';
function show(title,rows,detail) {
  result.innerHTML = '<div class="big">'+title+'</div>'+rows+'<p class="result">'+detail+'</p>';
}
function action(label,fn,secondary=false) {
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=fn;
  if(secondary) b.className='secondary';
  controls.append(b);
  return b;
}
const reset = fn=>action(t('Reset','Recommencer'),fn,true);

function spotline() {
  let conflict=true, member=null;
  promptText.textContent=t('The 8 a.m. class is full. Maya joined the waitlist first, but has Pilates at 8:15. Free a spot, then reset and try cancelling her Pilates booking first.','Le cours de 8 h est complet. Maya est la première sur la liste, mais elle a un cours de Pilates à 8 h 15. Libérez une place, puis recommencez en annulant d’abord sa réservation de Pilates.');
  const open=action(t('Free a spot','Libérer une place'),()=>{member=conflict?'Sam':'Maya';draw()});
  const cancel=action(t('Cancel Pilates','Annuler le Pilates'),()=>{conflict=false;draw()},true);
  reset(()=>{member=null;conflict=true;draw()});
  function draw(){
    open.disabled=!!member;
    cancel.disabled=!conflict || !!member;
    const booked=t('Booked','Inscription confirmée');
    const next=t('First in line','Au premier rang');
    show(member ? member+t(' gets the spot',' obtient la place') : t('6 of 6 booked','6 places sur 6'),
      row('Maya',member==='Maya'?booked:member?next:conflict?t('1st · conflict','1er rang · conflit'):next)
      +row('Sam',member==='Sam'?booked:member?next:t('2nd · available','2e rang · disponible')),
      member==='Sam'?t('Maya keeps her place. She can take the next opening once the conflict clears.','Maya conserve son rang et pourra obtenir la prochaine place si le conflit est réglé.'):
      member?t('Maya is now eligible and joined first. Sam stays on the list.','Maya est disponible et a priorité. Sam reste sur la liste.'):
      t('The first available member gets the next opening.','La prochaine place revient à la première personne disponible.'));
  }
  draw();
}
function routelab() {
  let short=false,closed=false;
  promptText.textContent=t('Marina → University. The shorter route uses slower streets. Switch the route preference and test a closure of the South Bridge.','Marina → University. Le plus court chemin emprunte des rues plus lentes. Changez de critère et essayez de fermer le pont Sud.');
  const fast=action(t('Fastest','Plus rapide'),()=>{short=false;draw()},true);
  const dist=action(t('Shortest','Plus court'),()=>{short=true;draw()},true);
  const bridge=action('',()=>{closed=!closed;draw()});
  function draw(){
    fast.setAttribute('aria-pressed',String(!short));dist.setAttribute('aria-pressed',String(short));
    bridge.textContent=closed?t('Reopen South Bridge','Rouvrir le pont Sud'):t('Close South Bridge','Fermer le pont Sud');
    const [seconds,km,dij,astar] = short?[722,6.581,closed?20:22,11]:closed?[658,8.270,18,17]:[552,8.068,22,15];
    show(Math.floor(seconds/60)+' min '+(seconds%60)+' s',
      row(t('Distance','Distance'),km.toFixed(2).replace('.',fr?',':'.')+' km')+
      row(t('Stops examined','Arrêts examinés'),'Dijkstra '+dij+' · A* '+astar)+
      row(t('South Bridge','Pont Sud'),closed?t('Closed','Fermé'):t('Open','Ouvert')),
      short?t('The shortest route avoids the South Bridge. Its time stays the same.','Le trajet le plus court évite le pont Sud. Sa durée ne change pas.'):
      closed?t('The detour adds 1 min 46 s.','Le détour ajoute 1 min 46 s.'):t('The fastest route saves 2 min 50 s over the shortest.','Le trajet le plus rapide fait gagner 2 min 50 s.'));
  }
  draw();
}
function snowshift() {
  promptText.textContent=t('The next available departure slots are at 48 and 70 seconds, with snow clearing in between. Treatment takes 8 seconds and protects the plane for 18 seconds. You need clearance before protection expires. Try a start time.','Les départs possibles sont à 48 et à 70 secondes. La piste est déneigée entre les deux. Le traitement dure 8 secondes et protège l’avion pendant 18 secondes. Il faut obtenir le feu vert avant l’expiration. Choisissez le début du traitement.');
  const choices=[39,43,54];
  const keys=choices.map(s=>action(s+' s',()=>draw(s),true));
  function draw(s){
    keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(s===choices[i])));
    const ready=s+8, expires=ready+18;
    const clearance=ready<=48?48:70;
    show(clearance>=expires?t('Treat again','À refaire'):t('Cleared at ','Feu vert à ')+clearance+' s',
     row(t('Ready','Avion prêt'),ready+' s')+row(t('Protection ends','Fin de la protection'),expires+' s')+row(t('Runway','Piste'),t('Closed 56–70 s','Fermée de 56 à 70 s')),
     ready<=48?t('A clearance before the sweep lets the flight leave.','Une autorisation avant le déneigement permet le départ.'):
     clearance>=expires?t('The protection runs out before the runway reopens.','La protection expire avant la réouverture de la piste.'):
     t('Protection is still valid when the runway reopens.','La protection est encore valide quand la piste rouvre.'));
  }
  draw(39);
}
function shiftledger(){
  promptText.textContent=t('Both supervisors opened batch QC-024 at version 0. The first flags a missing label. Try the other supervisor’s outdated release request, then correct the issue.','Les deux responsables consultent la version 0 du lot QC-024. Le premier signale une étiquette manquante. Essayez de libérer le lot avec l’ancienne version, puis corrigez le problème.');
  const steps=[t('Place hold','Bloquer le lot'),t('Try stale release','Essayer l’ancienne version'),t('Replace label','Remplacer l’étiquette'),t('Release batch','Libérer le lot')];
  const explanations=[t('24 units await review.','24 pièces à vérifier.'),t('The hold increments the version.','Le blocage incrémente la version.'),t('The request conflicts with version 1. No event is added.','La demande entre en conflit avec la version 1. Aucun événement ajouté.'),t('The correction reopens the batch for review.','La correction permet une nouvelle vérification.'),t('All four events are kept in order.','Les quatre événements sont conservés dans l’ordre.')];
  let step=0;
  const next=action('',()=>{step++;draw()});
  reset(()=>{step=0;draw()});
  function draw(){
    next.disabled=step===4;
    next.textContent=steps[step]||t('Complete','Terminé');
    const v=[0,1,1,2,3][step];
    show(step===2?t('409 Conflict','409 Conflit'):['OPEN','HELD','OPEN','RELEASED'][v],
      ['CREATE','HOLD','REWORK','RELEASE'].slice(0,v+1).map((e,i)=>row('v'+i,e)).join(''),explanations[step]);
  }
  draw();
}
({spotline,routelab,snowshift,shiftledger})[document.querySelector('[data-scenario]').dataset.scenario]();
