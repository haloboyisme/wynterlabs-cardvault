import {expect,it,vi} from "vitest";
import {doorAccess} from "./Planner";
import {faces,wallId,wallSource} from "./WallMove";
import {aisle,browseAt,customer} from "./visitors";
import {free,starter} from "./world";
import {initial,sizes} from "./solo";
import {Scene,orbit} from "./mesh";

it("distinguishes all 2,000 wall positions including legacy ids",()=>{
  const ids=new Set<number>();
  faces.forEach((face,index)=>{
    for(let i=0;i<500;i++){
      const id=wallId(index,i);
      ids.add(id);
      const port=wallSource(id)!;
      if(port[0]!==face||port[1]!==i)throw new Error("Incorrect wall position "+id);
    }
  });
  expect(ids.size).toBe(2000);
  expect(wallId(3,5)).toBe(-405);
});
it("checks the farthest exit and its neighboring blockage",()=>{
  const test=doorAccess([{kind:"plant",x:499,z:499,turn:0}],[500,500]);
  expect(test(["bottom",499])).toBe(false);
  expect(test(["right",498])).toBe(true);
});
it("keeps each zoomed view bounded and covers the focused tile",()=>{
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  try{
    const scene=new Scene();
    for(let lock=0;lock<5;lock++){
      scene.orbit=orbit(lock,[500,500]);
      const focus=scene.orbit.map(20,20);
      scene.center=focus.x;scene.front=focus.z;
      let count=0,painted=false;
      scene.floorGrid(500,500,false,(x,z)=>{count++;if(x===20&&z===20)painted=true;return 0x123456;});
      expect(count).toBeLessThan(900);
      expect(painted).toBe(true);
      expect(scene.depth[277*960+480]).toBeGreaterThan(-Infinity);
    }
  }finally{vi.unstubAllGlobals();}
});
it("sends one returning visitor along a clear aisle and dismisses them after payment",()=>{
  const s=initial(),now=Date.UTC(2026,11,27),layout=starter().layout;
  expect(customer(s,now)?.name).toBe("Pax");
  const path=aisle(layout,{x:8,z:0});
  expect(path).toHaveLength(3);
  for(let t=0;t<8000;t+=250){
    const p=browseAt(path,t);
    expect(free(layout,Math.round(p.x),p.z)).toBe(true);
  }
  s.arcade={guests:3,regularDay:"2026-12-27"};
  expect(customer(s,now)).toBeUndefined();
  expect(customer(s,now+86400000)).toBeDefined();
  s.here="garden";
  expect(customer(s,now+86400000)).toBeUndefined();
});

it("keeps tile colors and grout after outlining every whole-floor view",()=>{
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  try{
    for(const [w,h] of sizes)for(let lock=0;lock<5;lock++){
      const scene=new Scene();
      scene.orbit=orbit(lock,[w,h]);
      scene.factor=11/scene.orbit.span;
      scene.center=lock?5:(w-1)/2;
      scene.front=lock?-(320/scene.factor-277)/42.394:0;
      scene.floorGrid(w,h,!!(lock%2),()=>0x58c391);
      const before=scene.rgb.slice();
      scene.outline();
      let painted=0,kept=0;
      for(let i=0;i<before.length;i+=13){
        if(!before[i])continue;
        painted++;
        if(before[i]===scene.rgb[i])kept++;
      }
      expect(painted).toBeGreaterThan(3000);
      expect(kept/painted,w+" tiles, lock "+lock).toBeGreaterThan(.94);
    }
  }finally{vi.unstubAllGlobals();}
},15000);

import {movePane,wallContent} from "./WallMove";
it("keeps single, double and grand frames through repeated wall changes",()=>{
  for(const [index,expected] of [[1,"double-dusk"],[9,"lake"],[12,"grand-dusk"]] as const){
    const start={windows:"dusk","pane:9":"lake"};
    const first=movePane(start,["front",index],["left",4]);
    const saved=JSON.parse(JSON.stringify(first));
    const second=movePane(saved,["left",4],["bottom",3]);
    expect(wallContent(second,["bottom",3])).toBe(expected);
    expect(wallContent(second,["front",index])).toBe("");
    expect(wallContent(second,["left",4])).toBeFalsy();
  }
});
