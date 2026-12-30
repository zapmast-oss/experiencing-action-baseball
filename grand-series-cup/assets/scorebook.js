// Grand Series Cup · offline almanac, September 1981
const scorebook=(()=>{
 const book=document.getElementById('scorebook'),body=book.querySelector('section'),heading=book.querySelector('h2');
 const clubs=d=>[d.champ,d.runner],city=name=>name.slice(0,name.lastIndexOf(' ')),nick=name=>name.split(' ').at(-1);
 const date=(g,long=false)=>(g.month===11?(long?'November':'Nov'):(long?'October':'Oct'))+' '+g.day;
 const team=(a,b)=>'<span class="'+(a.r>b.r?'won':'')+'">'+a.city+' <b>'+a.r+'</b></span>';
 const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const last=d=>String(d.games.length-1);
 const link=(path,label)=>'<a title="View on EAB in a new tab" href="'+path+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
 let active=null;
 function summary(d){
   active=d;
   const rows=d.games.map((g,i)=>{
    const [a,b]=g.clubs;
    return `<tr><th scope="row"><button class="line" aria-haspopup="dialog" title="Game ${i+1} line score" aria-label="Open Game ${i+1} line score" data-page="${i}">${i+1}</button></th><td>${date(g)}</td><td>${team(a,b)}</td><td>${team(b,a)}</td><td>${g.innings}</td></tr>`;
   }).join('');
   return `<div class="kicker">${d.year} &nbsp; / &nbsp; ${d.year===1972?'Inaugural ':''}Grand Series</div>
   <div class="winner"><h2>${d.champ}</h2><strong>4–${d.wins[d.runner]}</strong></div>
   <div class="opponent">over the ${d.runner}</div>
   <p class="recap">${stories[d.year][0]}</p>
   <table class="scores" aria-label="${d.year} Grand Series results. Select a game for its line score.">
   <thead><tr><th>Game</th><th>Date</th><th>Visitor</th><th>Home</th><th>Inn.</th></tr></thead><tbody>${rows}</tbody></table>
   <div class="honors"><div><span class="kicker">Series MVP${d.champ!==d.mvpClub?' · '+city(d.mvpClub):''}</span>${d.mvp}</div><div><span class="kicker">${nick(d.champ)} manager</span>${d.manager}</div></div>
   <div class="library"><button aria-haspopup="dialog" data-page="${last(d)}">Line scores</button><button aria-haspopup="dialog" data-page="players">Players &amp; MVP</button><button aria-haspopup="dialog" data-page="roster">Championship Roster</button><button aria-haspopup="dialog" data-page="sources">Sources</button></div>`;
 }
 function pageLink(page,text,current){
   const name=/^\d+$/.test(text)?' aria-label="Game '+text+'"':'';
   return '<button'+name+' data-page="'+page+'" aria-pressed="'+(page===current)+'">'+text+'</button>';
 }
 const result=(g,label='EAB score register ↗')=>link(active.scorePage+'#'+active.scoreAnchors[g.id],label);
 const player=(id,name)=>{
   const text=safe(name)+(active.fromLog.includes(id)?' †':'');
   return active.rows[id]?link(active.register+'#'+active.rows[id],text):'<span>'+text+'</span>';
 };
 function names(club,kind){
   return Object.entries(active.players).filter(([,p])=>p[0]===city(club).toUpperCase()&&p[1]===kind)
    .sort((a,b)=>a[1][2].split(' ').at(-1).localeCompare(b[1][2].split(' ').at(-1)))
    .map(([id,[,,name,games]])=>'<li>'+player(id,name)+'<small>'+games.join(' ')+'</small></li>').join('');
 }
 function appearances(club){
   return '<section><h3>'+club+'</h3>'+['BATTING','PITCHING'].map(k=>'<div class="kicker">'+k+' <small>Games</small></div><ul>'+names(club,k)+'</ul>').join('')+'</section>';
 }
 function inningTable(g){
  const th=g.clubs[0].inning.map((_,i)=>'<th>'+(i+1)+'</th>').join('');
  const lines=g.clubs.map(c=>'<tr><th scope="row">'+active.abbr[c.city]+'</th>'+c.inning.map(s=>'<td>'+s+'</td>').join('')+'<td class="total">'+c.r+'</td><td>'+c.h+'</td><td>'+c.e+'</td></tr>').join('');
  return '<div class="box" tabindex="0" role="region" aria-label="Inning scores, scroll sideways if needed"><table aria-label="Inning by inning"><thead><tr><th>Club</th>'+th+'<th class="total">R</th><th>H</th><th>E</th></tr></thead><tbody>'+lines+'</tbody></table></div>';
 }
 function openPage(page){
   const d=active,{year,games,manager,coach,mvp,mvpClub}=d;
   const n=Number(page),isGame=Number.isInteger(n);
   book.querySelector('.kicker').textContent=year+'  /  Grand Series';
   const tabs=pageLink(isGame?page:last(d),'Line scores',page)+pageLink('players','Players &amp; MVP',page)+pageLink('roster','Championship Roster',page)+pageLink('sources','Sources',page);
   let content='';
   if(isGame){
     const g=games[n], [a,b]=g.clubs;
     heading.textContent='Game '+(n+1)+'  ·  '+date(g,true);
     const picks=games.map((_,i)=>pageLink(String(i),String(i+1),page)).join('');
     content=`<div class="games" role="group" aria-label="Choose a game">${picks}</div>
     <h3>${a.city} ${a.r} &nbsp;·&nbsp; ${b.city} ${b.r}</h3>
     <p>${g.park}, ${b.city} &nbsp; / &nbsp; ${g.innings} innings</p>
     ${inningTable(g)}<p class="highlight">${stories[year][n+1]}</p>
     <div class="refs"><div class="kicker">ABL Prime &nbsp; / &nbsp; ${year} almanac</div>
     <p>Box score and game log ${g.id} · Private archive</p>
     ${result(g,'View the final score on EAB ↗')}</div>`;
   }else if(page==='players'){
     heading.textContent='Players & MVP';
     const [ab,r,h,rbi]=d.lines.reduce((a,line)=>a.map((v,i)=>v+line[i]),[0,0,0,0]);
     const [cab,,ch,crbi]=d.lines.at(-1);
     const position={C:'catcher','1B':'first baseman','3B':'third baseman',SS:'shortstop',LF:'left fielder',RF:'right fielder'}[d.pos];
     const extra=d.fromLog.length>0;
     content=`<h3>${mvp} &nbsp;·&nbsp; Series MVP</h3>
     <p class="highlight">${city(mvpClub)}’s ${position} went ${h}-for-${ab} (${(h/ab).toFixed(3).slice(1)}) with ${rbi} RBI in ${games.length===7?'seven':'five'} games. He went ${ch}-for-${cab}${crbi?' with '+crbi+' RBI':''} in the clincher.</p>
     <p>${city(d.champ)} manager &nbsp; ${safe(manager)}</p>
     <div class="refs"><div class="kicker">Series appearances</div>
     <p>Numbers show games played. The box scores omit unused roster members.</p>
     <p>Linked names open regular-season records on EAB. Names without a verified match appear as plain text.</p>
     ${extra?'<p>† The game log supplies the full name where a player report is missing.</p>':''}</div>
     <div class="lists">${clubs(d).map(appearances).join('')}</div>`;
   }else if(page==='roster'){
     heading.textContent='Championship Roster';
     const photo='media/roster-'+year+'.png';
     content=`<h3>${safe(d.champ)} &middot; ${year} Grand Champions</h3>
     <p class="highlight">Manager: ${safe(manager)}</p>
     <p>Championship-season roster as shown in OOTP history. This includes players pictured in the season record; it is not limited to Grand Series appearances.</p>
     <a class="roster-open" href="${photo}" target="_blank" rel="noopener noreferrer">Open full-size roster &#8599;</a>
     <a class="roster-photo" href="${photo}" target="_blank" rel="noopener noreferrer" aria-label="Open ${year} ${safe(d.champ)} championship roster at full size"><img src="${photo}" alt="${year} ${safe(d.champ)} championship-season roster, manager, player portraits and statistics" width="903" loading="eager"></a>
     <p class="offnote">Source: OOTP Action Baseball League history, Champions view. Original championship roster imagery; generic OOTP trophy omitted.</p>`;
   }else{
     heading.textContent='Sources';
     const forum=year===1977?'post 5049449':'thread 347069';
     content=`<h3>${year} Grand Series</h3>
     <p>${link(d.scorePage,'Season almanac ↗')} &nbsp; · &nbsp; ${link(d.register,'Regular-season players ↗')}</p>
     <p>Experiencing Action Baseball lists the champion and final scores. The links below open the dated results in a new tab.</p>
     <ul>${games.map((g,i)=>'<li>Game '+(i+1)+' · '+date(g)+'<span>'+result(g,g.clubs.map(c=>d.abbr[c.city]+' '+c.r).join(' – ')+' ↗')+'</span></li>').join('')}</ul>
     <div class="refs"><div class="kicker">Private sources · ABL Prime</div>
     <p>The ${year} almanac calls this round the Grand Championship Series. Both club schedules and the ${games.length} box scores agree. Game logs and box scores document the highlights, appearances and batting lines.</p>
     <p><strong>Series MVP</strong> · ${mvp}, ${mvpClub}. League and club news, ${date(games.at(-1),true)}, and player record ${d.mpid}.</p>
     <p><strong>Manager</strong> · ${manager}. ${d.champ} personnel and managing history, record ${coach}.</p>
     <p>Championship index, April 1981. Full box scores, game logs, profiles and news reports remain in the private archive.</p></div>
     <div class="refs"><div class="kicker">Further reading · OOTP forums</div>
     <p>The Action Baseball League, ${forum}. ABL Prime, thread 336668.${year===1972?' The Baseball Observer, thread 366841, on Atlanta’s first crown.':''}</p></div>`;
   }
   body.innerHTML='<div class="tabs">'+tabs+'</div>'+content+'<p class="offnote">External records need a connection. Scores and stories remain here if EAB is unavailable.</p>';
   const wasOpen=book.open;
   if(!wasOpen)book.showModal();
   book.scrollTop=0;
   if(wasOpen)(book.querySelector('.games [aria-pressed=true]')||book.querySelector('.tabs [aria-pressed=true]')).focus({preventScroll:true});
 }
 for(const node of [document.getElementById('story'),book]){
  node.addEventListener('click',e=>{
    const b=e.target.closest('button[data-page]');
    if(b)openPage(b.dataset.page);
  });
 }
 book.querySelector('.dismiss').onclick=()=>book.close();
 return {summary};
})();