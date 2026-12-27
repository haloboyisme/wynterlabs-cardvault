import {wallId,wallContent,wideWindow,windowStyle} from "./WallMove";
import {material} from "./Finishes";
import {initial,sizes,landing,type Port} from "./solo";
import {Scene,orbit} from "./mesh";
import type {Addons,Look,Piece} from "./world";

const palette:Record<string,number>={
  peach:0xffcea5,honey:0xe9a26d,chestnut:0xb86f4e,umber:0x764537,rose:0xffb6a6,
  ink:0x382846,copper:0xd45a38,snow:0xeae3ff,orchid:0xa579ed,sea:0x229eac,
  laser:0xf5319a,forest:0x14645a,sunrise:0xff9332,slate:0x637092,lemon:0xffdb4b,
  violet:0x8551e7,melon:0xf65c6b,mint:0x42cbae,sky:0x449bea,night:0x323252,
  cream:0xffebcd,berry:0xcf3b69,black:0x302739,aqua:0x4ce7de,
  indigo:0x4a3f99,jade:0x177564,amber:0x9b5220
};
const dark=0x35243f,gold=0xffbe52,white=0xfff0cf,wood=0x8b4551,oak=0xe58c56,teal=0x42c6b7;
const tint=(key:string,addons:Addons)=>addons[key]?parseInt(addons[key].tint.slice(1),16):palette[key];
export function actor(m:Scene,look:Look,addons:Addons,x:number,z:number,yaw:number,phase:number,pose="",reach=0,time=0,blend=1,elevation=0,actorId=-2){
  const b=m.box.bind(m),o=m.ball.bind(m),r=m.spin.bind(m);
  const skin=palette[look.skin],hair=tint(look.dye,addons),coat=tint(look.color,addons),shoe=tint(look.shoes,addons);
  m.at(x,z,yaw,elevation);m.id=actorId;
  if(!pose)o(0,.022,0,.48,.016,.36,0x8a5266);
  const seated=["Sit","Read"].includes(pose);
  const h=seated ? .23*blend : .055*Math.abs(phase)+(time?.018*Math.sin(time*.0028):0),pants=look.legs==="jeans"?0x384e89:look.legs==="cargo"?0x4b615b:dark;
  for(const j of [-1,1]){
    const step=j*phase;
    if(seated&&blend>.05){
      b(j*.16,.54+.27*blend,.26*blend,.27,.27+.24*(1-blend),.3+.29*blend,pants);
      o(j*.16,.33+.29*blend,.51*blend,.135,.25,.13,pants);
      o(j*.16,.15+.24*blend,.07+.52*blend,.16,.14,.22,shoe);
    }else{
    const lift=Math.max(0,step)*.18;
    b(j*.158,.37+lift,step*.16,.288,.54,.31,look.legs==="shorts"?skin:pants);
    if(look.legs==="shorts")b(j*.153,.53,step*.1,.28,.24,.3,pants);
    if(look.legs==="cargo")b(j*.28,.42,step*.1,.09,.17,.24,0x758465);
    b(j*.165,.148+lift,.07+step*.25,.316,.196,.442,shoe);
    b(j*.165,.211+lift,.242+step*.25,.22,.048,.108,white);
    b(j*.165,.053+lift,.07+step*.25,.323,.082,.46,white);
    }
    if(pose==="Read"){
      for(const u of [.2,.4,.6,.8,1]){
        o(j*(.4-.06*u),1.04+h-.22*Math.sin(u*Math.PI)-.16*u,.47*u,.115,.12,.116,u===1?skin:coat);
      }
    }else if(pose==="Type"||pose==="Arcade"||pose==="Card"||pose==="Inspect"){
      const holding=pose==="Card"||pose==="Inspect",lift=holding?.31*reach:.052*Math.sin(time*.039+j*1.57);
      for(const t of [.2,.45,.68,.91,1.1]){
        o(j*(.39-.19*t*reach),.99-.36*(1-reach)*t+lift*t-.11*Math.sin(t*Math.PI),.52*t*reach,.12,.125,.12,t>1?skin:coat);
      }
      if(holding&&j===1&&reach>.35){
        b(0,.99+lift,.61*reach,.34,.47,.037,gold);
        b(0,.99+lift,.63*reach,.29,.42,.025,0x653acf);
        o(0,.99+lift,.65*reach,.09,.1,.02,teal);
      }
    }else if(pose==="Cheer"){
      const swing=.68+.23*Math.sin(time*.014);
      for(const u of [.2,.4,.6,.8,1])o(j*(.37+.52*u*Math.sin(swing)),1+h+.54*u*Math.cos(swing),.1*u,.126,.14,.13,u===1?skin:coat);
    }else if(pose==="Plant"&&reach){
      for(const u of [.2,.4,.6,.8,1]){
        const scoop=Math.sin(reach*Math.PI);
        o(j*(.4-.23*reach*u),1.02-.41*u-.19*scoop*u,.51*reach*u,.12,.13,.12,u===1?skin:coat);
      }
    }else if(reach&&j===1){
      const a=reach*(pose==="Switch"?1.95:pose==="Plant"?.94:1.57);
      for(const t of [.09,.21,.33,.45])o(.38-.2*t*reach,1.04-t*Math.cos(a)-(pose==="Switch"?0:.14*reach),t*Math.sin(a),.122,.122,.122,t>.4?skin:coat);
    }else if(pose==="Wave"&&j===1){
      o(.54,1.06+h,0,.23,.13,.14,coat);
      const wave=.78*Math.sin(time*.015);
      for(const u of [.33,.66,1])o(.71+.32*u*Math.sin(wave),1.07+h+.36*u*Math.cos(wave),.12*u,.11,.125,.11,u===1?skin:coat);
    }else{
    b(j*.406,.87+h,-step*.17,.235,look.top==="tee"?.27:.414,.316,coat);
    b(j*.406,.732+h,-step*.17,.249,.071,.333,white);
    o(j*.414,.618+h,-step*.235,.132,.143,.144,skin);
    }
  }
  if(pose==="Read"){
    const page=Math.PI*(.5+.5*Math.sin(time*.003));
    for(let i=1;i<=8;i++)b(.039*i*Math.cos(page),1.17+.037*i*Math.sin(page),.49,.05,.04,.29,white);
    for(const j of [-1,1]){
      b(.175*j,1.08,.49,.34,.09,.35,0x78427b);
      b(.175*j,1.14,.49,.31,.045,.31,white);

    }
  }
  if(look.legs==="skirt")r(0,.42,0,[[.41,0],[.27,.28],[0,.28]],0x4b336c,.84);
  b(0,h+.856,0,.642,.519,.51,coat);
  b(0,h+.636,0,.66,.076,.53,dark);
  if(look.top==="hoodie"){
    o(0,h+1.03,-.13,.414,.18,.32,coat);
    b(0,h+.72,.27,.36,.13,.045,0x512f87);
    for(const j of [-1,1])b(.09*j,h+.95,.27,.023,.19,.04,white);
  }
  if(look.top==="varsity"){
    b(0,h+.83,.273,.15,.46,.05,white);
    for(const j of [-1,1])o(j*.385,h+.86,-j*phase*.17,.144,.21,.15,white);
  }
  if(look.top==="sailor"){b(0,h+1,.255,.48,.115,.06,white);b(0,h+.877,.28,.105,.21,.065,0xf54965);}
  if(look.top==="tee")o(0,h+.85,.28,.115,.115,.035,gold);
  o(0,1.61+h,-.08,.538,.549,.48,hair);
  r(0,1.49+h,.045,[[0,-.403],[.315,-.403],[.456,-.296],[.479,.207],[.375,.366],[0,.4]],skin,.89,20);
  for(const side of [-1,1]){
    b(side*.19,1.71+h,.418,.14,.025,.034,dark);
    if(pose!=="Rest")o(side*.26,1.4+h,.406,.067,.026,.012,0xff836e);
  }
  for(const j of [-1,1]){
    o(.468*j,1.47+h,.02,.091,.116,.09,skin);
    if(pose==="Rest"||pose==="Cheer"||time>0&&time%4100<135)b(.19*j,1.52+h,.45,.16,.034,.04,dark);
    else{
    o(.169*j,1.57+h,.443,.148,.187,.069,dark);
    o(.169*j,1.565+h,.458,.128,.155,.069,0xfff9ec);
    o(.151*j,1.576+h,.506,.081,.127,.04,dark);
    o(.151*j,1.54+h,.536,.061,.076,.023,palette[look.eyes]);
    o(.151*j-.022,1.622+h,.551,.034,.041,.018,0xffffff);
    o(.151*j+.027,1.529+h,.559,.015,.017,.01,white);
    }
    o(.31*j,1.374+h,.39,.055,.026,.02,0xf18b80);
    o(.428*j,1.71+h,.16,.1,look.hair==="bob"?.45:.23,.21,hair);
    if(look.hair==="buns")o(.47*j,1.97+h,-.085,.235,.245,.23,hair);
  }
  if(pose==="Wave"||pose==="Cheer"){
    for(let j=-2;j<=2;j++)o(j*.037,1.304+h+j*j*.009,.48,.024,.018,.012,dark);
    if(pose==="Cheer")for(let j=-2;j<=2;j++)o(j*.32,2.55-.3*Math.abs(j),0,.056,.108,.056,gold);
  }else for(let i=-2;i<=2;i++)o(i*.025,1.295+h+.009*i*i,.461,.022,.019,.021,dark);
  b(0,.91+h,.27,.055,.067,.045,gold);
  for(let i=-2;i<=2;i++)o(i*.164,1.894+h-.023*Math.abs(i),.307-Math.abs(i)*.035,.165,.17+(i===-1?.086:0),.152,hair);
  if(look.hair==="spikes")for(let i=-2;i<=2;i++)r(i*.165,h+1.92,0,[[.18,0],[0,.41-.04*Math.abs(i)]],hair);
  if(look.hat==="cap"){o(0,2+h,-.04,.555,.252,.51,coat);o(0,1.982+h,.406,.528,.051,.31,coat);o(0,2.12+h,.392,.074,.078,.044,gold);}
  if(look.hat==="ears")for(const j of [-1,1])r(.34*j,1.93+h,0,[[.222,0],[0,.486]],hair,.75,5);
  if(look.hat==="crown"){
    r(0,h+2.07,0,[[.32,0],[.35,.14],[0,.14]],gold);
    for(let i=-1;i<=1;i++)r(.231*i,h+2.2,.1,[[.11,0],[0,.2]],gold,.8,5);
  }
}

export function furniture(m:Scene,p:Piece,a:Addons,light:boolean,finish:string,seed:string,opening=0){
  const b=m.box.bind(m),o=m.ball.bind(m),r=m.spin.bind(m);
  const custom=a[p.kind],kind=custom?.model??p.kind;
  const dyed=p.tint?parseInt(p.tint.slice(1),16):undefined;
  const accent=dyed??(custom?tint(p.kind,a):teal);
  const oak=dyed??0xe58c56,wood=dyed??0x8b4551,dark=dyed??0x35243f;
  m.at(p.x,p.z,p.turn*Math.PI/2);
  o(0,.022,0,.53,.017,.48,0xa36669);
  if(kind==="aquarium"){
    b(0,.36,0,.89,.72,.64,wood);b(0,.4,.33,.68,.48,.04,accent);
    b(0,1.16,0,.87,.77,.58,0x185884);
    for(const y of [.76,1.58])b(0,y,0,.97,.1,.67,dark);
    for(const j of [-1,1]){
      o(.18*j,1.16+j*.14,.31,.13,.08,.04,j>0?gold:0xff7154);
      b(.04*j,1.16+j*.14,.31,.08,.14,.04,0xff9568);
      o(.24*j,1.19+j*.14,.35,.02,.02,.02,dark);
      for(let i=0;i<3;i++)o(.34*j,1+i*.19,.31,.032,.032,.02,0x8cfff7);
    }
    b(0,1.49,.3,.85,.044,.06,teal);
  }else if(kind==="jukebox"){
    b(0,.73,0,.86,1.36,.65,dark);
    o(0,1.41,0,.43,.43,.32,accent);
    for(const j of [-1,1])b(j*.38,.81,.34,.084,1.3,.085,0xff69c0);
    for(const y of [.26,.4,.54,.68])b(0,y,.34,.59,.055,.07,gold);
    for(const [radius,z,c] of [[.31,.34,accent],[.23,.38,dark],[.09,.42,gold]])
      o(0,1.32,z,radius,radius,.042,c);
    b(0,.92,.36,.55,.095,.08,white);
  }else if(kind==="gumball"){
    r(0,0,0,[[.39,0],[.38,.13],[.22,.2],[.24,.64],[.35,.73]],dyed??0xe84968);
    o(0,1.12,0,.4,.42,.4,0xa3d9ff);
    for(let i=0;i<16;i++){
      const t=i*2.4;
      o(.25*Math.cos(t),.94+i*.021,.25*Math.sin(t),.097,.097,.097,[gold,teal,0xff69bd,0x8459ea][i%4]);
    }
    o(0,1.52,0,.27,.09,.27,dyed??0xe84968);b(0,.44,.25,.16,.14,.09,gold);
  }else if(kind==="pedestal"){
    b(0,.47,0,.6,.94,.6,dark);
    for(const y of [.1,.9])b(0,y,0,.78,.12,.78,accent);
    r(0,0,0,[[0,1.02],[.33,1.45],[.19,1.71],[0,1.75]],dyed??0xb78aff,1,6);
    o(0,1.48,.24,.06,.11,.05,white);
  }else if((kind==="bed"||kind==="longbed")&&!p.compact){
    const n=kind==="bed"?2:3,mid=(n-1)/2;
    b(0,.25,mid,.98,.39,n-.04,wood);
    b(0,.52,mid,.97,.3,n-.09,white);
    b(0,.79,-.44,.99,1.28,.1,dark);
    b(0,1,-.37,.85,.58,.09,accent);
    for(const i of [-1,0,1])o(.26*i,1,-.31,.037,.037,.022,gold);
    o(0,.74,.18,.44,.13,.39,white);
    b(0,.68,mid+.54,.99,.1,n-1.07,(custom||p.tint)?accent:0x6862bc);
    for(let i=0;i<n-1;i++){
      b(0,.74,.73+i,.98,.02,.09,teal);
      for(const x of [-.29,0,.29])o(x,.747,1+i,.066,.012,.066,gold);
    }
  }else if(kind==="sofa"){
    b(1,.31,0,2.95,.35,.89,wood);
    for(let i=0;i<3;i++){
      b(i,.5,0,.94,.17,.85,accent);b(i,.91,-.32,.96,.94,.29,accent);
      o(i,1.12,-.15,.06,.06,.03,gold);
    }
    for(const i of [-.43,2.43])b(i,.65,0,.14,.63,.91,dark);
    if(p.tint){
      b(1,.24,.456,2.88,.055,.036,0x84ffef);
      for(const i of [0,1,2])for(const j of [-1,1])b(i+j*.24,1.04,-.157,.034,.54,.035,white);
    }
  }else if(kind==="clock"){
    b(0,.82,0,.68,1.6,.48,wood);
    o(0,1.6,0,.44,.44,.26,oak);o(0,1.6,.23,.36,.36,.06,white);
    b(0,1.72,.31,.04,.24,.04,0x322449);b(.09,1.6,.31,.19,.04,.04,0x322449);
    b(0,.76,.26,.035,.78,.04,gold);o(0,.4,.28,.16,.16,.05,gold);
  }else if(kind==="vase"||kind==="bonsai"){
    r(0,0,0,kind==="vase"?[[.2,0],[.37,.42],[.14,.74],[.18,.83]]:[[.3,0],[.44,.3],[0,.32]],accent);
    b(0,.7,0,.1,.83,.1,wood);
    for(const j of [-1,0,1]){
      const d=kind==="bonsai"?.31:.16;
      o(j*.24,1.26-.24*Math.abs(j),0,d,.17,d,kind==="bonsai"?0x55bf79:j?0xff7da6:gold);
    }
  }else if(kind==="computer"||kind==="laptop"){
    const portable=kind==="laptop",frame=dyed??(portable?0xab89ff:0xffc775);
    // Each workstation includes its own single-tile stand.
    b(0,.43,0,.86,.78,.67,0x352754);
    b(0,.41,.34,.74,.62,.055,frame);
    for(const y of [.26,.55]){b(0,y,.38,.68,.24,.045,0x574383);b(0,y+.04,.42,.23,.04,.04,teal);}
    b(0,.84,0,.99,.12,.93,frame);
    const y=portable?1.21:1.42,w=portable?.77:.93;
    if(!portable){b(0,1.03,-.21,.14,.29,.14,white);b(0,.93,-.21,.49,.06,.26,dark);}
    b(0,y,-.2,w,portable?.54:.68,portable?.075:.21,dark);
    b(0,y,-.093,w-.08,portable?.45:.57,.04,frame);
    b(0,y,-.06,w-.15,portable?.38:.49,.035,0x303171);
    b(-.12,y+.044,-.035,.28,.215,.022,teal);
    b(-.12,y+.105,-.018,.22,.024,.014,white);
    for(const h of [-.08,0,.08])b(.165,y+h,-.035,.153,.033,.023,h===0?gold:0xff80ba);
    b(0,.933,.19,portable?.77:.62,.068,.37,dark);
    for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)b(i*.076,.975,.09+j*.085,.061,.022,.058,j===2?teal:white);
    if(!portable)o(.394,.949,.22,.065,.05,.106,white);
  }else if(kind==="console"){
    b(0,.84,0,.88,1.66,.76,dark);b(0,1.13,.4,.74,.58,.06,0x183253);
    b(0,1.64,.41,.77,.17,.04,accent);b(0,.72,.41,.89,.13,.21,oak);
    for(const j of [-1,1]){o(j*.21,.83,.49,.075,.075,.075,gold);b(j*.15,1.13,.45,.15,.15,.02,accent);}
  }else if(kind==="drawer"){
    b(0,.57,0,.95,1.12,.85,wood);
    for(const y of [.23,.56,.89]){
      b(0,y,.43,.86,.29,.08,oak);o(0,y,.5,.07,.07,.06,gold);
    }
    b(0,1.16,0,1,.12,.96,accent);
    if(p.tint)for(const x of [-.44,.44])b(x,.58,.487,.045,.94,.04,gold);
  }else if(kind==="wardrobe"){
    b(.5,1.15,0,1.98,2.3,.89,dark);
    if(opening){
      b(.5,1.19,.452,1.83,1.99,.012,0x251832);
      b(.5,1.94,.47,1.7,.04,.04,gold);
      for(const i of [0,1,2,3])b(-.1+i*.4,1.36,.474,.33,1,.05,[teal,gold,0xe974b0,0x8875eb][i]);
    }
    for(const side of [0,1]){
      const i=side+(side?1:-1)*opening*.43;
      b(i,1.15,.46,.9,2.1,.08,wood);b(i,1.4,.49,.71,1.36,.04,0x91cde2);
      o(i+(side?-.36:.36),1,.55,.063,.063,.06,gold);
    }
    b(.5,2.34,0,2,.12,.97,oak);
    for(const x of [-.22,.22,.78,1.22])for(const z of [-.22,.22])
      r(x,2.4,z,[[.14,0],[.14,.09],[0,.09]],oak);
  }else if(kind==="table"||kind==="desk"&&!p.compact){
    const table=kind==="table",w=table?3:2,d=table?2:1;
    for(const x of [-.34,w-.66])for(const z of [-.34,d-.66])b(x,.43,z,.14,.86,.14,wood);
    b((w-1)/2,.85,(d-1)/2,w-.03,.15,d-.03,(custom||p.tint)?accent:oak);
    if(table){
      b(1,.938,.5,.63,.024,1.98,teal);
      for(const x of [0,2])for(const z of [0,1])o(x,.96,z,.31,.04,.31,white);
    }else{
      b(0,.62,.21,.68,.27,.47,wood);b(0,.62,.46,.25,.05,.04,gold);
      b(.91,.96,.05,.68,.06,.5,white);b(.91,1,.05,.03,.03,.5,wood);
    }
  }else if(kind==="desk"||kind==="chair"||kind==="stool"||kind==="bed"){
    const y=kind==="desk"?.81:.44;
    for(const j of [-1,1])for(const k of [-1,1])b(j*.34,y/2,k*.3,.1,y,.105,wood);
    b(0,y,0,.96,.15,.83,(custom||p.tint)?accent:oak);
    if(kind==="chair"){b(0,.91,-.34,.9,.98,.18,accent);b(0,.59,.033,.88,.169,.69,accent);b(0,1.28,-.23,.63,.064,.06,white);}
    if(kind==="desk"){b(0,.645,.28,.63,.23,.15,wood);b(0,.66,.385,.22,.045,.08,gold);}
    if(kind==="bed"){b(0,.58,0,.94,.22,.94,accent);o(0,.74,-.27,.37,.134,.183,white);}
    if(kind==="stool")o(0,.54,0,.435,.135,.415,(custom||p.tint)?accent:0xfe7171);
  }else if(kind==="books"){
    b(.26,1.62,.42,.12,.5,.026,0xfc4763);
    if(light){
      b(0,1.63,.44,.47,.39,.026,white);
      o(0,1.63,.47,.14,.14,.02,0x413076);
      o(.05,1.66,.49,.12,.12,.02,gold);
    }
    b(0,.918,0,.97,1.8,.62,wood);
    for(let i=0;i<3;i++){
      b(0,.14+i*.56,.05,.984,.09,.73,oak);
      for(let j=0;j<5;j++){
        const h=.29+((i*3+j*7)%5)*.037;
        b((j-2)*.159,.19+h/2+i*.56,.272,.14,h,.212,[accent,gold,0x9373dd,0xfc8888,white][(i+j)%5]);
        b((j-2)*.159,.24+i*.56,.383,.118,.026,.015,white);
      }
    }b(0,1.84,0,1,.12,.752,oak);
  }else if(kind==="lamp"){
    r(0,0,0,[[.38,.02],[.35,.1],[.065,.18],[.045,1.36]],dark);
    r(0,1.27,0,[[.46,0],[.29,.5],[0,.5]],(custom||p.tint)?accent:!light?0x9784be:finish==="amber"?0xff932d:0xffdb72);
    if(light)o(0,.036,0,.82,.009,.73,finish==="amber"?0xffbf62:0xffecaf);
    o(0,1.81,0,.085,.083,.082,gold);b(0,1.28,0,.88,.04,.04,white);
  }else if(kind==="plant"){
    r(0,0,0,[[.24,.02],[.33,.5],[.37,.51],[.37,.61],[0,.61]],(custom||p.tint)?accent:0xff9878);
    for(let j=0;j<7;j++){
      const t=j*2.4;
      o(Math.sin(t)*.25,.85+(j%3)*.134,Math.cos(t)*.244,.163,.28,.17,[0x278778,0x54cd88,0x93d947][j%3]);
    }o(0,1.22,0,.17,.417,.17,0x61bd69);
    if(seed)for(const j of [-1,0,1]){
      for(let i=0;i<5;i++)o(.24*j+Math.cos(i*1.257)*.105,1.56-.21*Math.abs(j)+Math.sin(i*1.257)*.105,.17,.104,.1,.06,seed==="iris"?0xc48aff:0xfe604a);
      o(.24*j,1.56-.21*Math.abs(j),.23,.074,.074,.05,gold);
    }
  }else if(kind==="speaker"){
    b(0,.648,0,.764,1.25,.643,dark);
    for(const y of [.38,.956]){o(0,y,.319,.25,.25,.035,accent);o(0,y,.35,.18,.18,.032,0x55476a);o(0,y,.38,.086,.086,.023,dark);}
  }else if(kind==="cardstand"){
    r(0,0,0,[[.44,0],[.44,.12],[.16,.21],[.12,.85],[.38,.92]],dark);
    b(0,.91,0,.86,.1,.66,gold);
    b(0,1.47,0,.79,1.09,.12,accent);
    b(0,1.47,.07,.7,1,.03,0x241837);
    b(0,.98,.13,.83,.09,.16,gold);
  }else if(kind==="cardshelf"||kind==="boxcase"||kind==="deckrack"){
    const narrow=kind==="deckrack",cards=kind==="cardshelf",mid=narrow?0:.5,w=narrow?.98:1.98;
    b(mid,1.08,-.33,w,2.14,.12,0x281c42);
    for(const j of [-1,1])b(mid+j*(w/2-.05),1.08,0,.1,2.16,.86,wood);
    b(mid,2.18,0,w,.16,.92,accent);
    b(mid,2.18,.47,w-.14,.05,.03,gold);
    for(const y of [.16,1.13]){
      b(mid,y,0,w,.14,.94,dark);
      b(mid,y,.48,w,.045,.03,accent);
      for(let i=0;i<(narrow?2:3);i++){
        const x=narrow?i*.4-.2:i*.58-.08;
        const color=[0x8a66ed,0x30d7cf,0xff629c][(i+(y>1?1:0))%3];
        if(cards){
          b(x,y+.51,.14,.56,.81,.09,gold);
          b(x,y+.51,.2,.49,.74,.04,0x32294e);
        }else{
          const width=narrow?.34:.53,depth=narrow?.38:.62;
          b(x,y+.42,.07,width,.68,depth,color);
          const front=.08+depth/2;
          b(x,y+.64,front,width,.09,.02,white);
          b(x,y+.22,front,width,.1,.02,0x372c60);
          o(x,y+.44,front,narrow?.11:.17,.14,.026,gold);
          b(x,y+.755,.07,width*.22,.018,depth,white);
        }
      }
    }
  }else if(kind==="case"){
    b(0,.59,0,.97,1.14,.67,dark);
    for(const y of [.38,.885])for(const j of [-1,1]){
      b(.2*j,y,.346,.31,.423,.058,gold);b(.2*j,y,.383,.245,.35,.03,j===1?accent:0x9c80ef);o(.2*j,y,.402,.087,.087,.017,white);
    }b(0,1.18,0,.99,.1,.72,oak);
  }
}

export function roomMesh(layout:Piece[],theme:number,addons:Addons,build:boolean,solo=initial(),camera?:{x:number;z:number;scale?:number},quality="Medium",season="",omit=-1,angle=orbit(0,sizes[solo.room.size-1]),openDoor=false){
  const m=new Scene(),b=m.box.bind(m),o=m.ball.bind(m);
  const local=solo.room,[cols,rows]=sizes[local.size-1];
  m.orbit=angle;
  m.factor=11/cols;m.center=(cols-1)/2;
  if(camera){m.factor=camera.scale??1;m.center=5+camera.x;m.front=camera.z;}
  const arcade=theme===4,house=theme===3,greenhouse=solo.here==="garden"&&!arcade&&!house;
  const surfaces=local.surfaces;
  const paint=material("wall",surfaces?.wall)?.colors;
  const paving=material("floor",surfaces?.floor);
  const color=(key:string,fallback:number)=>surfaces?.[key]?parseInt(surfaces[key].slice(1),16):fallback;
  const wall=paint?.[0]??(greenhouse?0x67bca2:arcade?0x3a2a67:house?0x81516a:[0x9072c1,0x429da5,0xe18474][theme]);
  function windowAt(x:number,mount?:string){
    const key=mount??wallContent(surfaces??{},["front",x]);
    if(!key)return;
    const extra=key.startsWith("grand-"),narrow=!wideWindow(key);
    const view=windowStyle(key)==="classic"?undefined:material("windows",key);
    const frame=view?.colors[1]??white;
    const skyline=!view||view.pattern==="skyline";
    if(view?.pattern==="none")return;
    const y=extra?1.68:2,w=narrow?.72:extra?2.48:2.08;
    const sky=view?.colors[0]??(greenhouse?0x8ae5ed:arcade?0x33259a:house?0x5c416b:0x393881);
    b(x,y,-.442,w+.2,2.326,.144,frame);
    b(x,y,-.345,w,2.137,.067,sky);
    for(let k=0;k<10;k++)o(x+Math.sin(k*23)*w*.4,y-.5+(k*37%9)*.154,-.29,.029,.03,.013,white);
    o(x+w*.17,y+.52,-.283,w*.13,w*.13,.014,view?.colors[2]??0xffda79);
    if(arcade&&skyline&&w>1){
      // A tiny commuter saucer over the skyline.
      o(x-.23*w,y+.44,-.24,.122,.14,.032,0x6ffff1);
      o(x-.23*w,y+.371,-.204,.277,.064,.041,0xff518d);
      for(const d of [-.148,0,.148])o(x-.23*w+d,y+.373,-.16,.029,.026,.014,gold);
    }
    if(skyline){
      for(let k=-3;k<=3;k++){
        b(x+k*w/7,y-.78,-.253,w/7,.56+.25*Math.cos(k*4),.04,0x6954b3);
        for(let row=0;row<2;row++)b(x+k*w/7,y-.88+row*.115,-.22,.095,.058,.025,(k+row)%2?gold:teal);
      }
    }else{
      for(let k=-2;k<=2;k++)o(x+k*w/5,y-.93,-.26,w/9,.42+.14*Math.cos(k*3),.025,frame);
    }
    if(view?.pattern!=="panorama"){
      b(x,y,-.204,.064,2.128,.116,frame);b(x,y+.06,-.204,w,.069,.12,frame);
    }
    b(x,y-1.15,-.25,w+(narrow?.22:.3),.106,.53,oak);
  }
  const port:Port=solo.ports?.[solo.here]??local.entry??["front",8];
  function hanging(x:number,item:string){
    const glow=color("glow",local.light?0xfff799:0x60efff);
    if(item.startsWith("card")){
      b(x,2,-.35,.94,1.48,.15,gold);
      b(x,2,-.25,.85,1.38,.1,dark);
    }else if(item==="vinyl"){
      b(x,2,-.36,.94,1.18,.12,dark);
      for(const [radius,z,c] of [[.37,-.25,gold],[.23,-.21,oak],[.12,-.17,teal]])
        o(x,2.1,z,radius,radius,.04,c);
      b(x,1.57,-.25,.54,.1,.08,gold);
    }else if(item==="comet"){
      for(let i=0;i<7;i++)b(x-.32+i*.09,1.66+i*.09,-.27,.13,.13,.1,i%2?glow:0xff68c1);
      o(x+.22,2.24,-.22,.22,.22,.1,gold);
      o(x+.22,2.24,-.14,.12,.12,.06,white);
    }else if(item==="pennant"){
      b(x,2.6,-.28,.98,.08,.12,gold);
      for(let i=0;i<10;i++)b(x,2.49-i*.11,-.29,.83-Math.max(0,i-5)*.16,.12,.09,0x8c45df);
      for(const j of [-1,1])b(x+j*.13,2.14,-.2,.12,.5,.06,glow);
    }else if(item==="light"){
      b(x,2,-.36,.32,1.14,.18,dark);
      for(const j of [-1,1])b(x,2+j*.48,-.205,.48,.12,.23,gold);
      b(x,2,-.2,.26,.85,.21,glow);b(x-.06,2,-.08,.052,.72,.04,white);
    }else if(item==="shelf"){
      b(x,1.44,-.23,.93,.13,.54,oak);
      b(x,1.99,-.39,.74,1,.09,dark);
      o(x,2.05,-.17,.27,.27,.25,gold);
      o(x,2.06,.04,.145,.145,.06,teal);
      b(x,1.64,-.17,.37,.25,.3,wood);
    }else if(item==="picture"){
      b(x,2,-.37,.95,1.29,.14,gold);b(x,2,-.28,.83,1.16,.06,white);
      b(x,2,-.232,.73,1.06,.04,0x6844af);
      o(x+.13,2.21,-.18,.156,.156,.035,0xff9858);
      for(const j of [-1,1])m.spin(x+j*.15,1.48,-.115,[[.2,0],[0,j===1?.52:.69]],j===1?teal:0x267188,.19,8);
    }else if(item==="vine"){
      b(x,2.32,-.28,.63,.42,.33,0xf77969);
      for(const j of [-1,0,1])for(let n=0;n<4-Math.abs(j);n++)
        o(x+j*.21+.055*Math.cos(n*3),2.51-n*.285,-.07,.121,.21,.075,n%2?teal:0xaada69);
    }
  }
  function visible(x:number,z:number){
    if(cols<=40)return true;
    const p=angle.map(x,z),unit=80*m.factor;
    const u=480+(p.x-m.center)*unit,v=277*m.factor+(p.z-m.front)*.53*unit;
    return u>=-2*unit&&u<=960+2*unit&&v>=-unit&&v<=640+5*unit;
  }
  if(angle.a>0){
  if(build)m.id=-11;
  if(cols>11)b((cols-1)/2,1.69,-.8,cols,3.45,.14,wall);
  b(5,1.69,-.65,11.16,3.45,.28,wall);
  for(let j=0;j<11;j++)b(j,1.7,-.495,.033,3.29,.03,0x674877);
  b(5,.19,-.446,11.13,.38,.133,wood);b(5,.397,-.413,11.14,.07,.18,oak);
  b((cols-1)/2,3.447,-.51,cols+.26,.132,.53,color("ceiling",dark));
  for(let i=0;i<cols;i++){
    if(!visible(i,0))continue;
    const panel=material("wall",surfaces?.["panel:"+i])?.colors;
    if(panel)b(i,1.69,-.48,.985,3.35,.04,panel[0]);
    if(surfaces?.roof==="beams")b(i,3.5,-.28,.18,.2,.82,color("ceiling",oak));
    if(surfaces?.roof==="stars")for(const d of [-.3,0,.3])o(i+d,3.54,-.22,.056,.07,.05,color("glow",gold));
    b(i,.57,-.43,.94,.69,.07,panel?.[1]??paint?.[1]??(arcade?0x433478:house?0x7b4053:0x5e4989));
    // Paired studs on the modular wall panels.
    for(const dx of [-.29,.29])m.spin(i+dx,3.51,-.51,[[.104,0],[.104,.083],[.085,.101],[0,.101]],color("ceiling",arcade?0x9861fc:oak),1,10);
    b(i,.95,-.4,1,.07,.1,panel?.[2]??paint?.[2]??(arcade?teal:gold));
    if(arcade||house){
      b(i,3.18,-.41,.92,.09,.12,arcade?0xff70bc:oak);
      if(i%2===0)o(i,2.98,-.34,.09,.14,.08,arcade?teal:gold);
    }
  }
  m.id=-1;
  for(let x=0;x<cols;x++){
    if(!visible(x,0))continue;
    if(port?.[0]==="front"&&port[1]===x)continue;
    const item=surfaces?.["hang:top:"+x];
    if(item)hanging(x,item);
    else if(x===1||x===9||x>=12&&x%4===0||surfaces?.["pane:"+x]){
      m.id=wallId(0,x);windowAt(x);m.id=-1;
    }
  }
  // Marquee bulbs and illuminated skyline windows.
  for(let i=0;i<27;i++)o(-.2+i*.4,3.27,-.29,.072,.072,.06,color("glow",house?white:greenhouse?0xacff84:[gold,teal,0xff78b1][i%3]));
  if(arcade||house||greenhouse){
    for(const x of [0,2.25,7.75,10]){
      b(x,1.71,-.2,.09,3.24,.11,arcade?0x67ffff:gold);
      b(x,3.03,-.16,.22,.125,.11,arcade?0xff55ae:oak);
    }
  }
  }else b((cols-1)/2,.05,-.55,cols,.13,.11,wood);
  b((cols-1)/2,-.206,(rows-1)/2,cols+.14,.4,rows+.08,wood);
  const floor=paving?.colors??(greenhouse?[0x73b795,0x82c6a5,0x9ed9b1]:house?[0xb97854,0xc78660,0xde9f71]:arcade?[0x433578,0x4e408e,0x3b326c]:[0xeaae79,0xf5bf88,0xf0b881]);
  const trim=({Winter:0x9deaff,Spring:0xff96bc,Summer:gold,Autumn:0xff7534} as Record<string,number>)[season];
  if(angle.a>0&&trim&&quality!=="Low"){
    for(let i=0;i<cols;i++){
      if(!visible(i,0))continue;
      const y=3.39-.19*Math.abs(Math.sin(i*1.24));
      b(i,y,-.34,1,.045,.04,dark);
      o(i,y-.07,-.27,.09,.11,.08,i%2?trim:white);
    }
  }
  for(const side of ["left","right","bottom"]){
    const bottom=side==="bottom",n=bottom?cols:rows;
    const raised=bottom?angle.a<0:side==="left"?angle.b>0:angle.b<0;
    const palette=material("wall",surfaces?.[side])?.colors??paint;
    for(let i=0;i<n;i++){
      if(!visible(bottom?i:side==="left"?0:cols-1,bottom?rows-1:i))continue;
      if(build)m.id=side==="left"?-12:side==="right"?-13:-14;
      if(bottom)m.at(i,rows-1,Math.PI);
      else m.at(side==="left"?0:cols-1,i,side==="left"?Math.PI/2:-Math.PI/2);
      if(!raised){
        b(0,.065,-.55,1,.14,.14,palette?.[2]??oak);
        continue;
      }
      b(0,1.69,-.65,1.005,3.45,.28,palette?.[0]??wall);
      b(0,.46,-.465,.966,.87,.11,palette?.[1]??wood);
      b(0,.94,-.415,1,.083,.13,palette?.[2]??teal);
      b(0,3.447,-.51,1,.132,.53,color("ceiling",dark));
      b(0,3.21,-.41,.93,.085,.15,color("glow",arcade?0xff70bc:oak));
      m.id=-1;
      if(port?.[0]===side&&port[1]===i)continue;
      const key=surfaces?.["hang:"+side+":"+i];
      if(key&&material("windows",key)){
        m.id=wallId(side==="left"?1:side==="right"?2:3,i);
        windowAt(0,key);m.id=-1;
      }
      else if(key)hanging(0,key);
    }
  }
  m.at(0,0);
  m.id=build?-10:-1;
  m.floorGrid(cols,rows,build,(x,z)=>{
    if(build&&x===5&&z===5)return gold;
    const tile=material("floor",surfaces?.["tile:"+x+":"+z])??paving;
    return (tile?.colors??floor)[(x+z)%2];
  });
  m.id=-1;
  if(!build&&surfaces?.rug!=="off"){
    for(const [r,y,color] of [[2.77,.01,0x674066],[2.66,.013,0xffdda2],[2.56,.016,0x9b5286],[2.21,.018,greenhouse?0x25766a:arcade?0x313076:house?0x682d53:0x824887]])
      m.spin(5,y,4.45,[[r,0],[0,0]],color,.85,48);
    for(let j=0;j<8;j++){
      const t=j*Math.PI/4;
      o(5+Math.cos(t)*1.32,.023,4.45+Math.sin(t)*1.15,.12,.004,.12,j%2?gold:teal);
    }
    for(let j=0;j<20;j++)o(5+2.39*Math.cos(j*Math.PI/10),.02,4.45+2.03*Math.sin(j*Math.PI/10),.066,.003,.066,white);
  }

  const showcase:Port=local.showcase??["front",5];
  const [side]=showcase;
  if((side==="front"?angle.a:side==="bottom"?-angle.a:side==="left"?angle.b:-angle.b)>0){
    const center=landing(showcase,cols);
    m.at(center.x,center.z,side==="front"?0:side==="bottom"?Math.PI:side==="left"?Math.PI/2:-Math.PI/2);
    m.id=-5;
    b(0,1.94,-.39,4.98,2.53,.22,local.finish==="jade"?teal:arcade?0xfe52bf:wood);
    b(0,1.94,-.252,4.86,2.38,.102,dark);
    b(0,.73,-.157,5,.12,.45,oak);
    b(0,3.14,-.18,4.88,.044,.1,teal);
    m.id=-1;
  }
  {
    const door=landing(port,cols);
    m.at(door.x,door.z,port[0]==="front"?0:port[0]==="bottom"?Math.PI:port[0]==="left"?Math.PI/2:-Math.PI/2);m.id=-3;
    b(0,2.48,-.16,1.33,.12,.27,gold);
    for(const j of [-1,1])b(.55*j,1.22,-.08,.08,2.44,.24,oak);
    b(0,1.22,-.16,1.12,2.44,.18,dark);
    if(!openDoor){
    b(0,1.17,-.05,.97,2.27,.07,color("door",teal));
    if(surfaces?.doorStyle==="round")o(0,1.68,.02,.34,.34,.04,0xbffafa);
    else if(surfaces?.doorStyle==="slats")for(let i=0;i<6;i++)b(0,1.35+i*.13,.02,.68,.06,.04,oak);
    else b(0,1.68,.015,.66,.79,.05,0xbffafa);
    o(-.29,.99,.09,.08,.08,.08,gold);
    }
    if(solo.link==="stairs")for(let i=0;i<4;i++)b(0,.1+i*.18,.49-i*.135,1,.18,.16,oak);
  }
  layout.forEach((p,id)=>{if(id===omit)return;m.id=id;furniture(m,p,addons,local.light,local.finish,local.seed);});
  return m;
}
