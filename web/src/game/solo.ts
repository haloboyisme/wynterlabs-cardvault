import type {Design,Look,Piece} from "./world";
export type Task="project"|"sample"|"light"|"seat"|"exhibit"|"complete"|"finish"|"expand"|"link"|"travel"|"seed"|"favorite"|"outfit"|"snapshot";
export type TaskFn=(action:Task,value?:string)=>Promise<boolean>;
export const sizes=[[11,8],[20,20],[40,40]];
export type Local={done:string[];rank:number;size:number;light:boolean;project:string;finish:string;seed:string;snapshot:Piece[]|null;cards:string[];center?:string;seated:boolean;sample:string};
type Wing={room:Local;layout:Piece[];pocket:Record<string,number>;theme:number};
export type Solo={here:string;other:Wing|null;link:string;favorites:string[];outfits:Look[];journal:string[];room:Local};
export function initial():Solo{
  return {here:"shop",other:null,link:"",favorites:[],outfits:[],journal:[],room:{done:[],rank:1,size:1,light:false,project:"",finish:"",seed:"",snapshot:null,cards:[],seated:false,sample:""}};
}
// Guest progress never touches an account. Signed-in commands are resolved on the server.
export function preview(next:Design & {solo:Solo;theme:number},action:string,value=""){
  const s=next.solo=structuredClone(next.solo),r=s.room;
  switch(action){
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
    case "expand":r.size=r.rank;break;
    case "seed":r.seed=value;break;
    case "link":
      s.link=value;
      s.other={room:initial().room,pocket:{},theme:1,layout:["plant","books","lamp","case","stool","desk","plant"].map((kind,x)=>({kind,x:x+2,z:1,turn:0}))};
      break;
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
    case "build":
      if(!next.layout.some(p=>p.kind==="lamp"))r.light=false;
      if(!next.layout.some(p=>["chair","stool"].includes(p.kind)))r.seated=false;
  }
  if(s.other&&r.done.length===2)r.rank=3;
}
