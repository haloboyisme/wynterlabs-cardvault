import {useEffect,useRef} from "react";
import {Scene,width} from "./mesh";
import {actor} from "./models";
import {frames,sequence,smooth} from "./motion";
import type {Look,Addons} from "./world";

export type Story="intro"|"link"|"expand"|"gallery"|"upgrade"|"nook"|"seed"|"finish"|"rank";
const pink=0xff568e,mint=0x4ef5e2,gold=0xffcb49,ink=0x292046,violet=0x8652ff,white=0xfff4ce;
const colors={intro:mint,link:0x69ff9e,expand:mint,gallery:pink,upgrade:gold,nook:0xb996ff,seed:0x81ed6b,finish:pink,rank:gold};
const tau=Math.PI*2;
const ramp=(t:number,a:number,b:number)=>smooth(Math.min(1,Math.max(0,(t-a)/(b-a))));

// The same world geometry, lighting and wardrobe as Walk, with a tighter camera.
// Each shot has an approach, contact, reveal and reaction in 24 exposures.
export function shot(m:Scene,key:Story,frame:number,look:Look,addons:Addons){
  const t=frame/(frames-1),arrive=ramp(t,0,.32),reveal=ramp(t,.27,.77),settle=ramp(t,.7,1);
  const accent=colors[key],wave=Math.sin(t*tau),burst=Math.sin(Math.PI*reveal);
  const box=m.box.bind(m),ball=m.ball.bind(m);
  m.depth.fill(-100);m.ids.fill(-1);m.rgb.fill(0);
  m.id=-1;m.zoom=1;m.center=5.16-.29*arrive+.16*settle;m.front=-.26*wave;
  // Staggered skyline and light rails behind the stage.
  m.at(5,-3);
  for(let i=-7;i<=7;i++){
    const h=1.15+.24*((i*i+7*i+19)%5);
    box(i,-.35,0,.94,h,.8,i%2?0x443788:0x392468);
    for(let j=0;j<3;j++)box(i+.2,h/2-.52-j*.22,.42,.25,.07,.06,(i+j+frame)%5?0x624598:accent);
  }
  m.at(5,2.8);
  box(0,-.3,0,12,.5,5.8,ink);
  for(let i=-5;i<=5;i++){
    const lift=key==="expand"&&i>0?1-ramp(t,.2+i*.065,.47+i*.065):0;
    box(i,-.1-lift,0,.98,.2,5.6,i%2?0x42337d:0x523c95);
    box(i,-.12-lift,2.82,.96,.085,.04,i%2?accent:violet);
    box(i,.02-lift,-2.65,.91,.04,.1,accent);
  }
  for(const x of [-5,5]){
    box(x,1.75,-2.4,.34,3.7,.4,ink);
    for(let i=0;i<8;i++)box(x,i*.45+.16,-2.16,.19,.34,.06,(frame+i)%8<3?accent:violet);
  }
  const z=3.8;
  m.at(7,z);
  m.spin(0,.03,0,[[1.6,0],[1.6,.18],[1.42,.27],[0,.27]],ink,1,24);
  m.spin(0,.12,0,[[1.63,0],[1.63,.065]],accent,1,24);
  const y=1.42+.52*reveal+.08*wave;
  if(key==="link"){
    // Glasshouse ribs rise in staggered sections and the two glass panels part.
    for(let i=-2;i<=2;i++){
      const arch=3.4-.45*Math.abs(i),h=arch*(.2+.8*ramp(t,.1+.08*Math.abs(i),.62));
      box(i*.82,.22+h/2,-.25,.79,h,.17,0x248784);
      box(i*.82,.22+h,-.21,.84,.14,.27,mint);
      box(i*.82,.25+h*.6,-.14,.78,.07,.08,white);
    }
    for(const j of [-1,1]){
      box(j*(.49+.71*reveal),1.48,0,.96,2.42,.14,0x68dfd8);
      box(j*(.09+.71*reveal),1.48,.09,.11,2.42,.1,ink);
      for(let i=0;i<4;i++){
        const x=j*(1.06+.25*i);
        ball(x,.48+.15*i,.52,.27,.31+i*.12,.25,i%2?0x22b783:0x84ea63);
        ball(x,.81+.26*i,.55,.13,.13,.13,i%2?gold:pink);
      }
    }
    for(let i=0;i<3;i++)box(0,.26-i*.06,.38+i*.44,1.2*reveal+.04,.1,.42,white);
  }else if(key==="intro"){
    box(0,1.88,-.45,3.3,3.85,.4,ink);
    box(0,1.88,-.22,3.03,3.58,.09,accent);
    box(0,1.88,-.13,2.75,3.32,.09,0x5945bf);
    ball(0,2.29,0,.77,.77,.08,gold);
    for(const j of [-1,1]){
      const x=j*(.66+reveal*.95);
      box(x,1.88,.16,1.3,3.28,.23,violet);
      box(x-j*.47,1.88,.31,.09,3.13,.06,white);
      for(let i=0;i<4;i++)box(x,1.13+i*.28,.3,.62,.1,.06,ink);
    }
  }else if(key==="seed"){
    m.spin(0,.25,0,[[.67,0],[.83,.83],[.93,.87],[.93,1],[0,1]],0xe65170,1,16);
    box(0,1.25+reveal*.9,0,.13,.05+reveal*1.8,.13,mint);
    for(const j of [-1,1])ball(j*.43*reveal,1.35+reveal*(.56+j*.23),0,.05+.53*reveal,.24,.27,0x53cc77);
    for(let i=0;i<8;i++){
      const a=i*tau/8+.22*wave;
      ball(Math.cos(a)*.63*reveal,1.29+(1.73+Math.sin(a)*.63)*reveal,0,.05+.36*reveal,.05+.36*reveal,.22,i%2?pink:0xff9478);
    }
    ball(0,1.29+1.73*reveal,.21,.12+.34*reveal,.12+.34*reveal,.3,gold);
  }else if(key==="nook"){
    for(const j of [-1,1]){
      box(.78*j,1,0,1.54,.19,1.84,violet);
      box(.78*j,1.16,0,1.42,.21,1.72,white);
      for(let i=0;i<4;i++)box(.78*j,1.27,-.56+i*.3,1,.04,.05,ink);
    }
    for(let i=1;i<=13;i++)box(.1*i*Math.cos(reveal*Math.PI),1.28+.1*i*burst,0,.12,.06,1.61,white);
    ball(0,y+reveal,.1,.71,.71,.12,gold);
    ball(.26,y+reveal+.17,.22,.6,.6,.1,0x543891);
  }else if(key==="upgrade"){
    const span=1.17+reveal;
    box(0,1.78,-.14,span*2,2.75,.28,ink);
    for(const j of [-1,1]){
      box(j*span,1.77,0,.15,2.82,.52,mint);
      for(let k=0;k<2;k++){
        const slide=k?ramp(t,.42,.83):1;
        if(slide===0)continue;
        const x=j*(.47+k*1.01),h=1.83+(1-slide)*2;
        box(x,h,.12,.89,1.49,.1,gold);
        box(x,h,.19,.78,1.34,.05,k?0x275a7d:violet);
        ball(x,h,.25,.28,.32,.06,k?mint:pink);
        box(x,h-.45,.25,.49,.07,.07,white);
      }
    }
    for(let i=0;i<2;i++)box(0,1+i*1.72,.09,span*2,.17,.69,gold);
  }else if(key==="gallery"){
    for(const j of [-1,1,0]){
      const scale=j?.76:1;
      m.at(7+j*1.65*reveal,z-(j?.54:0),j*.48*reveal+(1-reveal)*Math.PI);
      const lift=y+(j?-.35:.32)*reveal;
      box(0,lift,0,1.68*scale,2.45*scale,.13,gold);
      box(0,lift,.09,1.47*scale,2.26*scale,.07,j?ink:violet);
      ball(0,lift+.15,.17,.55*scale,.55*scale,.08,j===1?pink:j?mint:gold);
      box(0,lift-.76*scale,.17,1.02*scale,.1,.08,white);
    }
  }else if(key==="expand"){
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const v=ramp(t,.16+(i+j)*.07,.46+(i+j)*.07);
      box((i-1.5)*(.57+.52*v),.44+1.15*v+.32*Math.sin(v*Math.PI),(j-1.5)*(.56+.55*v),.52+.49*v,.18,.52+.49*v,i+j<3?violet:mint);
    }
  }else if(key==="finish"){
    m.spin(0,.32,0,[[.92,0],[.78,.2],[.14,.36],[.14,2]],gold,1,16);
    m.spin(0,2.12,0,[[1.23,0],[.7,1.05],[0,1.05]],reveal>.4?gold:violet,1,16);
    ball(0,2,0,.42,.43,.42,reveal>.4?white:ink);
    for(let i=0;i<12;i++)box(1.42*Math.cos(i*tau/12),1.84,1.42*Math.sin(i*tau/12),.1,.1+.6*burst,.1,gold);
  }else{
    m.at(7,z,t*tau);
    m.spin(0,y-.72,0,[[1,0],[.95,.46],[0,.46]],gold,1,16);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      m.spin(.81*Math.cos(a),y-.35,.81*Math.sin(a),[[.42,0],[0,.36+1.04*reveal]],gold,1,6);
      ball(.81*Math.cos(a),y+.01+1.04*reveal,.81*Math.sin(a),.15,.15,.15,pink);
    }
  }
  // A short approach and turn, followed by the player's response to the reveal.
  const x=1.12+1.77*arrive,step=Math.sin(arrive*tau);
  const jump=key==="rank"||key==="expand"?Math.sin(settle*Math.PI):0;
  m.at(x,z);ball(0,.045,0,.89,.04,.63,ink);
  m.zoom=1.78;
  const reading=key==="nook",cards=key==="gallery"||key==="upgrade";
  const pose=t<.31?"":reading?"Read":cards?"Card":t<.68?"Reach":
    key==="intro"||key==="link"?"Wave":"Cheer";
  if(reading&&pose){m.at(x,z);box(0,.32,-.1,.84,.61,.8,0x7547cc);}
  actor(m,look,addons,x,z,1.24-.52*arrive-.59*settle,step,pose,
    pose==="Reach"?burst:cards?reveal:0,240+frame*92,reading?reveal:1,.38*jump);
  m.zoom=1;m.at(7,z);m.id=-1;
  for(let i=0;i<16;i++){
    const a=tau*i/16+t*.7,r=.45+reveal*(1.4+i%3*.65);
    const h=y+r*Math.sin(a)-settle*.55;
    if(h>.35&&reveal>0){
      const size=.1+.21*burst;
      box(r*Math.cos(a),h,1,.075,size,.07,i%3?accent:gold);
      box(r*Math.cos(a),h,1,size,.075,.07,i%3?accent:gold);
    }
  }
  m.outline();
}

export function Cinematic({story,look,addons,reduced,done}:{story:Story;look:Look;addons:Addons;reduced:boolean;done:()=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const latest=useRef({look,addons,done});
  latest.current={look,addons,done};
  useEffect(()=>{
    const ctx=typeof ImageData==="undefined"?null:canvas.current?.getContext("2d");
    const stage=ctx?new Scene():null;
    const draw=(f:number)=>{
      if(!stage||!ctx)return;
      shot(stage,story,f,latest.current.look,latest.current.addons);
      ctx.putImageData(stage.image,0,-12);
    };
    let timer=0;
    const hold=(ms:number)=>{timer=window.setTimeout(()=>latest.current.done(),ms);};
    if(!stage||reduced){draw(frames-1);hold(3200);return ()=>clearTimeout(timer);}
    const stop=sequence(2400,draw,()=>hold(800));
    return ()=>{stop();clearTimeout(timer);};
  },[story,reduced]);
  return <canvas ref={canvas} width={width} height={520} aria-hidden="true"/>;
}
