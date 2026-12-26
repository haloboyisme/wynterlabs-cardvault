export const choices={
  skin:["peach","honey","chestnut","umber","rose"],hair:["crop","bob","buns","spikes"],
  dye:["ink","copper","snow","orchid","sea"],hat:["none","cap","ears","crown"],
  top:["hoodie","varsity","sailor","tee"],color:["violet","melon","mint","sky","night"],
  legs:["jeans","shorts","skirt","cargo"],shoes:["cream","berry","black","aqua"],eyes:["indigo","jade","amber"]
};
export type Look=Record<keyof typeof choices,string>;
export type Piece={uid?:string;kind:string;x:number;z:number;turn:number};
export type Addons=Record<string,{category:string;tint:string;model:string}>;
export function pocketAfter(design:Design,layout:Piece[]){
  const counts={...design.pocket};
  for(const {kind} of design.layout)counts[kind]=(counts[kind]??0)+1;
  for(const {kind} of layout)counts[kind]=Math.max(0,(counts[kind]??0)-1);
  return Object.entries(counts).filter(([,n])=>n>0);
}
export type Design={pocket?:Record<string,number>;look:Look;layout:Piece[]};
export const items=["chair","desk","plant","lamp","books","stool","case","bed","speaker"];
export function starter():Design{
  const layout:Piece[]=[];
  function add(kind:string,x:number,z:number){layout.push({kind,x,z,turn:0});}
  add("plant",0,0);add("books",1,0);add("books",2,0);add("desk",4,1);add("desk",5,1);
  add("lamp",7,0);add("plant",10,0);add("case",9,1);add("chair",1,4);add("stool",2,5);
  add("speaker",9,5);add("plant",10,6);
  return {layout,look:Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v[0]])) as Look};
}
export type Point={x:number;z:number};
export function free(layout:Piece[],x:number,z:number,bounds=[11,8]){
  return x>=0&&x<bounds[0]&&z>=0&&z<bounds[1]&&!layout.some(p=>p.x===x&&p.z===z);
}
export function route(layout:Piece[],from:Point,to:Point,bounds=[11,8]){
  const queue=[{...from,path:[] as Point[]}],seen=new Set([from.z*bounds[0]+from.x]);
  for(const step of queue){
    if(step.x===to.x&&step.z===to.z)return step.path;
    for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const x=step.x+dx,z=step.z+dz,id=z*bounds[0]+x;
      if(free(layout,x,z,bounds)&&!seen.has(id)){
        seen.add(id);queue.push({x,z,path:[...step.path,{x,z}]});
      }
    }
  }
  return [];
}
