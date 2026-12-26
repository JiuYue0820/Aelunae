'use strict';
// Original diagram pairs for the bundled catalog. All illustration data is local and static.
(() => {
  function draw(key, profile, index) {
    const [mist, ink, deep, gold] = profile.palette;
    const white = '#fff', muted = '#85909f', dark = '#202836';
    const stroke = (d,c=ink,w=2) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const solid = (d,c) => `<path fill="${c}" d="${d}"/>`;
    const rect = (x,y,w,h,r=5,c=white,opacity=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${opacity}"/>`;
    const dot = (x,y,r,c=ink,opacity=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${opacity}"/>`;
    const text = (x,y,value,size=14,c=deep,weight=540) => `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}">${value}</text>`;
    const repeat = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
    const bars = (x,y,widths,c=ink,step=12) => widths.map((width,i) => rect(x,y+step*i,width,5,2.5,c,i ? .25 : .55)).join('');
    const sheet = (x,y,w,h,r=12,c=white) => rect(x,y+6,w,h,r,deep,.09)+rect(x,y,w,h,r,c);
    const tick = (x,y,c=ink) => dot(x,y,11,c)+stroke(`M${x-5} ${y}l3 3 7-7`,white,2.4);
    const pointer = (x,y) => `<g transform="translate(${x} ${y})"><path d="M0 0L7 31 13 21 22 34 28 30 19 17 31 16Z" fill="${deep}" stroke="white" stroke-width="2"/></g>`;
    const calendar = () => sheet(76,26,211,179)+rect(76,26,211,42,11,ink)+rect(76,54,211,14,0,ink)
      +text(96,53,'OCT',17,white,700)+text(222,53,'2025',15,white,600)
      +repeat(31,i=>{ const x=99+26*((i+2)%7), y=84+26*Math.floor((i+2)/7); return (i===16?dot(x,y,12,ink):'')+text(x-6,y+4,String(i+1).padStart(2,'0'),11,i===16?white:deep); });
    const links = (x,y) => repeat(3,i=>dot(x+12*i,y,3.4,[ink,gold,mist][i]));
    const lens = (x,y) => dot(x,y,24,ink)+dot(x,y,20,white,.94)+stroke(`M${x+17} ${y+17}l18 18`,ink,7);
    const windows = (os) => sheet(62,26,350,176)+rect(62,26,350,29,11,mist)+rect(62,42,350,13,0,mist)
      + (os==='macOS'?repeat(3,i=>dot(80+i*13,41,4,['#ed7868','#eab655','#62b67d'][i])):text(346,45,'−   □   ×',13))
      +text(os==='macOS'?191:82,45,os==='Linux'?'X11':os,12)
      +rect(76,69,85,118,5,mist)+bars(86,83,[60,45,56,34],ink,19)
      +bars(182,77,[92,178,137])+rect(182,124,198,46,6,ink,.12)
      +stroke('M182 122H380V172H182Z',ink)+repeat(4,i=>rect(i%2?376:178,i<2?118:168,8,8,1,ink))
      +text(202,152,os==='macOS'?'AXButton':os==='Linux'?'AT-SPI':'UI Automation',14)+pointer(335,149);
    function editor(rows) {
      return sheet(62,24,356,184,12,dark)+links(82,43)+rect(62,59,356,1,0,white,.14)
        +rows.map(([s,c=mist],i)=>text(82,84+i*22,i+1,12,muted)+text(110,84+i*22,s,14,c)).join('');
    }
    const folder = (x,y) => rect(x,y,15,6,2,ink)+rect(x,y+3,25,15,3,ink);
    const desktop = profile.system;
    let body;
    if (desktop) {
      body = !index ? windows(desktop) : sheet(74,31,332,170)
        +text(97,62,desktop==='macOS'?'Privacy &amp; Security':desktop==='Linux'?'X11 Desktop':'Window controls',16,deep,650)
        + (desktop==='macOS'?['Accessibility','Screen Recording']:desktop==='Linux'?['AT-SPI','XTest']:['Target window','Coordinate assist']).map((label,i)=>
          rect(96,80+i*48,288,40,7,mist)+text(112,105+i*48,label)+rect(328,90+i*48,40,20,10,i?muted:ink)+dot(i?339:357,100+i*48,7,white)).join('')+pointer(352,111);
    } else switch(key) {
      case 'aelunae-appointments':
        body = index ? stroke('M93 114H385',white,3)+['提议','确认','履行'].map((s,i)=>{
          const x=93+i*146;
          return dot(x,114,26,white)+dot(x,114,19,i===2?gold:ink)+text(x-5,120,i+1,16,i===2?deep:white,700)
            +text(x-15,169,s,15,white)+text(x-17,71,['10.12','10.13','10.17'][i],13,mist);
        }).join('') : calendar()+sheet(243,93,174,78,12,deep)+dot(268,117,5,gold)+text(282,122,'周五例会',15,white,600)+text(262,150,'09:00  –  09:30',15,mist);
        break;
      case 'aelunae-long-term':
        body = index ? stroke('M149 116C235 116 241 47 307 47M149 116H307M149 116C235 116 241 183 307 183',mist,2)
          +dot(127,116,50,white)+text(104,122,'长期会话',12)+['桌面','手机','消息渠道'].map((s,i)=>rect(290,29+i*68,126,36,18,i===1?gold:white)+text(318,52+i*68,s,14)).join('')
          : stroke('M96 26V205',ink)+['周一','周三','今天'].map((s,i)=>dot(96,52+i*63,6)+text(50,57+i*63,s,12)+sheet(119,31+i*63,260-i*19,43,12)+bars(141,44+i*63,[112-i*14,200-i*23])).join('');
        break;
      case 'aelunae-appearance':
        body = sheet(55,20,370,193,12,index?'#242437':white)+rect(66,31,92,171,7,index?deep:mist)
          +dot(84,51,9,ink)+bars(76,79,[70,50,60,47],index?white:ink,17)+dot(290,87,30,gold)
          +(index?dot(302,76,28,'#242437'):'')+bars(220,132,[140,96],index?white:ink)
          +rect(184,164,215,27,12,index?deep:mist)+dot(381,177,8,ink);
        break;
      case 'aelunae-context7':
        body = index ? editor([['import { ref } from "vue"',gold],[''],['const count = ref(0)'],['count.value++'],[''],['// Vue 3', '#91dcbf']])
          : sheet(71,26,338,180)+text(95,56,'Library',14,ink)+['Vue.js','Vue Router','VueUse'].map((s,i)=>rect(88,70+i*42,305,35,7,i?white:mist)+text(105,93+i*42,s)+text(318,93+i*42,['v3','v4','...'][i],12)).join('')+tick(367,87);
        break;
      case 'aelunae-git-tools':
        body = index ? editor([['src / theme.js',white],['@@  18   19  @@',muted],['−   spacing: 8,','#ffa299'],['+   spacing: 12,',gold],['+   radius: 6,',gold],['    mode: "auto"']])
          : stroke('M57 152H422',deep,4)+stroke('M113 152C164 152 126 77 191 77H287C351 77 305 152 371 152',ink,4)
          +[65,113,248,371,416].map(x=>dot(x,152,9,deep)+dot(x,152,5,white)).join('')+dot(191,77,10)+dot(287,77,10)+text(163,48,'feature / theme',15)+text(56,186,'main',14);
        break;
      case 'aelunae-json-tools':
        body = index ? sheet(63,38,354,156)+rect(82,56,316,36,8,mist)+text(101,80,'/trips/0/city',16)+text(96,128,'string',12,ink)+text(94,164,'"Kyoto"',26,deep,640)+tick(369,148)
          : editor([['{'],['　"trips": [',gold],['　　 { "city": "Kyoto" }'],['　],'],['　"days": 3',gold],['}']]);
        break;
      case 'aelunae-package-tools':
        body = index ? stroke('M69 119H411',mist,3)+['1.0.0','1.1.0','1.2.0','2.0.0'].map((s,i)=>dot(80+i*106,119,i===3?15:8,i===3?gold:mist)+text(62+106*i,154,s,14,white)).join('')+rect(353,60,87,29,14,gold)+text(376,79,'latest',13)
          : repeat(3,i=>sheet(65+i*118,55+i%2*24,108,105,11)+solid(`M${119+i*118} ${70+i%2*24}l31 16v34l-31 16-31-16v-34l31-16Z`,i===1?deep:ink)
            +stroke(`M${88+i*118} ${86+i%2*24}l31 16 31-16m-31 16v34`,mist,2));
        break;
      case 'aelunae-project-tools':
        body = index ? editor([['src / main.js',white],[''],['function init() {'],['　loadTheme()',gold],['　render()'],['}']])+rect(119,133,90,22,3,gold,.14)+lens(342,131)
          : sheet(72,20,336,192)+stroke('M113 57V158H150M113 86H150M163 103V123H199',muted,1.6)+folder(99,38)+text(134,53,'project')+folder(152,77)+text(189,92,'src')+text(205,128,'main.js',15,ink)+folder(152,150)+text(189,165,'tests');
        break;
      case 'aelunae-runtime-checks':
        body = index ? stroke('M48 118H98L119 72 147 155 178 43 206 118H251L269 94 289 118H432',gold,3)
          +text(53,182,'HTTP',14,mist)+text(98,182,'401',14,white)+text(185,182,'需要身份验证',15,white)
          : sheet(73,28,334,176)+text(96,62,'Runtime',17)+['Node.js','Platform','Architecture'].map((s,i)=>text(96,100+i*36,s)+bars(210,93+i*36,[115-i*25])+tick(373,95+i*36)).join('');
        break;
      case 'aelunae-web-search':
        body = index ? sheet(110,20,260,193)+text(133,54,'开放时间',19,deep,670)+bars(133,72,[202,169,190])+rect(130,114,172,20,3,gold,.6)+text(135,129,'09:00 – 17:00',14)+bars(133,151,[206,161,182])
          : sheet(67,26,346,180)+rect(84,42,312,35,18,mist)+text(105,65,'京都  美术馆  开放时间',13)
          +repeat(3,i=>dot(104,103+i*37,9,i===1?gold:ink)+bars(124,95+37*i,[111-10*i,211-i*25]))+lens(350,116);
        break;
      case 'monthshare-draw':
        body = (index?'':sheet(70,25,340,182)+stroke('M138 80V55H164M319 55H344V80M138 156V180H164M319 180H344V156',ink))
          +stroke('M164 119Q151 93 167 49L212 75Q240 67 268 75L313 49Q329 90 316 119C340 197 140 197 164 119ZM192 120q10-16 20 0M268 120q10-16 20 0M224 136q8 15 16 1q8 14 16-1M184 137l-44-6M183 144l-42 9M296 137l44-6M297 144l42 9',index?mist:ink,index?4:2)
          +(index?solid('M233 130h14l-7 8Z',gold)+pointer(323,153):'');
        break;
      case 'selenodesigner':
        body = index ? rect(67,24,346,129,9,deep)+dot(289,83,46,gold)+solid('M68 132L199 42 307 153H68Z',ink)+solid('M165 153L235 88 336 153Z',mist)
          +repeat(2,i=>rect(67,164+i*21,346,15,3,white,.14)+rect(84+i*65,164+i*21,190,15,3,i?gold:ink))+stroke('M239 157V209',white,2)
          : sheet(63,23,354,186)+repeat(6,i=>rect(83+i*53,44,46,145,1,ink,.08))+text(91,87,'Forma',29,deep,700)+bars(91,106,[100,79])+rect(91,146,84,23,11,deep)
          +dot(320,111,63,ink)+solid('M264 159L381 63V159Z',gold)+pointer(338,118);
        break;
      default: return '';
    }
    const background = index ? deep : mist;
    return `<svg aria-hidden="true" viewBox="0 0 480 232" xmlns="http://www.w3.org/2000/svg" font-family="var(--font-ui)">
      ${rect(0,0,480,232,0,background)}${dot(456,7,211,index?ink:white,.24)}${dot(29,289,188,index?ink:white,.23)}${body}</svg>`;
  }

  function pair(key, profile) {
    return `<div class="plugin-plates" role="group" aria-label="功能示意图">${profile.captions.map((caption,i) =>
      `<figure>${draw(key,profile,i)}<figcaption>${escape(caption)}</figcaption></figure>`).join('')}</div>`;
  }
  window.pluginArtwork = { pair, draw };
})();
