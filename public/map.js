// Carte vivante de Néréth (client) — source : Dossier maître V4.0, annexes B et C.
(function(){
  const NS='http://www.w3.org/2000/svg';
  if(!document.getElementById('nmap-svg'))return;
  const svg=document.getElementById('nmap-svg');
  const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};

  /* ---------- géométrie : segments partagés entre États ---------- */
  const S={
    CN:[[135,285],[142,230],[165,175],[205,125],[270,95],[350,75],[430,68],[520,88],[610,80],[700,62],[790,75],[870,72],[950,100],[1005,150],[1030,215],[1030,290]],
    CE:[[1030,290],[1050,350],[1052,420],[1035,490],[1018,550],[1000,600]],
    CSE:[[1000,600],[1008,650],[985,705],[950,755],[905,800],[860,835],[815,848],[775,838],[740,810],[700,785],[650,755],[610,710],[585,670],[570,640]],
    CDS:[[570,640],[540,658],[500,664],[455,652],[425,628],[400,600]],
    CVSW:[[400,600],[350,596],[300,588],[245,570],[190,545],[145,510],[118,468],[108,420],[110,370],[122,325],[135,285]],
    BNV:[[135,285],[200,295],[262,302],[330,278],[390,250]],
    BND:[[390,250],[450,285],[520,290],[600,268],[660,285],[710,300]],
    BNE:[[710,300],[760,280],[810,268],[860,288],[910,300],[970,285],[1030,290]],
    BVD:[[390,250],[402,320],[412,380],[395,440],[380,500],[392,555],[400,600]],
    BDE:[[710,300],[702,360],[700,420],[722,475],[742,525],[765,570],[790,610]],
    BDS:[[790,610],[740,622],[690,630],[630,640],[570,640]],
    BES:[[790,610],[840,625],[895,632],[950,618],[1000,600]]
  };
  function cr(pts,rev,first){
    const p=rev?pts.slice().reverse():pts;let d=first?`M${p[0][0]},${p[0][1]}`:'';
    for(let i=0;i<p.length-1;i++){
      const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;
      d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]},${p2[1]}`;
    }return d;
  }
  const build=l=>l.map((s,i)=>cr(S[s[0]],s[1],i===0)).join('')+'Z';
  function blob(pts){ // contour fermé lissé
    const n=pts.length;let d=`M${pts[0][0]},${pts[0][1]}`;
    for(let i=0;i<n;i++){
      const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
      d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]},${p2[1]}`;
    }return d+'Z';
  }
  const PATH={
    nocterre:build([['CN',0],['BNE',1],['BND',1],['BNV',1]]),
    verenia:build([['BNV',0],['BVD',0],['CVSW',0]]),
    drakor:build([['BND',0],['BDE',0],['BDS',0],['CDS',0],['BVD',1]]),
    eldoria:build([['BNE',0],['CE',0],['BES',1],['BDE',1]]),
    solmera:build([['BES',0],['CSE',0],['BDS',1]])
  };
  const ISLANDS=[
    [[418,765],[432,750],[455,752],[465,772],[450,790],[426,786]],
    [[476,800],[490,792],[506,800],[500,816],[482,816]],
    [[388,815],[402,806],[416,815],[410,830],[394,830]],
    [[352,780],[362,774],[370,782],[362,790]],
    [[1065,715],[1085,695],[1115,703],[1122,730],[1098,748],[1072,738]],
    [[1020,830],[1035,822],[1048,832],[1038,846],[1022,844]],
    [[1076,812],[1090,806],[1100,816],[1090,826],[1078,824]],
    [[1112,848],[1124,842],[1132,852],[1122,860]]
  ];

  /* ---------- fond : défs, halos de côte ---------- */
  const defs=el('defs',{},svg);
  function pat(id,w,h,inner){const p=el('pattern',{id,width:w,height:h,patternUnits:'userSpaceOnUse'},defs);inner(p);}
  pat('tDots',7,7,p=>{el('circle',{cx:3.5,cy:3.5,r:1.15,fill:'var(--ink)'},p);});
  pat('tDiag',6,6,p=>{el('path',{d:'M-1,7 L7,-1 M-1,1 L1,-1 M5,7 L7,5',stroke:'var(--ink)','stroke-width':.9,fill:'none'},p);});
  pat('tCross',9,9,p=>{el('path',{d:'M0,0 L9,9 M9,0 L0,9',stroke:'var(--ink)','stroke-width':.55,fill:'none'},p);});
  pat('tHoriz',4.2,4.2,p=>{el('path',{d:'M0,2 H4.2',stroke:'var(--ink)','stroke-width':1.2,fill:'none'},p);});
  pat('tWave',10,7,p=>{el('path',{d:'M0,4 Q2.5,0.8 5,4 T10,4',stroke:'var(--ink)','stroke-width':.8,fill:'none'},p);});
  el('rect',{width:1200,height:900,fill:'var(--sea)'},svg);

  const gHalo=el('g',{},svg);
  [[46,.05],[32,.06],[20,.08],[10,.1]].forEach(([w,o])=>{
    Object.values(PATH).forEach(d=>el('path',{d,class:'halo','stroke-width':w,opacity:o},gHalo));
    ISLANDS.forEach(i=>el('path',{d:blob(i),class:'halo','stroke-width':w,opacity:o},gHalo));
  });
  ISLANDS.forEach(i=>{el('path',{d:blob(i),fill:'var(--land)',stroke:'var(--ink)','stroke-width':1.6},svg);});

  /* ---------- États ---------- */
  const D={
    verenia:{name:'Vérénia',tone:'tDots',lx:288,ly:472,
      tag:'Puissance commerciale et maritime de l\'ouest, organisée autour d\'une vallée fluviale.',
      status:'Réglementaire',statusNote:'Déclaration obligatoire des Éveillés, avec encadrement juridique et protection des droits.',
      cap:'Aurélys',second:'Valdéris, grand port à l\'embouchure de l\'Auréon',pos:'Ouest : vallée fluviale et façade maritime (mer d\'Auréon)',
      voisins:'Nocterre, Drakor',extra:['Siège de l\'Institut à Aurélys','Économie : commerce, transport maritime et fluvial, construction navale, logistique'],
      regions:[['Aurélys','Aurélys','Cendrel, Vauris'],['Valdéris','Valdéris','Maréval, Soreyne'],['Erynd','Montclair','Dervane, Riveclaire'],['Liorane','Liorane','Belrive, Ormelle'],['Valmore','Valmore','Calvane, Veymont']],
      rel:['Eldoria : coopération stratégique','Solméra : coopération commerciale et maritime','Drakor : concurrence pragmatique','Nocterre : aucune coopération officielle']},
    drakor:{name:'Drakor',tone:'tDiag',lx:565,ly:497,
      tag:'Puissance industrielle et technologique, fondée sur un équilibre négocié entre blocs politiques, militaires et industriels.',
      status:'Restrictif',statusNote:'Enregistrement général obligatoire, contrôles supplémentaires pour les capacités et lieux sensibles.',
      cap:'Karsen',second:'Brask, pôle métallurgique. Therys, métropole scientifique et technologique',pos:'Centre-ouest : bassins miniers et hautes terres',
      voisins:'Nocterre, Vérénia, Eldoria, Solméra',extra:['Régime : État de direction industrielle','Directoire de neuf membres (3 politiques, 3 militaires, 3 industriels), mandat de six ans','Réseau ferroviaire radial'],
      regions:[['Karsen','Karsen','Darsen, Velkor'],['Varkhane','Rhovak','Marnes, Keldor'],['Brask','Brask','Ferrane, Keldorun'],['Therys','Therys','Aster, Novaris'],['Solvane','Belkor','Cormel, Dorsal']],
      rel:['Vérénia : concurrence industrielle et commerciale','Eldoria : partenariat stratégique conditionnel','Solméra : concurrence industrielle, commerciale et maritime','Nocterre : aucun lien officiel']},
    eldoria:{name:'Eldoria',tone:'tCross',lx:868,ly:522,
      tag:'Puissance scientifique, académique et patrimoniale, riche en vestiges archéologiques.',
      status:'Réglementaire',statusNote:'Registre savant : les Éveillés sont déclarés, invités à étudier et documentés par les universités. Lumeris est un centre politique, universitaire, scientifique et culturel, pas une métropole industrielle ou portuaire.',
      cap:'Lumeris',second:'',pos:'Est : montagnes verdoyantes, forêts et vallées',
      voisins:'Nocterre, Drakor, Solméra',extra:['CNRP (Conseil national des recherches patrimoniales) basé à Lumeris','Adhère à la CIMS'],
      regions:[['Lumeris','Lumeris','Ilyr, Mérédan'],['Ormont','Arken','Caelven, Ortheval'],['Vaeloria','Vaelor','Thessor, Séloria'],['Sylvaris','Sylven','Lythane, Orelis'],['Caldris','Dalmor','Varelle, Caldris-Vieux']],
      rel:['Vérénia : partenariat stratégique','Drakor : partenariat stratégique conditionnel','Solméra : échange de savoir contre routes maritimes']},
    nocterre:{name:'Nocterre',tone:'tHoriz',lx:560,ly:172,
      tag:'République autoritaire du nord, froide et austère, en isolement volontaire.',
      status:'Interdictionniste',statusNote:'Les Éveillés sont interdits sur le territoire. Ceux qui sont nocterriens gardent leur nationalité.',
      cap:'Ysmark',second:'',pos:'Nord : plaines froides et massifs montagneux (océan Boréal)',
      voisins:'Vérénia, Drakor, Eldoria',extra:['Entrée des étrangers sur autorisation spéciale','Refuse la CIMS','Persécution clandestine de familles d\'Éveillés'],
      regions:[['Plaines du Nord','Ostmar','Norvik, Haldren'],['Hautes Marches','Thalvek','Harvik, Ordran'],['Bassin central','Ysmark','Kaldren, Velskar'],['Marches orientales','Norvask','Deyran, Khorvel']],
      rel:['Aucune relation officielle avec les autres États : ni traité, ni ambassade, ni coopération']},
    solmera:{name:'Solméra',tone:'tWave',lx:795,ly:668,
      tag:'République maritime décentralisée : une grande péninsule et plusieurs archipels.',
      status:'Autonome',statusNote:'Administration décentralisée, avec adhésion aux garanties communes de la CIMS.',
      cap:'Méridia',second:'',pos:'Sud : péninsule maritime et archipels',
      voisins:'Drakor, Eldoria',extra:['Assemblée maritime et Conseil des Territoires','ANEM (Agence nationale d\'exploration maritime)','Orvane : incident de l\'année 2, classé secret','Sépulcre : anomalies apparues après l\'Éveil, expéditions encadrées'],
      regions:[['Méridia','Méridia','Marelune, Néréïs'],['Nym','Nymara','Solen, Orméa'],['Orvane','aucun centre','Installation scientifique abandonnée'],['Sépulcre','aucun centre','Stations d\'expédition surveillées'],['Calyra','Calyren','Varemon, Lésane']],
      rel:['Vérénia : coopération commerciale et maritime','Drakor : concurrence industrielle, commerciale et maritime','Eldoria : échange de savoir contre routes maritimes','Nocterre : aucune relation officielle']}
  };
  const order=['verenia','drakor','eldoria','nocterre','solmera'];
  const gStates=el('g',{},svg);
  order.forEach(k=>{
    const g=el('g',{class:'state',id:'st-'+k,tabindex:0,role:'button','aria-label':D[k].name},gStates);
    el('path',{d:PATH[k],fill:'var(--land)'},g);
    el('path',{d:PATH[k],fill:'url(#'+D[k].tone+')',class:'tone'},g);
    el('path',{d:PATH[k],class:'outline'},g);
    g.addEventListener('click',()=>select(k));
    g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(k);}});
  });

  /* ---------- reliefs ---------- */
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const RANGES={
    'Monts d\'Erynd':{pts:[[348,296],[362,332],[374,372],[368,402]],lab:[286,352,'end']},
    'Hautes Marches':{pts:[[240,180],[285,172],[330,188],[380,172]],lab:[310,152,'middle']},
    'Monts de Varkhane':{pts:[[496,306],[552,312],[606,300],[648,316]],lab:[560,292,'middle']},
    'Chaîne d\'Orthe':{pts:[[690,320],[684,370],[684,420],[705,470],[724,520],[748,566]],lab:[674,430,'middle',-90]},
    'Massif d\'Ormont':{pts:[[786,302],[836,308],[888,316],[938,304]],lab:[862,298,'middle']},
    'Monts de Dornel':{pts:[[536,592],[586,572],[640,576],[690,596]],lab:[612,562,'middle']}
  };
  const gRelief=el('g',{id:'g-relief'},svg);
  Object.keys(RANGES).forEach(n=>{
    const r=RANGES[n].pts;
    for(let i=0;i<r.length-1;i++){
      const a=r[i],b=r[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),cnt=Math.max(2,Math.round(len/17));
      for(let j=0;j<=cnt;j++){
        const t=j/cnt,x=a[0]+(b[0]-a[0])*t+(rnd()-.5)*8,y=a[1]+(b[1]-a[1])*t+(rnd()-.5)*10,s=.85+rnd()*.55;
        el('path',{d:`M${x-7*s},${y+5*s} L${x},${y-8*s} L${x+7*s},${y+5*s}Z`,class:'mount'},gRelief);
        el('path',{d:`M${x},${y-8*s} L${x+7*s},${y+5*s} L${x+2*s},${y+5*s}Z`,class:'mount-s'},gRelief);
      }
    }
    const L=RANGES[n].lab;const t=el('text',{x:L[0],y:L[1],class:'range-t','text-anchor':L[2],transform:L[3]?`rotate(${L[3]} ${L[0]} ${L[1]})`:''},gRelief);t.textContent=n;
  });

  /* ---------- fleuves ---------- */
  const gRiver=el('g',{id:'g-river'},svg);
  const RIV=[
    {n:'Auréon',k:true,p:[[356,330],[322,376],[285,388],[255,395],[215,426],[172,452],[138,468],[116,474]],lab:[300,372,'Auréon']},
    {n:'Gorsel',k:false,p:[[575,326],[540,382],[492,432],[458,498],[440,520]],lab:[548,396,'Gorsel']},
    {n:'Vael',k:false,p:[[852,318],[932,362],[985,422],[992,500],[985,545]],lab:[1000,470,'Vael']},
    {n:'Norev',k:false,p:[[312,178],[420,194],[500,216],[580,206],[650,214]],lab:[445,214,'Norev']},
    {n:'Calyss',k:true,p:[[800,690],[806,735],[816,792],[818,842]],lab:[828,780,'Calyss']}
  ];
  RIV.forEach(r=>{
    el('path',{d:cr(r.p,false,true),class:'river','stroke-width':r.k?2.4:2,'stroke-dasharray':r.k?'':'5 4'},gRiver);
    const t=el('text',{x:r.lab[0],y:r.lab[1],class:'range-t'},gRiver);t.textContent=r.lab[2];
  });
  gRiver.querySelector('path').setAttribute('stroke-dasharray','');
  // Calyss et Auréon : origine ou embouchure documentée, mais tracé complet à préciser -> pointillé
  gRiver.querySelectorAll('path')[4].setAttribute('stroke-dasharray','5 4');

  /* ---------- noms d'États ---------- */
  const gNames=el('g',{},svg);
  order.forEach(k=>{const t=el('text',{x:D[k].lx,y:D[k].ly,class:'sname'},gNames);t.textContent=D[k].name.toUpperCase();});

  /* ---------- axes ---------- */
  const gAxes=el('g',{id:'g-axes'},svg);
  const AX=[
    {n:'Axe occidental',dash:'9 6',p:[[138,465],[200,430],[255,395],[330,402],[400,416],[460,420]],lab:[330,424,'Axe occidental']},
    {n:'Axe central',dash:'2 6',p:[[460,420],[560,446],[655,455],[722,472],[800,455],[880,430]],lab:[560,466,'Axe central']},
    {n:'Axe méridional',dash:'9 3 2 3',p:[[880,430],[870,520],[850,600],[790,652],[720,692],[640,722],[560,752],[446,772]],lab:[880,568,'Axe méridional']},
    {n:'Axe maritime',dash:'1 7',p:[[125,478],[100,540],[140,622],[250,692],[400,716],[520,724],[632,722]],lab:[210,700,'Axe maritime']}
  ];
  AX.forEach(a=>{
    el('path',{d:cr(a.p,false,true),class:'axis','stroke-dasharray':a.dash,opacity:.85},gAxes);
    const t=el('text',{x:a.lab[0],y:a.lab[1],class:'range-t','font-weight':500},gAxes);t.textContent=a.lab[2];
  });
  gAxes.setAttribute('visibility','hidden');

  /* ---------- villes ---------- */
  const C=[
    ['Aurélys',255,395,'cap'],['Valdéris',138,465,'reg'],['Montclair',350,322,'reg'],['Liorane',215,320,'reg'],['Valmore',270,520,'reg'],
    ['Cendrel',215,365],['Vauris',300,425],['Maréval',178,515],['Soreyne',125,415],['Dervane',368,380],['Riveclaire',328,290],['Belrive',165,330],['Ormelle',268,330],['Calvane',232,548],['Veymont',345,560],
    ['Karsen',460,420,'cap'],['Rhovak',570,338,'reg'],['Brask',440,520,'reg'],['Therys',655,455,'reg'],['Belkor',610,545,'reg'],
    ['Darsen',440,350],['Velkor',515,458],['Marnes',630,355],['Keldor',495,352],['Ferrane',505,570],['Keldorun',430,572],['Aster',665,395],['Novaris',678,520],['Cormel',535,625],['Dorsal',665,610],
    ['Lumeris',880,430,'cap'],['Arken',850,345,'reg'],['Vaelor',985,425,'reg'],['Sylven',780,485,'reg'],['Dalmor',900,575,'reg'],
    ['Ilyr',835,385],['Mérédan',935,475],['Caelven',790,355],['Ortheval',940,350],['Thessor',1005,375],['Séloria',962,525],['Lythane',765,435],['Orelis',805,545],['Varelle',850,590],['Caldris-Vieux',955,590],
    ['Ysmark',580,205,'cap'],['Ostmar',520,125,'reg'],['Thalvek',300,215,'reg'],['Norvask',880,170,'reg'],
    ['Norvik',440,155],['Haldren',625,130],['Harvik',240,255],['Ordran',355,230],['Kaldren',505,235],['Velskar',665,235],['Deyran',800,215],['Khorvel',945,235],
    ['Méridia',640,722,'cap'],['Nymara',440,770,'reg'],['Calyren',820,735,'reg'],
    ['Marelune',705,690],['Néréïs',672,746],['Solen',490,806],['Orméa',402,822],['Varemon',895,720],['Lésane',775,790]
  ];
  const star=(x,y,R,r)=>{let p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;p.push((x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1));}return p.join(' ');};
  const gCity=el('g',{},svg),gSec=el('g',{id:'g-sec'},svg);
  C.forEach(c=>{
    const [n,x,y,t]=c,g=t?gCity:gSec;
    if(t==='cap'){el('polygon',{points:star(x,y,9,4),fill:'var(--ink)',stroke:'var(--land)','stroke-width':1.5},g);}
    else el('circle',{cx:x,cy:y,r:t?4.6:2.6,class:'dot'},g);
    const tx=el('text',{x:x+(t==='cap'?13:8),y:y+4,class:'city '+(t||'sec')},g);tx.textContent=n;
  });
  gSec.setAttribute('visibility','hidden');
  // Port de Valdéris et nom de mer
  const seaT=(x,y,s,rot)=>{const t=el('text',{x,y,class:'sea-t',transform:rot?`rotate(${rot} ${x} ${y})`:''},svg);t.textContent=s;};
  seaT(600,42,'Océan Boréal');seaT(1160,420,'Mer de l\'Aube',90);seaT(48,420,'Mer d\'Auréon',-90);seaT(610,872,'Mer de Solméra');
  const nt=el('text',{x:432,y:752,class:'range-t','text-anchor':'middle'},svg);nt.textContent='Archipel de Nym';

  /* ---------- anomalies ---------- */
  [[1094,722,32,'Île d\'Orvane',1094,662,'middle'],[1078,832,40,'Îles de Sépulcre',1078,784,'middle']].forEach(a=>{
    el('circle',{cx:a[0],cy:a[1],r:a[2],class:'anom','stroke-dasharray':'4 4'},svg);
    el('circle',{cx:a[0],cy:a[1],r:4,fill:'var(--accent)'},svg);
    const t=el('text',{x:a[4],y:a[5],class:'anom-t','text-anchor':a[6]},svg);t.textContent=a[3];
  });
  const sub=el('text',{x:1094,y:677,class:'anom-t','text-anchor':'middle','font-size':10,'font-weight':400},svg);sub.textContent='incident classé secret';

  /* ---------- boussole et note ---------- */
  const cp=el('g',{transform:'translate(1110,120)'},svg);
  el('circle',{r:34,fill:'none',stroke:'var(--ink)','stroke-width':1.4},cp);
  el('path',{d:'M0,-34 L7,0 L0,34 L-7,0Z',fill:'var(--ink)'},cp);
  el('path',{d:'M-34,0 L0,-6 L34,0 L0,6Z',fill:'none',stroke:'var(--ink)','stroke-width':1.2},cp);
  const nN=el('text',{y:-42,'text-anchor':'middle',class:'compass-n'},cp);nN.textContent='N';
  const n1=el('text',{x:24,y:888,class:'note'},svg);n1.textContent='Carte de référence V4.0 · échelle 1 cm ≈ 120 km · 1° = 100 km · mer de l\'Aube à l\'est.';

  /* ---------- panneau ---------- */
  const panel=document.getElementById('panel'),chips=document.getElementById('chips');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function home(){
    panel.innerHTML=`
      <div><h2>Néréth</h2><p class="tag">Un continent principal entouré de territoires insulaires, où cinq États se partagent le monde après l'Éveil.</p></div>
      <dl>
        <dt>États</dt><dd>Vérénia, Drakor, Eldoria, Nocterre, Solméra</dd>
        <dt>Éveillés</dt><dd>Environ 1 pour 10 000 habitants</dd>
        <dt>CIMS</dt><dd>Signée par Vérénia, Drakor, Eldoria et Solméra à partir de l'année 7. Nocterre refuse.</dd>
        <dt>Frontières</dt><dd>Elles suivent surtout les chaînes de montagnes, les bassins fluviaux et les limites naturelles de la péninsule.</dd>
        <dt>À savoir</dt><dd>Vérénia et Eldoria ne se touchent pas : Drakor les sépare.</dd>
      </dl>
      <p class="tag tag0">Cliquez sur un État, sur la carte ou dans la liste, pour voir sa fiche.</p>`;
  }
  function select(k){
    const d=D[k];
    document.querySelectorAll('.state').forEach(s=>s.classList.toggle('on',s.id==='st-'+k));
    svg.classList.add('focus');
    chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false'));
    panel.innerHTML=`
      <div class="pn-head">
        <h2>${esc(d.name)}</h2>
        <p class="tag">${esc(d.tag)}</p>
        <div><span class="pill f">${esc(d.status)}</span></div>
        <p class="tag tag0">${esc(d.statusNote)}</p>
      </div>
      <dl>
        <dt>Capitale</dt><dd><strong>${esc(d.cap)}</strong></dd>
        ${d.second?`<dt>Autres pôles</dt><dd>${esc(d.second)}</dd>`:''}
        <dt>Position</dt><dd>${esc(d.pos)}</dd>
        <dt>Voisins</dt><dd>${esc(d.voisins)}</dd>
      </dl>
      <ul class="rel">${d.extra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      <div><h3>Régions</h3><div class="tbl"><table><thead><tr><th>Région</th><th>Centre</th><th>Autres lieux</th></tr></thead><tbody>
        ${d.regions.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}
      </tbody></table></div></div>
      <div><h3>Relations</h3><ul class="rel">${d.rel.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      <a class="pn-link" href="#${k}">Histoire et fiche de ${esc(d.name)} ↓</a><button class="reset" id="reset" type="button">Revoir tout le continent</button>`;
    document.getElementById('reset').onclick=reset;
  }
  function reset(){
    document.querySelectorAll('.state').forEach(s=>s.classList.remove('on'));
    svg.classList.remove('focus');
    chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
    home();
  }
  order.forEach(k=>{
    const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=D[k].name;b.dataset.k=k;b.setAttribute('aria-pressed','false');
    b.onclick=()=>select(k);chips.appendChild(b);
  });
  home();

  /* ---------- calques ---------- */
  const tog=(id,gid)=>{const i=document.getElementById(id),g=document.getElementById(gid);
    const f=()=>g.setAttribute('visibility',i.checked?'visible':'hidden');i.addEventListener('change',f);f();};
  tog('l-relief','g-relief');tog('l-river','g-river');tog('l-axes','g-axes');tog('l-sec','g-sec');
})();
