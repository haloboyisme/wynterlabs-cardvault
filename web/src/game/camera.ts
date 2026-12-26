import {useEffect,useRef,useState} from "react";
import type {Point} from "./world";

export function preference(key:string,fallback:string){
  try{return localStorage.getItem("starlight."+key)??fallback;}catch{return fallback;}
}
export function rememberSetting(key:string,value:string){
  try{localStorage.setItem("starlight."+key,value);}catch{/* Private browsing */}
}
export function useCamera(focus:Point,width:number,portrait:boolean,corner=false,reduced=false){
  const [level,set]=useState(()=>Number(preference("zoom","0"))||0);
  const [quality,graphics]=useState(()=>preference("detail","Medium"));
  const [weather,sky]=useState(()=>preference("weather","Seasonal"));
  const [time,clock]=useState(()=>new Date());
  useEffect(()=>{
    const timer=setInterval(()=>clock(new Date()),60000);
    return ()=>clearInterval(timer);
  },[]);
  const season=["Winter","Spring","Summer","Autumn"][Math.floor(((time.getMonth()+1)%12)/3)];
  const night=time.getHours()<7||time.getHours()>=19;
  const effect=weather==="Seasonal"?({Winter:"Snow",Spring:"Rain",Summer:"Sparks",Autumn:"Leaves"}[season]):weather;
  const follow=level>0&&!portrait;
  const minimum=corner?Math.min(11/width,590/(width*42.4+260)):11/width;
  const scale=follow?Math.min(2,Math.max(minimum,level)):minimum;
  const x=follow?focus.x-5:corner?0:(width-11)/2;
  const z=follow?focus.z-(400/scale-277)/(80*Math.sin(32*Math.PI/180)):corner?-(320/scale+120-277)/42.394:0;
  const [view,show]=useState({x,z,scale});
  const current=useRef(view);
  useEffect(()=>{
    const from=current.current,start=performance.now();
    let frame=0;
    function tick(now:number){
      const f=1-Math.pow(1-Math.min(1,(now-start)/155),3);
      const mix=(a:number,b:number)=>a+(b-a)*f;
      show(current.current={x:mix(from.x,x),z:mix(from.z,z),scale:mix(from.scale,scale)});
      if(f<1)frame=requestAnimationFrame(tick);
    }
    if(reduced||quality==="Low"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||typeof ImageData==="undefined")show(current.current={x,z,scale});
    else frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[x,z,scale,quality,reduced]);
  useEffect(()=>{
    rememberSetting("zoom",String(level));rememberSetting("detail",quality);rememberSetting("weather",weather);
  },[level,quality,weather]);
  function adjust(delta:number){
    set(previous=>{
      const next=Math.max(previous,minimum)+delta;
      return next<=minimum+.001?0:Math.min(2,next);
    });
  }
  return {view,follow,set,adjust,daylight:Math.max(0,Math.min(1,7-Math.abs(time.getHours()+time.getMinutes()/60-13))),quality,graphics,weather,sky,effect,season,night};
}
