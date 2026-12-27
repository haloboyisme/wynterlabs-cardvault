export const games={lights:"Neon Grid",rail:"Signal Shuffle",draft:"Star Draft",duel:"Five Stars"};
export type Game=keyof typeof games;
export const prizes={mint:3,sunset:6,nova:10};
export const colors={mint:0x54ffcb,sunset:0xff9264,nova:0xff63ec};
export type Glow=keyof typeof prizes;
export type Arcade={
  bonds?:Record<string,string>;festivals?:number;festivalDay?:string;
  stars?:number;regulars?:number;regularDay?:string;guests?:number;training?:number;
  round?:{id:string;game:Game;seed:number};
  best?:Partial<Record<Game,number>>;last?:{game:Game;score:number;earned:number};
  tickets?:number;owned?:Glow[];glow?:Glow|"off";clears?:number;
  claimed?:Record<string,string>;deliveries?:Record<string,number>;bonuses?:Record<string,number>;
  companion?:"rest"|"aqua"|"berry"|"gold";
  card_clears?:number;cards_bonus?:number;receipts?:{at:string;item:string;delta:number;balance:number}[];
  day?:string;week?:string;today?:Game[];stamps?:number;
};
export function dates(date=new Date()){
  const day=date.toISOString().slice(0,10),thu=new Date(day);
  thu.setUTCDate(thu.getUTCDate()+4-(thu.getUTCDay()||7));
  const year=thu.getUTCFullYear();
  const week=year+"-W"+String(1+Math.floor((+thu-Date.UTC(year,0,1))/604800000)).padStart(2,"0");
  return {day,week};
}
export function board(game:Game,seed:number,moves:string){
  const steps=Array.from(moves,Number);
  if(game==="lights"){
    const grid=steps.reduce((v,i)=>v^[11,23,38,89,186,308,200,464,416][i],seed);
    return {tiles:Array.from({length:9},(_,i)=>(grid>>i)&1),score:grid?0:1100-50*steps.length};
  }
  if(game==="rail"){
    const tiles=[1,2,3,4,5,6];
    for(let n=6;n>1;n--){
      const i=seed%n;seed=Math.floor(seed/n);
      [tiles[i],tiles[n-1]]=[tiles[n-1],tiles[i]];
    }
    for(const i of steps)[tiles[i],tiles[i+1]]=[tiles[i+1],tiles[i]];
    return {tiles,score:tiles.join("")==="123456"?1100-50*steps.length:0};
  }
  if(game==="duel"){
    const tiles=[1,2,3,4,5];
    for(let n=5;n>1;n--){
      const i=seed%n;seed=Math.floor(seed/n);
      [tiles[i],tiles[n-1]]=[tiles[n-1],tiles[i]];
    }
    const wins=steps.filter((n,i)=>n+1>tiles[i]).length;
    return {tiles,wins,score:steps.length===5&&wins>=3?wins*250:0};
  }
  const tiles=Array.from({length:9},(_,i)=>1+(seed+5*i)%9),hand=steps.map(i=>tiles[i]);
  const sum=hand.reduce((a,b)=>a+b,0),target=12+seed%7;
  return {tiles,sum,target,score:hand.length===3&&sum===target?600+40*(Math.max(...hand)-Math.min(...hand)):0};
}

// Preview state is ephemeral. Signed-in results are replayed by the API.
export function practice(a:Arcade,action:string,value:string){
  if(action==="commission"){
    const [day,skill]=value.split(":");
    if(day!==dates().day||a.claimed?.[skill]===day)return;
    a.claimed={...a.claimed,[skill]:day};
    a.deliveries={...a.deliveries,[skill]:(a.deliveries?.[skill]??0)+1};
    a.tickets=(a.tickets??0)+1;log(a,skill,1);
    a.companion??="aqua";
  }
  if(action==="companion")a.companion=value as Arcade["companion"];
  if(action==="challenge")a.round={id:crypto.randomUUID().slice(0,16),game:value as Game,seed:1+Math.floor(Math.random()*511)};
  if(action==="solve"&&a.round){
    const {id,game,seed}=a.round,[key,moves]=value.split(":");
    if(key!==id)return;
    const {score}=board(game,seed,moves);
    if(!score)return;
    const {day,week}=dates();
    if(a.day!==day){a.day=day;a.today=[];}
    if(a.week!==week){a.week=week;a.stamps=0;}
    let earned=0;
    if(!a.today!.includes(game)){
      a.today!.push(game);a.stamps=(a.stamps??0)+1;
      earned=1+(a.today!.length===4?2:0)+(a.stamps===6?5:0);
      if(game==="draft"||game==="duel")a.card_clears=(a.card_clears??0)+1;
      a.tickets=(a.tickets??0)+earned;
      log(a,game,earned);a.clears=(a.clears??0)+1;
    }
    a.best={...a.best,[game]:Math.max(a.best?.[game]??0,score)};
    a.last={game,score,earned};delete a.round;
  }
  if(action==="prize"){
    const glow=value as Glow;
    if(value!=="off"&&!a.owned?.includes(glow)){
      if((a.tickets??0)<prizes[glow])return;
      a.tickets=(a.tickets??0)-prizes[glow];a.owned=[...a.owned??[],glow];log(a,glow,-prizes[glow]);
    }
    a.glow=glow;
  }
}

export function log(a:Arcade,item:string,delta:number){
  a.receipts=[{at:new Date().toISOString(),item,delta,balance:a.tickets??0},...(a.receipts??[]).slice(0,99)];
}
