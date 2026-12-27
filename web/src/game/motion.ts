import {useEffect,useRef,useState} from "react";
import {preference,rememberSetting} from "./camera";
import type {Piece} from "./world";

export const clips={
  Reach:490, Switch:480, Type:740, Arcade:680, Inspect:620, Door:640, Wardrobe:720,
  Sit:550, Read:670, Rest:720, Plant:640, Card:580
};
export type Action=keyof typeof clips;
export type Motion={action:Action;item?:Piece;progress:number};
export const smooth=(t:number)=>t*t*(3-2*t);
export const turnToward=(from:number,to:number,t:number)=>
  from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*smooth(t);

export const frames=24;
// Draw every exposure once. Slow devices can take longer without skipping contact.
export function sequence(duration:number,draw:(frame:number)=>void,finish:()=>void){
  const start=performance.now();
  let alive=true,index=0,handle=0;
  function tick(now:number){
    if(!alive)return;
    if(now-start>=duration*index/(frames-1))draw(index++);
    if(!alive)return;
    if(index===frames){alive=false;finish();}
    else handle=requestAnimationFrame(tick);
  }
  handle=requestAnimationFrame(tick);
  return ()=>{alive=false;cancelAnimationFrame(handle);};
}

export function timeline(action:Action,reverse:boolean,draw:(p:number)=>void,finish:()=>void){
  return sequence(clips[action],i=>draw(smooth(reverse?1-i/(frames-1):i/(frames-1))),finish);
}

// Twelve samples per footfall. Input speed stays independent of display refresh.
export function stride(t:number,side:number){
  const phase=Math.round(t*frames/2)*2*Math.PI/frames;
  return side*Math.sin(phase)*(.93+.07*Math.cos(phase));
}

// Short filtered noise bursts for contact sounds. No external files or music.
type Cue="step"|"wood"|"switch"|"keys"|"paper"|"slide"|"door"|"win";
const sound:Record<Cue,[number,number,number]>={
  step:[250,.07,.13],wood:[480,.08,.12],switch:[3800,.04,.055],keys:[1850,.045,.05],
  paper:[5400,.12,.036],slide:[930,.21,.055],door:[330,.26,.11],win:[2400,.32,.065]
};
export function useRoomEffects(){
  const [quiet,setQuiet]=useState(()=>preference("lessMotion","no")==="yes");
  const [volume,setVolume]=useState(()=>Math.max(0,Math.min(100,Number(preference("effects","0"))||0)));
  const [system,setSystem]=useState(()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>{
    const media=window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const change=()=>setSystem(!!media?.matches);
    media?.addEventListener?.("change",change);
    return ()=>media?.removeEventListener?.("change",change);
  },[]);
  function unlock(){
    try{
      if(!window.AudioContext)return;
      const ctx=audio.current??=new AudioContext();
      if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
    }catch{/* The room remains playable with audio disabled. */}
  }
  useEffect(()=>{
    if(!volume)return;
    window.addEventListener("pointerdown",unlock);
    window.addEventListener("keydown",unlock);
    return ()=>{window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);};
  },[volume]);
  useEffect(()=>()=>{void audio.current?.close().catch(()=>{});audio.current=null;},[]);
  function cue(name:Cue,delay=0,loudness=volume){
    const ctx=audio.current;
    if(!loudness||!ctx||ctx.state==="closed"||document.hidden)return;
    const [frequency,duration,level]=sound[name],at=ctx.currentTime+delay;
    const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
    const buffer=ctx.createBuffer(1,Math.ceil(duration*ctx.sampleRate),ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    source.buffer=buffer;filter.type="bandpass";filter.frequency.value=frequency;
    gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level*loudness/100,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    source.connect(filter).connect(gain).connect(ctx.destination);source.start(at);
  }
  return {reduced:system||quiet,system,volume,cue,
    motion:(v:boolean)=>{rememberSetting("lessMotion",v?"yes":"no");setQuiet(v);},
    volumeTo:(v:number)=>{rememberSetting("effects",String(v));setVolume(v);if(v){unlock();cue("paper",0,v);}}
  };
}
export type Effects=ReturnType<typeof useRoomEffects>;
