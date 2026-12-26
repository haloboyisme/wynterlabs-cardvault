import {memo,useEffect,useRef} from "react";
import {Scene} from "./mesh";
import {furniture} from "./models";
import {cells,type Piece,type Point,type Addons} from "./world";

export const categories:Record<string,string[]>={
  Seating:["chair","sofa","stool","bed","longbed"],
  "Card store":["cardshelf","cardstand","boxcase","deckrack","case"],
  Storage:["case","drawer","books","wardrobe"],
  Electronics:["computer","laptop","console","speaker"],
  Tables:["desk","table"],
  Decor:["clock","bonsai","plant","speaker","lamp","console","vase"]
};
export function anchored(item:Piece,target:Point,turn:number,index:number){
  const raw={...item,turn,compact:false};
  const grab=cells(raw)[index]??item;
  return {...raw,x:item.x+target.x-grab.x,z:item.z+target.z-grab.z};
}

export const pickupSeconds=3;
export function usePickup(start:(id:number,index:number)=>void){
  const timer=useRef(0);
  const active=useRef(-1);
  const current=useRef(start);current.current=start;
  function stop(){clearTimeout(timer.current);active.current=-1;}
  useEffect(()=>()=>stop(),[]);
  function begin(id:number,index:number){
    stop();active.current=id;
    timer.current=window.setTimeout(()=>{
      if(active.current===id){stop();current.current(id,index);}
    },pickupSeconds*1000);
  }
  return {active,begin,stop};
}

export const Thumbnail=memo(function Thumbnail({kind,addons}:{kind:string;addons:Addons}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    if(typeof ImageData==="undefined"||!ref.current)return;
    const m=new Scene();
    m.factor=.8;
    furniture(m,{kind,x:5,z:0,turn:0},addons,true,"","");
    m.outline();
    const tmp=document.createElement("canvas");tmp.width=960;tmp.height=640;
    tmp.getContext("2d")?.putImageData(m.image,0,0);
    const wide=["sofa","table","desk","wardrobe","cardshelf","boxcase"].includes(addons[kind]?.model??kind);
    ref.current.getContext("2d")?.drawImage(tmp,wide?420:370,68,220,255,0,0,88,102);
  },[kind,addons]);
  return <canvas aria-hidden="true" width={88} height={102} ref={ref}/>;
});
