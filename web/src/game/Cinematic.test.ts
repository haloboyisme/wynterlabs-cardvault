import {expect,it,vi} from "vitest";
import {shot,type Story} from "./Cinematic";
import {Scene} from "./mesh";
import {starter} from "./world";
import {sequence} from "./motion";

it("draws all 24 frames in order and completes once, even on slow displays",()=>{
  vi.useFakeTimers();
  try{
    const numbers:number[]=[],finish=vi.fn();
    sequence(100,i=>numbers.push(i),finish);
    vi.advanceTimersByTime(900);
    expect(numbers).toEqual(Array.from({length:24},(_,i)=>i));
    expect(finish).toHaveBeenCalledTimes(1);
  }finally{vi.useRealTimers();}
});

it("renders the player's chosen wardrobe and distinct reveal frames for each story",()=>{
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  try{
    const stage=new Scene(),look=starter().look;
    const keys:Story[]=["intro","gallery","nook","link","rank","expand","finish","seed","upgrade"];
    for(const key of keys){
      shot(stage,key,23,look,{});
      const original=stage.rgb.slice();
      shot(stage,key,23,{...look,skin:"umber",hat:"crown",color:"mint",hair:"buns"},{});
      expect(stage.ids.some((id,i)=>id===-2&&stage.rgb[i]!==original[i])).toBe(true);
      shot(stage,key,0,look,{});
      expect(stage.rgb.some((c,i)=>i%960>540&&c!==original[i])).toBe(true);
    }
  }finally{vi.unstubAllGlobals();}
});
