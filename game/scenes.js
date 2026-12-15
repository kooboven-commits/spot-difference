(function () {
  'use strict';
  const ink = '#433149';
  const rect = (x,y,w,h,f,r=0,s='none',sw=2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const ell = (x,y,rx,ry,f,s='none',sw=2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const path = (d,f='none',s=ink,w=2) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line = (x,y,a,b,s=ink,w=2) => path(`M${x} ${y}L${a} ${b}`,'none',s,w);
  const group = (x,y,body,extra='') => `<g transform="translate(${x} ${y}) ${extra}">${body}</g>`;
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const label = (x,y,word,size=14,color=ink) => `<text x="${x}" y="${y}" fill="${color}" font-family="Georgia,serif" font-size="${size}" font-weight="bold" text-anchor="middle" letter-spacing="1.4">${word}</text>`;
  const cloud = (x,y,fill='#fff1d9') => group(x,y,path('M-35 8Q-39-3-24-6Q-21-19-7-15Q2-28 16-17Q24-15 25-6Q43-5 39 8Z',fill,'none'));
  const spark = (x,y,c,r=5) => group(x,y,path(`M0 -${r}Q1 -1 ${r} 0Q1 1 0 ${r}Q-1 1 -${r} 0Q-1 -1 0 -${r}Z`,c,'none'));
  const bird = (x,y,c=ink) => group(x,y,path('M-10 2q6-7 10 0q4-7 10-2','none',c,1.7));
  const blossom = (x,y,c) => group(x,y,repeat(5,i=>`<ellipse cy="-4" rx="3" ry="4" fill="${c}" transform="rotate(${i*72})"/>`)+ell(0,0,2.6,2.6,'#f7cf71'));
  const plant = (x,y,pot,flower,scale=1) => group(x,y,
    path('M0 -4v-30m0 19q-8-17-18-15q1 13 18 17m0 2q12-16 21-13q-1 13-21 14','#59896a','#396955',1.8)+
    (flower ? blossom(0,-35,flower)+blossom(-13,-25,flower)+blossom(15,-23,flower) : '')+
    path('M-13 0h26l-4 16h-18Z',pot,ink,1.5)+rect(-14,-3,28,5,pot,2,ink,1.5),`scale(${scale})`);
  const texture = (seed) => repeat(225,i=>{
    const x=(i*i*17+i*19+seed*23)%600, y=(i*i*7+i*67+seed*37)%400;
    return ell(x,y,1+(i%3)*.36,.56,i%2?'#fff6dc':'#412b51');
  });
  const paving = (y,base,stroke) => rect(0,y,600,400-y,base)+repeat(5,i=>{
    const yy=y+i*i*5;return line(0,yy,600,yy,stroke,1)+repeat(13,j=>line(j*54+(i%2)*27,yy,j*54+(i%2)*27+9,yy+(i*2+1)*5,stroke,1));
  });
  const cup = (x,y,color) => group(x,y,ell(1,8,14,3,'#edd0b1',ink,1)+
    path('M7-6q13-3 10 5q-2 5-10 3','none',ink,1.7)+path('M-9-8h18l-2 11q-7 6-14 0Z',color,ink,1.5)+ell(0,-8,8,2.3,'#704548'));
  const pastry = (x,y,color='#e9a456') => group(x,y,path('M-11 4q0-12 11-13q11 1 11 13q-6-5-11 0q-5-5-11 0Z',color,'#9f5c50',1.25)+path('M-5-7l2 6m8-6l-2 6','none','#9f5c50',1));
  function cafe(d) {
    return rect(0,0,600,400,'#edb89b')+
      repeat(13,i=>repeat(11,j=>rect(j*62+(i%2)*31-12,i*24+4,56,19,i%4===0?'#e6a58d':'#efbea1',3)))+
      rect(54,0,486,269,'#f8d3ac')+rect(55,10,485,6,'#d98379')+rect(55,76,485,7,'#d98379')+
      rect(164,21,270,48,'#784960',8,ink)+rect(171,27,256,36,'none',5,'#db9c95',1)+
      label(299,48,'CAFÉ CLAIR',24,'#ffe3ac')+label(299,61,'BOULANGERIE',7,'#f3bd9f')+
      paving(267,'#eac29f','#c89b8f')+
      rect(92,123,261,140,'#6e485c',5,ink)+rect(102,130,241,119,'#9abdb4',3,ink)+
      rect(112,139,220,101,'#c2d4ba')+repeat(3,i=>path(`M${122+i*82} 139l-17 65h10l24-65Z`,'#dce2bf','none'))+
      rect(105,218,237,26,'#d19274')+rect(108,239,231,5,'#825366')+
      repeat(8,i=>i===6 ? pastry(276,230,d(4)?'#bd7587':'#e9a456') : pastry(123+i*26,230))+
      rect(179,130,5,110,'#75485b')+rect(315,130,5,110,'#75485b')+
      rect(370,124,111,143,'#8a5767',4,ink)+rect(380,137,91,125,'#658f83',4,ink)+
      rect(390,148,70,88,'#a9c8b5',4,ink)+path('M394 152h28l-28 61Z','#c9d5b2','none')+
      line(391,194,459,194,'#6e998c',3)+line(426,149,426,235,'#6e998c',3)+
      (d(1)?'':group(430,217,path('M-11-2L0-10l11 8','none',ink,1)+rect(-16,-2,32,13,'#ffdd99',2,ink,1)+label(0,7,'OPEN',7)))+
      ell(457,245,4,4,'#f5cc79',ink,1)+
      path('M83 85H485l33 38H60Z','#f6ce9c',ink)+
      repeat(14,i=>path(`M${83+i*402/14} 85H${83+(i+1)*402/14}L${60+(i+1)*458/14} 123H${60+i*458/14}Z`,
        i===3&&d(0)?'#b66684':i%2?'#d86c72':'#f6ce9c','none'))+
      repeat(14,i=>path(`M${60+i*32.7} 123h33v8q-16.5 15-33 0Z`,i===3&&d(0)?'#b66684':i%2?'#ce6470':'#f4c697',ink,1.15))+
      ell(113,352,71,11,'#cba18d')+ell(485,356,63,9,'#cba18d')+
      path('M91 300l-12 48m54-48l13 48m-36-49v48','none','#70485c',4)+
      ell(106,302,53,10,'#a56a56',ink)+ell(106,294,54,10,'#f3ca8e',ink)+
      (d(2)?ell(111,302,13,3,'#edd0b1',ink,1):cup(111,293,'#e28183'))+
      pastry(77,295)+plant(504,326,'#c87575',d(3)?'#f8d179':'#d67098',1.22)+plant(535,341,'#da946e','#fff1bc',.8)+
      path('M223 303l-13 45m13-45l20 45','none',ink,3)+rect(201,296,44,40,'#be806d',4,ink)+
      rect(206,301,34,30,'#645064',3)+label(223,315,'DU',8,'#f9d89c')+label(223,324,'JOUR',7,'#f9d89c')+
      repeat(7,i=>ell(26+i*79,378+(i%2)*9,3,1,'#af827e'));
  }

  function garden(d) {
    return rect(0,0,600,400,'#e9dbad')+cloud(78,51)+cloud(510,69)+
      path('M0 240Q49 146 112 220Q155 144 230 243Q370 166 485 220Q555 143 600 195V400H0Z','#9bb186','none')+
      path('M0 293q129-65 240 0q118 52 360-34v141H0Z','#779d79','none')+
      path('M256 277h105q-22 57 118 123H124q144-76 132-123Z','#d6ba8d','none')+
      path('M139 287V150l62-65h204l67 65v137Z','#b9d1a8','#435e58',5)+
      path('M139 150l62-65h204l67 65Z','#cfd8aa','#435e58',5)+
      path('M179 145l28-55h29l-22 55Z',d(1)?'#b9c884':'#e5e6bb','none')+
      repeat(5,i=>line(208+i*43,87,181+i*61,149,'#648376',2))+
      repeat(8,i=>line(147+i*45,152,147+i*45,285,'#6a8a78',2))+
      repeat(6,i=>path(`M${157+i*48} 156l-8 47h9l13-47Z`,'#dce3b4','none'))+
      line(140,206,471,206,'#648376',3)+rect(267,151,78,137,'#94b29a',3,'#486b63',4)+
      rect(278,164,56,112,'#c1d5ad',3,'#648376')+line(306,165,306,276,'#799a85',2)+
      ell(327,233,3,3,'#d3a565',ink,1)+rect(264,279,84,10,'#728f79',2,ink,1)+
      rect(148,266,111,9,'#a67559',2,ink)+rect(351,266,114,9,'#a67559',2,ink)+
      plant(165,248,'#c19c69','#efdc80',.98)+plant(205,251,'#ad7868','#f4a794',.9)+
      plant(242,252,d(5)?'#ac7b9d':'#d18664',null,.82)+plant(384,248,'#c28b6b','#e0acb7',1)+
      plant(445,248,'#9e7862','#f6d881',.9)+
      (d(2)?'':group(435,154,path('M0-15l-10 14m10-14L10-1','none','#5d7869',1.5)+
        path('M-12-1h24l-4 10H-8Z','#b87968',ink,1.4)+path('M-8-1q-11-13-15-5q2 7 15 5m10 1q0-15 10-14Q15-6 2 0','#638e69','none')))+
      ell(117,305,57,9,'#638b72')+ell(493,339,74,11,'#638b72')+
      group(114,286,path('M12-6q21-14 19 5q0 7-16 7M-13-4l-20-10l-4 5l23 14','none',ink,3)+rect(-16,-12,33,25,d(0)?'#b586a0':'#72a5a4',5,ink)+ell(1,-12,12,3,'#537a83',ink,1))+
      plant(350,288,'#ba8566',d(3)?'#efaa9d':'#e9cf76',.93)+plant(478,318,'#ce926f','#eaaaab',1.18)+
      plant(67,322,'#c48771',null,1.2)+plant(536,283,'#b48268','#e4b7be',1.04)+
      (d(4)?'':group(508,316,path('M-12 3q5-4 15-3l7-5l2 8Q1 8-12 3Z','#e6b178',ink,1)+ell(-3,-1,6,6,'#c98172',ink,1)+path('M0 0q-3 3-4-1q0-2 3-2','none',ink,1)))+
      repeat(31,i=>group((i*73)%600,307+(i*29)%90,path('M-4 0l2-4l2 4l3-5','none',i%2?'#a7bb86':'#5d8a74',1.3)));
  }

  function beach(d) {
    return rect(0,0,600,400,'#f0c5a4')+ell(447,68,36,36,'#f8db9f')+
      cloud(87,54,'#fae0bd')+cloud(280,86,'#fae0bd')+bird(223,58)+bird(d(5)?537:519,d(5)?87:77)+
      path('M0 137q130-23 266-6q164 15 334-6v220H0Z','#7fafad','none')+
      path('M0 184q112-18 230-1t370-5v178H0Z','#8dbeb4','none')+
      repeat(31,i=>{const x=(i*139)%600,y=141+(i*37)%111;return path(`M${x} ${y}q13-3 ${17+i%13} 0`,'none',i%2?'#b8d5bc':'#6fa5a5',1.3);})+
      path('M0 276q140-48 260-23q155 30 340-11v158H0Z','#d8d8aa','none')+
      path('M0 287q130-47 270-22q141 22 330-12v147H0Z','#f0cd9a','none')+
      path('M0 282q122-45 264-22q159 26 336-13','none','#f8e6b9',4)+
      repeat(41,i=>ell((i*139)%600,288+(i*31)%106,2+i%4,1,i%2?'#d6ac85':'#f7dfa9'))+
      group(385,113,path('M-1-25v44','none',ink,1.8)+path('M-4-22l-19 33h19Z',d(1)?'#e9ad76':'#f6e6b9',ink,1)+
        path('M3-15l14 25H3Z','#dc8188',ink,1)+path('M-26 14h54l-8 10h-38Z','#ab7273',ink,1.5))+
      ell(147,302,75,14,'#d8b58d')+path('M141 208l13 93','none','#9a6871',4)+
      path('M52 234Q138 151 226 234q-26-17-50 0q-31-14-60 1q-30-17-64-1Z','#e88c8f',ink,2)+
      path('M52 234q45-42 86-46q-16 21-22 47q-36-15-64-1Z','#edaf91',ink,1.2)+
      path('M138 188q27 21 38 46q-29-14-60 1q7-28 22-47Z',d(0)?'#e5a0bd':'#f4cb9e',ink,1.2)+
      ell(138,188,4,3,'#794f67')+
      group(160,322,path('M-46-20l48-9l77 36l-67 11Z','#8aaea6',ink,1.6)+
        repeat(6,i=>line(-41+i*9,-19-i*1.6,15+i*11,16-i*1.8,'#f2d9ae',2)))+
      group(254,320,path('M-11-9q-5-20 11-20q13 0 12 20','none','#94616c',2)+
        path('M-15-10h30l-5 24h-19Z',d(3)?'#78a7a4':'#d78380',ink,1.5)+ell(0,-10,15,4,'#f1ce97',ink,1.3))+
      group(493,283,ell(0,13,25,5,'#d2ac88')+ell(0,0,17,17,'#f7dfaa',ink,1.5)+
        path(d(2)?'M-15-7Q0-2 6 15Q-12 22-17 1Z':'M-15-7Q8-17 17 0Q14 9 6 15Q6 0-15-7Z','#d9858c',ink,1.2)+ell(-7,-8,3,3,'#f6e8c3'))+
      group(405,343,d(4)?'':path('M-11 4q-6-10 2-10q3-7 9-3q6-5 10 3q7 0 2 10L0 8Z','#da9a94',ink,1.2)+path('M-8-5l7 10m2-13v13m7-10l-6 10','none','#ae6e78',1))+
      repeat(4,i=>group(551-i*15,331+i*13,ell(-3,0,4,6,'#d1a885')+ell(1,-6,2,2,'#d1a885')));
  }

  function library(d) {
    const colors=['#a36f83','#d7a36e','#688e83','#b97e72','#8e829c','#e0b486'];
    function books(x,y,count,seed) {
      return repeat(count,i=>{
        const xx=x+i*15, hh=19+(i*11+seed)%25;
        const h = d(6)&&xx===508&&y===269?hh-12:hh;
        return rect(xx,y-h,13,h,d(0)&&xx===102&&y===192?'#7c9e95':colors[(i+seed)%6],1,ink,1)+
          line(xx+3,y-h+6,xx+10,y-h+6,'#f4c895',1.2)+line(xx+3,y-5,xx+10,y-5,'#e8be8a',1);
      });
    }
    return rect(0,0,600,400,'#d3a58b')+
      repeat(17,i=>rect(i*38,0,3,314,'#dbaf93'))+paving(311,'#ba8779','#9c6d73')+
      rect(32,61,149,234,'#82586b',5,ink,3)+rect(42,72,129,210,'#674c61',4)+
      rect(418,61,149,234,'#82586b',5,ink,3)+rect(428,72,129,210,'#674c61',4)+
      repeat(3,i=>rect(38,115+i*77,137,8,'#b58275',2,ink,1))+repeat(3,i=>rect(424,115+i*77,137,8,'#b58275',2,ink,1))+
      books(45,115,8,2)+books(42,192,8,4)+books(45,269,8,1)+books(432,115,3,1)+books(493,192,4,3)+
      books(432,192,3,2)+books(478,269,5,5)+
      group(484,122,path('M-5-27h10l-1 8q13 10 5 18H-9q-8-8 5-18Z',d(2)?'#ad8297':'#7ca89a',ink,1.5)+line(-7,-8,7,-8,'#e0c795',1))+
      group(443,222,ell(0,0,13,13,'#d5a17d',ink,1.6)+ell(0,0,10,10,'#f1cca0')+
        path(d(3)?'M-5-4L0 0l3 5':'M0-6v6l5 1','none',ink,1.5))+
      path('M207 247V132a93 90 0 0 1 186 0v115Z','#82586b',ink,3)+
      path('M218 237V133a82 79 0 0 1 164 0v104Z','#a9c3b8',ink,2)+ell(333,123,21,21,'#ecd9a6')+
      cloud(261,126,'#dfd8b6')+(d(1)?'':group(285,178,cloud(0,0,'#e6dfbd'),'scale(.65)'))+
      path('M219 209q37-45 90-12q28-25 73-16v56H219Z','#849e8d','none')+
      line(300,55,300,236,'#855c6c',5)+line(218,149,381,149,'#855c6c',5)+rect(198,238,203,12,'#b48174',4,ink)+
      ell(313,366,127,22,'#9f707b')+ell(313,366,111,16,'#c58a87')+ell(313,366,96,11,'none','#e1a795',1.5)+
      path('M113 338l-7 20m75-20l7 20','none',ink,4)+rect(104,275,83,63,'#af7285',14,ink)+
      rect(99,313,99,26,'#c2808c',11,ink)+rect(148,309,40,25,'#e5ae87',5,ink,1.5)+
      (d(5)?ell(168,322,5,5,'#b5767e'):spark(168,322,'#b5767e',8))+
      path('M268 318l-13 42m109-42l10 42','none',ink,4)+rect(249,307,134,15,'#be8774',6,ink)+
      cup(330,299,d(4)?'#d5a174':'#9eb4a0')+
      path('M270 308v-9l20-4l17 4v9l-17-2Z','#e8c39a',ink,1.2)+line(290,296,290,306,ink,1)+
      plant(391,290,'#c68d78',null,.8)+
      path('M540 339h30m-26-2v-46q0-13-12-13','none',ink,3)+path('M507 290l8-19h27l8 19Z','#e6bc8c',ink,1.6);
  }

  function market(d) {
    const crate = (x,y,color,fruit) => group(x,y,repeat(11,i=>ell(-23+(i%6)*9,-8-Math.floor(i/6)*7,6,6,fruit(i),ink,1))+
      rect(-29,-6,58,27,color,2,ink,1.5)+line(-26,6,26,6,'#8e5c60',1.5)+line(-26,16,26,16,'#8e5c60',1.5));
    return rect(0,0,600,400,'#ebbb9c')+
      rect(13,39,159,234,'#d8998a',6)+rect(189,26,149,232,'#e5ab90',6)+rect(350,49,229,232,'#ce928a',6)+
      repeat(8,i=>group(42+(i%4)*138,62+Math.floor(i/4)*63,rect(-10,0,40,43,'#be7f80',3)+
        rect(-5,4,30,32,'#8fa79c',2)+line(10,4,10,36,'#b2787b',2)+line(-5,19,25,19,'#b2787b',2)))+
      paving(264,'#d7aa90','#b48682')+
      path('M30 143q256 39 555-24','none','#784f65',2)+
      repeat(13,i=>{const x=37+i*43,y=Math.round(143+.16*x-.00034*x*x);
        return path(`M${x} ${y}l23 -2l-11 19Z`,i===8&&d(3)?'#89a895':['#a77999','#f1cb83','#85a79b','#d58986'][i%4],ink,1);})+
      rect(80,143,218,149,'#ae776f',4,ink)+rect(92,153,195,109,'#7c596a',3)+
      path('M64 161l37-45h165l47 45Z','#f2c28a',ink,2)+
      repeat(7,i=>path(`M${101+i*165/7} 117H${101+(i+1)*165/7}L${64+(i+1)*249/7} 160H${64+i*249/7}Z`,
        i===1&&d(0)?'#ba819f':i%2?'#ca777f':'#f2c28a','none'))+
      repeat(7,i=>path(`M${64+i*35.5} 160h36v8q-18 12-36 0Z`,i===1&&d(0)?'#ba819f':i%2?'#c56f7b':'#f0bd87',ink,1))+
      rect(100,191,83,17,'#9e706d',4)+label(141,203,'ORCHARD',9,'#ffe0a3')+
      crate(128,226,'#cc9474',i=>i%2?'#dc9a62':'#edb56d')+
      crate(200,226,'#cc9474',i=>d(1)?'#92a876':i%2?'#b9899b':'#a7738a')+
      crate(164,264,'#c48e74',i=>i%2?'#e9a679':'#c98083')+
      crate(232,264,'#c48e74',i=>i%2?'#debd78':'#eac982')+
      rect(84,282,215,12,'#a0696a',2,ink)+
      repeat(3,i=>group(261+i*13,258,rect(-5,-8,10,17,'#91aa9c',2,ink,1)+rect(-3,-14,6,6,i===2&&d(2)?'#f3cd87':'#bd7a81',1,ink,1)))+
      rect(368,185,186,107,'#b57f76',3,ink)+rect(380,193,163,74,'#8a656d',2)+
      path('M353 188l28-30h154l31 30Z','#96afa0',ink,2)+repeat(7,i=>line(382+i*24,160,357+i*34,186,'#d5c69f',2))+
      plant(408,252,'#d49877','#e6b6b6',1)+plant(443,249,'#bc806d','#f1c883',.85)+
      plant(475,257,'#d39c77',d(4)?'#f3d48d':'#c585a6',1.02)+plant(518,249,'#c08875','#e8a99f',.95)+
      rect(365,276,192,12,'#a06d6b',3,ink)+
      crate(518,296,'#c99177',i=>i%2?'#e3b37f':'#e6be8d')+(d(5)?'':rect(508,296,20,10,'#e7c599',1,ink,1))+
      group(97,300,ell(0,17,28,7,'#b0867c')+path('M-15-3q0-27 15-26q15 0 15 26','none','#a37369',3)+
        path('M-23-5h46l-8 25h-30Z','#d4a27a',ink,1.6)+repeat(4,i=>line(-18+i,1+i*4,18-i,1+i*4,d(6)?'#b38088':'#a97268',1.3)))+
      (d(7)?'':group(347,324,ell(0,5,9,3,'#b88b7d')+ell(0,0,6,6,'#dc9b67',ink,1)+path('M0-5q2-7 7-4q-2 4-7 4','#81a184','none')))+
      repeat(5,i=>ell(568-i*105,360+i*5,6,2,'#bc8e80'));
  }

  function camp(d) {
    const pine=(x,y,h,p,c,changed=false)=>group(x,y,path(`M-2 0v-${h}h4V0Z`,'#725d70','none')+
      repeat(4,i=>{const a=-h+i*h*.19, w=h*(.15+i*.064);return path(`M0 ${a}L${w} ${a+h*.37}Q0 ${a+h*.43} ${-w*(changed&&i===1?.56:1)} ${a+h*.37}Z`,i%2?c:p,'#3d455c',1.3);}));
    return rect(0,0,600,400,'#585675')+rect(0,116,600,117,'#7c6882')+
      ell(454,72,29,29,'#f3d2a2')+ell(466,62,25,25,'#585675')+
      repeat(38,i=>spark((i*163+17)%600,14+(i*23)%100,i%3?'#b49ab1':'#e9c6a8',1+i%3))+
      (d(1)?'':spark(268,77,'#f2d2ab',6))+
      path('M0 211L96 139l43 26l75-76l91 84l32-26l34 33l27-45l113 79l60-31l29 24v52H0Z','#77758a','#53566e',2)+
      path('M178 127l36-38l39 36l-30-9l-8 15l-13-14Z','#b8a0ab','none')+
      path(d(2)?'M370 181l28-46l51 36l-38-12l-6 22l-13-13Z':'M370 181l28-46l51 36l-38-12l-14 15l-5-6Z','#ba9eab','none')+
      path('M0 231q110-26 291-14q173 10 309-11v102H0Z','#788b94','none')+
      repeat(34,i=>{const x=(i*107)%600,y=229+(i*41)%63;return line(x,y,x+12+i%18,y,i%2?'#a698a4':'#666f88',1.3);})+
      path('M0 269q106 11 183 27q187 40 417-29v133H0Z','#626c74','none')+
      path('M0 329q120-22 252 3q185 21 348-22v90H0Z','#747477','none')+
      pine(34,282,176,'#526e72','#617b78')+pine(109,238,137,'#547174','#66807b',d(0))+
      pine(69,273,118,'#4a666f','#587376')+pine(551,273,166,'#506b72','#67817b')+
      pine(592,282,140,'#48636d','#5f7978')+pine(505,273,83,'#5a7276','#688283')+
      ell(180,337,100,14,'#5b606f')+path('M86 328l80-99l70 100Z','#c58a81',ink,2.4)+
      path('M166 229l55 22l53 77l-38 1Z','#a8717c',ink,2)+
      path('M118 329l48-88l34 88Z','#865d74',ink,2)+path('M166 243l-7 84h39Z','#a8727f','none')+
      (d(3)?spark(181,278,'#d0a0a0',7):ell(181,278,6,6,'#d0a0a0',ink,1))+
      line(221,251,245,316,'#dbb3a0',1)+line(245,316,249,d(4)?317:308,'#483f59',2.5)+
      ell(337,342,65,13,'#796e78')+ell(337,339,37,8,'#59576b')+
      repeat(7,i=>ell(302+i*11,337+(i%2)*4,7,4,'#a59196',ink,1))+
      path('M319 335l31-13m-25 0l27 13','none','#9a6b73',5)+
      path('M321 324q-11-14 7-23q-3 12 5 11q15-7 10-22q19 15 12 30q-13 15-34 4Z','#da8b7f','#6d5168',1.6)+
      path('M329 322q-1-9 8-11q-1 7 4 6l4-7q8 12-3 17Z','#ecc095','none')+
      spark(339,293,'#e5ae91',3)+(d(5)?'':spark(329,303,'#edc196',3))+
      group(399,339,path('M0-9l33-4v17L0 10Z','#8a666d',ink,1.5)+ell(0,0,9,10,'#c29186',ink,1.5)+
        ell(0,0,d(8)?3:5,d(8)?3:6,'none','#936a75',1.3))+
      group(465,278,path(d(6)?'M-7 5l14-11':'M-7 5q0-16 7-16q7 0 7 16','none',ink,2)+
        rect(-10,5,20,24,'#e4b797',4,ink,2)+rect(-12,5,24,5,'#846773',2,ink,1.5)+rect(-12,25,24,6,'#846773',2,ink,1.5)+line(0,11,0,24,'#ab7e7c',1))+
      group(516,340,path('M-11-18H4l1 15q17-3 17 8v6H-12Z','#a37b84',ink,1.5)+
        (d(7)?'':rect(-8,-4,12,5,'#d3a790',1,ink,1)))+
      repeat(34,i=>path(`M${(i*127)%600} ${313+(i*71)%83}l5 -3l2 2`,'none','#919081',1.2));
  }

  const drawings = [cafe,garden,beach,library,market,camp];
  globalThis.drawPostcard = (index, side) => drawings[index](() => Boolean(side)) +
    `<g opacity=".28" pointer-events="none">${texture(index)}</g>`;
})();
