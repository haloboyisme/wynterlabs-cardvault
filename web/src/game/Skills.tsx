import type {Solo} from "./solo";

const skills=[
  ["games","Games","Win a Cosmic Pairs XP round · +50. First clear per lounge game each day · +25"],
  ["cards","Cards","Beat your best number of cards on display · +25 per spot. First daily clear at each card table · +25"],
  ["design","Design","Save a new named room preset · +25"],
  ["building","Building","Connect rooms · +50. Expand a floor · +25"],
  ["gardening","Gardening","Grow each flower for the first time · +25"],
  ["projects","Projects","Finish a new project in either room · +100"]
] as const;

export const threshold=(level:number)=>25*level*(level-1)/2;
export const level=(xp:number)=>Math.min(99,Math.floor((1+Math.sqrt(1+8*xp/25))/2));
export const total=(s:Solo)=>Object.values(s.xp??{}).reduce((sum,xp)=>sum+xp,0);
export const needed=(s:Solo)=>(s.here==="garden"?[1,6,8,10,12,14,16]:[1,3,5,9,11,13,15])[s.room.size];

// Guest only. The API derives signed-in progress under the Studio row lock.
export function guestSkills(s:Solo,slots:(string|null)[],layout:{display?:string[]}[]=[]){
  const shown=new Set([...slots,...layout.flatMap(p=>p.display??[]),...(s.other?.layout??[]).flatMap(p=>p.display??[])].filter(Boolean));
  const rooms=s.other?[s.room,s.other.room]:[s.room];
  s.blooms=[...new Set([...(s.blooms??[]),...rooms.map(r=>r.seed).filter(Boolean)])];
  const old=s.xp??{};
  s.xp={
    games:Math.min(threshold(99),50*((s.arcade?.festivals??0)+(s.arcade?.training??0)+(s.arcade?.stars??0))+(s.wins??0)*50+(s.arcade?.clears??0)*25),
    cards:25*Math.max(shown.size,slots.length-2),
    design:25*(s.presets?.length??0),
    building:(s.other?50:0)+25*rooms.reduce((n,r)=>n+r.size-1,0),
    gardening:25*s.blooms.length,
    projects:50*(Object.values(s.arcade?.bonds??{}).join("").length+(s.arcade?.regulars??0)+(s.arcade?.guests??0)+rooms.reduce((n,r)=>n+Math.max(0,r.rank-3),0))+100*rooms.reduce((n,r)=>n+r.done.length,0)
  };
  const bonuses:Record<string,number>={};
  for(const k of Object.keys(s.xp)){
    const previous=s.arcade?.bonuses?.[k]??0;
    bonuses[k]=50*(s.arcade?.deliveries?.[k]??0)+(k==="cards"?25*(s.arcade?.card_clears??0):0);
    s.xp[k]=Math.min(threshold(99),Math.max((old[k]??0)-previous,s.xp[k])+bonuses[k]);
  }
  if(s.arcade)s.arcade.bonuses=bonuses;
}
function Meter({name,xp,hint}:{name:string;xp:number;hint?:string}){
  const lv=level(xp),next=threshold(lv+1);
  return <section>
    <strong>{name}<b>Lv {lv}</b></strong>
    <progress aria-label={name+" level progress"} value={lv===99?1:xp-threshold(lv)} max={lv===99?1:next-threshold(lv)}/>
    <small>{xp.toLocaleString()} XP · {lv===99?"Mastered":(next-xp).toLocaleString()+" to next level"}</small>
    {hint&&<p>{hint}</p>}
  </section>;
}
export function Skills({solo}:{solo:Solo}){
  return <div className="skill-book">
    <Meter name="Player" xp={total(solo)} hint="All skills count toward level 99. Progress follows you between rooms."/>
    {skills.map(([key,name,hint])=><Meter key={key} name={name} xp={solo.xp?.[key]??0} hint={hint}/>)}
    {!!solo.skill_history?.length&&<details><summary>Recent XP</summary>
      {solo.skill_history.map((row,i)=><p key={i}>{new Date(row.at).toLocaleDateString()} · {row.action} · {Object.entries(row.xp).map(([k,n])=>k+" +"+n).join(" / ")}</p>)}
    </details>}
    <small>Coming with multiplayer · Trading and Friendship</small>
  </div>;
}
