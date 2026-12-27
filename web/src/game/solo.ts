import {log,practice,type Arcade} from "./arcade";
import type {FinishSet} from "./Finishes";
import type {Design,Look,Piece} from "./world";
export type Task="friend"|"festival"|"chart"|"regular"|"host"|"train"|"promote"|"commission"|"companion"|"visit"|"challenge"|"solve"|"prize"|"deal"|"pairs"|"entry"|"showcase"|"deposit"|"retrieve"|"project"|"sample"|"light"|"seat"|"exhibit"|"complete"|"finish"|"expand"|"relocate"|"link"|"travel"|"seed"|"favorite"|"outfit"|"snapshot";
export type TaskFn=(action:Task,value?:string)=>Promise<boolean>;
export const sizes=[[11,8],[20,20],[40,40],[80,80],[150,150],[300,300],[500,500]];
export type Local={entry?:Port;showcase?:Port;packedSurfaces?:FinishSet;surfaces?:FinishSet;done:string[];rank:number;size:number;light:boolean;project:string;finish:string;seed:string;snapshot:Piece[]|null;cards:string[];center?:string;seated:boolean;sample:string};
type Wing={room:Local;layout:Piece[];pocket:Record<string,number>;theme:number};
export type Port=[string,number];
export const garden:Piece[]=["plant","plant","lamp","stool","books","case","desk"].map((kind,i)=>({kind,x:[1,8,3,6,2,9,6][i],z:[1,2,1,3,1,1,1][i],turn:0}));
export function landing([wall,n]:Port,w:number,h=w===11?8:w){
  return wall==="front"?{x:n,z:0}:wall==="bottom"?{x:n,z:h-1}:{x:wall==="left"?0:w-1,z:n};
}
export function legacy(layout:Piece[]):Port{
  return ["front",[8,9,3,6,10,1,0].find(x=>!layout.some(p=>p.x===x&&p.z===0))??8];
}
export type Solo={skill_history?:{action:string;at:string;xp:Record<string,number>}[];arcade?:Arcade;xp?:Record<string,number>;blooms?:string[];wins?:number;round?:{id:string;deck:string};presets?:{name:string;surfaces:FinishSet}[];drawers?:Record<string,Record<string,string[]>>;ports?:Record<string,Port>;here:string;other:Wing|null;link:string;favorites:string[];outfits:Look[];journal:string[];room:Local};
export function initial():Solo{
  return {here:"shop",other:null,link:"",favorites:[],outfits:[],journal:[],room:{done:[],rank:1,size:1,light:false,project:"",finish:"",seed:"",snapshot:null,cards:[],seated:false,sample:""}};
}
// Guest progress never touches an account. Signed-in commands are resolved on the server.
export function preview(next:Design & {solo:Solo;theme:number},action:string,value=""){
  const s=next.solo=structuredClone(next.solo),r=s.room;
  switch(action){
    case "friend":case "festival":case "chart":case "regular":case "host":case "train":case "promote":{
      const a=s.arcade??={};
      if(action==="friend"){
        const [who,reply]=value.split(":");
        const bonds=a.bonds??={};
        bonds[who]=(bonds[who]??"")+reply[1];
      }else if(action==="festival"){a.festivalDay=value.slice(0,10);a.festivals=(a.festivals??0)+1;}
      else if(action==="chart")a.stars=(a.stars??0)+1;
      else if(action==="regular"){a.regularDay=value.slice(0,10);a.regulars=(a.regulars??0)+1;}
      else if(action==="host")a.guests=(a.guests??0)+1;
      else if(action==="train")a.training=(a.training??0)+1;
      else r.rank++;
      a.tickets=(a.tickets??0)+1;
      log(a,action,1);
      break;
    }
    case "commission":case "companion":case "challenge":case "solve":case "prize":practice(s.arcade??={},action,value);break;
    case "entry":
    case "showcase":{
      const [side,n]=value.split(":");
      r[action]=[side,+n];
      break;
    }
    case "project":r.project=value;break;
    case "light":r.light=!r.light;break;
    case "seat":r.seated=true;break;
    case "sample":r.sample=value;break;
    case "exhibit":r.cards=r.cards.includes(value)?r.cards.filter(k=>k!==value):[...r.cards,value];break;
    case "complete":
      if(!r.done.includes(r.project)){
        r.done.push(r.project);r.rank=2;s.journal.push(s.here+"/"+r.project);
        if(r.project==="gallery")r.center=value;
      }
      break;
    case "finish":r.finish=value;break;
    case "deal":{
      const deck=Array.from("01230123");
      for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
      s.round={id:crypto.randomUUID().slice(0,8),deck:deck.join("")};break;
    }
    case "pairs":if(s.round&&value.startsWith(s.round.id+":")){s.wins=(s.wins??0)+1;delete s.round;}break;
    case "expand":if(r.size<sizes.length&&r.size<r.rank)r.size++;break;
    case "seed":r.seed=value;break;
    case "relocate":
    case "link":{
      const [kind,a,b,c,d]=value.split(":");
      s.link=kind;
      if(d)s.ports={shop:[a,+b],garden:[c,+d]};
      s.other??={room:initial().room,pocket:{},theme:4,layout:garden};
      break;
    }
    case "travel":{
      const other=s.other!;
      s.other={room:r,pocket:next.pocket??{},layout:next.layout,theme:next.theme};
      s.here=s.here==="shop"?"garden":"shop";
      s.room=other.room;next.layout=other.layout;next.pocket=other.pocket;next.theme=other.theme;
      break;
    }
    case "favorite":s.favorites=s.favorites.includes(value)?s.favorites.filter(k=>k!==value):[...s.favorites,value];break;
    case "snapshot":r.snapshot=next.layout;break;
    case "outfit":s.outfits=[next.look,...s.outfits.slice(0,3)];break;
    case "deposit":
    case "retrieve":{
      const split=value.indexOf(":"),k=value.slice(split+1),uid=next.layout[Number(value.slice(0,split))].uid!;
      const storage=(s.drawers??={})[uid]??={};
      const ids=storage[k]??=[];
      const pocket=next.pocket={...next.pocket};
      if(action==="deposit"&&pocket[k]>0){pocket[k]--;ids.push(crypto.randomUUID());}
      if(action==="retrieve"&&ids.length){ids.pop();pocket[k]=(pocket[k]??0)+1;}
      break;
    }
    case "reset":
      if(!r.surfaces||r.surfaces.manual!=="yes"||r.surfaces.rug!=="off"||Object.keys(r.surfaces).length>2)
        r.packedSurfaces=r.surfaces??{};
      r.surfaces={manual:"yes",rug:"off"};
      r.light=r.seated=false;
      break;
    case "build":
      if(!next.layout.some(p=>p.kind==="lamp"))r.light=false;
      if(!next.layout.some(p=>["chair","stool"].includes(p.kind)))r.seated=false;
  }
  if(s.other){if(s.room.done.length===2)s.room.rank=Math.max(3,s.room.rank);if(s.other.room.done.length===2)s.other.room.rank=Math.max(3,s.other.room.rank);}
}
