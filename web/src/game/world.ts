export const choices={
  skin:["peach","honey","chestnut","umber","rose"],hair:["crop","bob","buns","spikes"],
  dye:["ink","copper","snow","orchid","sea"],hat:["none","cap","ears","crown"],
  top:["hoodie","varsity","sailor","tee"],color:["violet","melon","mint","sky","night","laser","forest","sunrise","slate"],
  legs:["jeans","shorts","skirt","cargo"],shoes:["cream","berry","black","aqua","laser","lemon","forest"],eyes:["indigo","jade","amber"]
};
export type Look=Record<keyof typeof choices,string>;
export type Piece={products?:string[];display?:string[];caption?:string;uid?:string;tint?:string;compact?:boolean;model?:string;kind:string;x:number;z:number;turn:number};
export type Addons=Record<string,{category:string;tint:string;model:string}>;
export function pocketAfter(design:Design,layout:Piece[]){
  const counts={...design.pocket};
  for(const {kind} of design.layout)counts[kind]=(counts[kind]??0)+1;
  for(const {kind} of layout)counts[kind]=Math.max(0,(counts[kind]??0)-1);
  return Object.entries(counts).filter(([,n])=>n>0);
}
export type Design={pocket?:Record<string,number>;look:Look;layout:Piece[]};
export const items=["aquarium","jukebox","gumball","pedestal","chair","desk","plant","lamp","books","stool","case","bed","speaker","longbed","sofa","wardrobe","table","drawer","vase","bonsai","clock","console","computer","laptop","cardshelf","cardstand","boxcase","deckrack"];
export function starter():Design{
  const layout:Piece[]=[];
  function add(kind:string,x:number,z:number){layout.push({kind,x,z,turn:0});}
  add("plant",0,0);add("books",1,0);add("books",2,0);add("desk",4,1);add("desk",6,1);
  add("lamp",7,0);add("plant",10,0);add("case",9,1);add("chair",1,4);add("stool",2,5);
  add("speaker",9,5);add("plant",10,6);
  return {layout,look:Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v[0]])) as Look};
}
export type Point={x:number;z:number};
const sizes:Record<string,number[]>={cardshelf:[2,1],boxcase:[2,1],bed:[1,2],longbed:[1,3],desk:[2,1],sofa:[3,1],wardrobe:[2,1],table:[3,2]};
export function size(p:Piece){return p.compact?[1,1]:sizes[p.model??p.kind]??[1,1];}
export function offset(p:Piece,i:number,j:number){
  const [c,s]=[[1,0],[0,1],[-1,0],[0,-1]][p.turn];
  return {x:p.x+i*c+j*s,z:p.z+j*c-i*s};
}
export function cells(p:Piece){
  const [w,h]=size(p);
  return Array.from({length:w*h},(_,i)=>offset(p,i%w,Math.floor(i/w)));
}
export function approaches(p:Piece){
  const [w,h]=size(p),k=p.model??p.kind;
  if(k==="bed"||k==="longbed")return Array.from({length:h},(_,i)=>[offset(p,-1,i),offset(p,1,i)]).flat();
  const front=Array.from({length:w},(_,i)=>offset(p,i,h));
  if(["computer","laptop","console","chair","desk","sofa","wardrobe","drawer","books","case","cardshelf","cardstand","boxcase","deckrack"].includes(k))return front;
  return [...front,...front.map((_,i)=>offset(p,i,-1)),...Array.from({length:h},(_,i)=>[offset(p,-1,i),offset(p,w,i)]).flat()];
}
export function fits(layout:Piece[],bounds:number[]){
  const seen=new Set([5+5*bounds[0]]);
  for(const item of layout)for(const {x,z} of cells(item)){
    const id=x+z*bounds[0];
    if(x<0||z<0||x>=bounds[0]||z>=bounds[1]||seen.has(id))return false;
    seen.add(id);
  }
  return true;
}
export function bedroom():Piece[]{
  return [["longbed",1,2],["lamp",0,2],["books",3,0],["desk",4,1],["wardrobe",8,1],["plant",10,2],
    ["sofa",7,4],["case",0,0],["chair",4,3],["bed",3,5],["speaker",10,6],["drawer",2,1]].map(([kind,x,z])=>({kind:String(kind),x:+x,z:+z,turn:0}));
}
export function free(layout:Piece[],x:number,z:number,bounds=[11,8]){
  return x>=0&&x<bounds[0]&&z>=0&&z<bounds[1]&&!layout.some(p=>cells(p).some(t=>t.x===x&&t.z===z));
}
// One search for every usable side. An empty path means already there.
export function nearestRoute(layout:Piece[],from:Point,targets:Point[],[w,h]:number[]):Point[]|undefined{
  const inside=({x,z}:Point)=>x>=0&&x<w&&z>=0&&z<h;
  const key=({x,z}:Point)=>x+z*w;
  const goals=new Set(targets.filter(inside).map(key));
  if(!inside(from)||!goals.size)return;
  const parent=new Int32Array(w*h).fill(-1);
  for(const tile of layout.flatMap(cells))parent[key(tile)]=-2;
  const start=key(from),queue=[start];
  parent[start]=start;
  for(const id of queue){
    if(goals.has(id)){
      const path:Point[]=[];
      for(let i=id;i!==start;i=parent[i])path.push({x:i%w,z:Math.floor(i/w)});
      return path.reverse();
    }
    const x=id%w;
    for(const next of [id+w,id-w,x<w-1?id+1:-1,x?id-1:-1]){
      if(parent[next]!==-1)continue;
      parent[next]=id;queue.push(next);
    }
  }
}
export function route(layout:Piece[],from:Point,to:Point,bounds=[11,8]){
  return nearestRoute(layout,from,[to],bounds)??[];
}
