import {it,expect,vi} from "vitest";
import {render,screen,fireEvent} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {RoomPage} from "./RoomPage";
vi.mock("../app/auth",()=>({useAuth:()=>({user:null})}));
it("lets guests expand a sample shelf without accessing private inventory",()=>{
  const request=vi.spyOn(globalThis,"fetch");
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  fireEvent.click(screen.getByText("Cards"));
  fireEvent.click(screen.getByText("Solar flare"));
  fireEvent.click(screen.getByText("Expand for free"));
  expect(screen.getByText("Spot 4")).toBeVisible();
  expect(screen.getByText("2/4 displayed")).toBeVisible();
  expect(request).not.toHaveBeenCalled();
  request.mockRestore();
});

import {cleanup} from "@testing-library/react";
import {route,starter} from "../game/world";
import {floorPoint} from "../game/mesh";
it("walks around occupied floor tiles with no diagonal camera rotation",()=>{
  expect(floorPoint(480,277)).toEqual({x:5,z:0});
  expect(floorPoint(560,277)).toEqual({x:6,z:0});
  const layout=starter().layout;
  expect(route(layout,{x:5,z:5},{x:5,z:1})).toEqual([]);
  const path=route(layout,{x:5,z:5},{x:5,z:0});
  expect(path.length).toBeGreaterThan(5);
  expect(path.some(v=>layout.some(p=>p.x===v.x&&p.z===v.z))).toBe(false);
});
it("mixes outfits and edits furniture in a guest room",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Character");
  fireEvent.change(screen.getByLabelText("Hat"),{target:{value:"crown"}});
  fireEvent.change(screen.getByLabelText("Top"),{target:{value:"varsity"}});
  click("Save outfit");
  click("Build");
  fireEvent.change(screen.getByLabelText(/Add furniture/),{target:{value:"plant"}});
  click("Place here");
  click("Save layout");
  expect(screen.queryByRole("button",{name:"Computer"})).toBeNull();
  click("Character");
  expect(screen.getByLabelText("Hat")).toHaveValue("crown");
  expect(screen.getByLabelText("Top")).toHaveValue("varsity");
});

it("offers actions for the clicked shelf spot and closes without editing",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const spot=screen.getByRole("button",{name:/Spot 1:/});
  expect(fireEvent.contextMenu(spot)).toBe(false);
  expect(screen.getByRole("menuitem",{name:"Manage card"})).toHaveFocus();
  fireEvent.keyDown(document.activeElement!,{key:"Escape"});
  expect(screen.queryByRole("menu")).toBeNull();
  expect(spot).toHaveAttribute("aria-pressed","false");
  fireEvent.contextMenu(spot);
  fireEvent.click(screen.getByRole("menuitem",{name:"Manage card"}));
  expect(spot).toHaveAttribute("aria-pressed","true");
  expect(screen.getByText("Remove from display")).toBeVisible();
});
it("targets a floor tile without walking or placing on right click",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const canvas=screen.getByLabelText(/3D room/);
  vi.spyOn(canvas,"getBoundingClientRect").mockReturnValue({left:0,top:0,width:960,height:640} as DOMRect);
  fireEvent.contextMenu(canvas,{clientX:480,clientY:277});
  expect(screen.getByText("Walk here")).toBeVisible();
  fireEvent.click(screen.getByRole("menuitem",{name:"Build here"}));
  expect(screen.getByText("Tile 6, 1")).toBeVisible();
  expect(screen.getByText("Save layout")).toBeDisabled();
});

it("returns a pocketed piece to the layout once",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Build");
  fireEvent.change(screen.getByLabelText(/Move existing/),{target:{value:"0"}});
  click("Pocket");
  click("Save layout");
  click("Plant × 1");
  click("Place here");
  expect(screen.queryByText("Plant × 1")).toBeNull();
  click("Undo");
  expect(screen.getByText("Plant × 1")).toBeVisible();
});

it("guards a build draft and ignores shortcuts in search",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  fireEvent.keyDown(window,{key:"b"});
  fireEvent.keyDown(screen.getByLabelText("Search inventory"),{key:"b"});
  fireEvent.change(screen.getByLabelText("Add furniture"),{target:{value:"lamp"}});
  fireEvent.click(screen.getByText("Place here"));
  fireEvent.keyDown(window,{key:"Escape"});
  fireEvent.click(screen.getByText("Keep building"));
  fireEvent.click(screen.getByText("Exit Build"));
  fireEvent.click(screen.getByText("Discard and exit"));
  fireEvent.click(screen.getByText("Phone · Quests"));
  expect(screen.getByText("Shop · Main story")).toBeVisible();
});

it("earns a room through the sample gallery and returns home",async()=>{
  const media=vi.spyOn(window,"matchMedia").mockReturnValue({matches:true} as MediaQueryList);
  try{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:RegExp)=>fireEvent.click(screen.getByRole("button",{name}));
  click(/^Phone · Quests$/);click(/Mini gallery/);click(/Turn on the lamp/);await screen.findByRole("button",{name:"Close Phone"},{timeout:3200});
  click(/^☾ Moon hare$/);
  click(/^☀ Solar flare$/);click(/^♣ Fern spirit$/);click(/Feature .*Fern spirit/);
  expect(document.querySelector(".exhibit")).toBeNull();
  expect(screen.queryByRole("button",{name:"Mini gallery"})).toBeNull();
  click(/View completed quests in Journal/);
  expect(screen.getByText(/Mini gallery · .*Fern spirit/)).toBeVisible();
  click(/View active quests/);
  fireEvent.click(screen.getByText("Room rewards & tools"));
  click(/Amber lamp/);
  fireEvent.click(screen.getByText("Preview larger floor"));
  click(/Expand floor/);
  click(/Whole floor/);click(/Close view/);
  expect(screen.getByText("Whole floor")).toBeVisible();
  fireEvent.click(screen.getByText(/Connect the greenhouse · 50/));
  click(/Add stairs/);click(/Confirm connection/);
  click(/^Close Phone$/);click(/^Build$/);click(/^Move stairs$/);
  fireEvent.change(screen.getByLabelText("Destination wall"),{target:{value:"right"}});
  click(/^Save position$/);click(/^Exit Build$/);click(/^Phone · Quests$/);click(/Visit greenhouse/);
  expect(await screen.findByText("Starlight Greenhouse",{}, {timeout:4000})).toBeVisible();click(/^Phone · Quests$/);
  click(/Plant iris/);await screen.findByRole("button",{name:/Return home/},{timeout:4000});click(/Return home/);
  await screen.findByText("Starlight Card Shop",{}, {timeout:4000});click(/^Phone · Quests$/);
  expect(screen.getByRole("button",{name:"Reading nook"})).toBeVisible();
  expect(screen.queryByRole("button",{name:"Mini gallery"})).toBeNull();
  }finally{media.mockRestore();}
});

import {objective,readingSeat} from "../game/quest";
import {initial} from "../game/solo";

it("credits the existing room and offers one action at a time",()=>{
  const room={...initial().room,project:"nook"};
  expect(objective(room,[],0).next.key).toBe("window");
  expect(objective(room,[],1).next.key).toBe("build");
  expect(objective(room,starter().layout,1).count).toBe(2);
  expect(objective(room,starter().layout,1).target).toBe("lamp");
});

it("uses an accessible stool when the chair is boxed in",()=>{
  const layout=[{kind:"chair",x:0,z:0,turn:0},{kind:"desk",x:0,z:1,turn:0},
    {kind:"desk",x:1,z:0,turn:0},{kind:"stool",x:6,z:5,turn:0}];
  expect(readingSeat(layout,{x:5,z:5},[11,8])).toBe(layout[3]);
  expect(readingSeat(layout.slice(0,3),{x:5,z:5},[11,8])).toBeUndefined();
});

it("walks to read, offers an optional hint and lets the player retry",async()=>{
  const media=vi.spyOn(window,"matchMedia").mockReturnValue({matches:true} as MediaQueryList);
  try{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:RegExp)=>fireEvent.click(screen.getByRole("button",{name}));
  click(/^Phone · Quests$/);click(/Reading nook/);
  expect(screen.getByRole("progressbar",{name:"Project progress"})).toHaveAttribute("value","2");
  click(/Turn on the lamp/);await screen.findByRole("button",{name:"Close Phone"},{timeout:3200});click(/Walk to a seat/);
  await screen.findByText(/Seated · Stand up/,{}, {timeout:4000});click(/^Phone · Quests$/);
  const hint=await screen.findByText("Show a hint",{}, {timeout:4000});
  fireEvent.click(hint);
  expect(screen.getByText(/Look at the crescent/)).toBeVisible();
  click(/^♣ Fern spirit$/);
  expect(screen.getByText(/Try another print/)).toBeVisible();
  click(/^☾ Moon hare$/);
  expect(screen.queryByRole("button",{name:"Reading nook"})).toBeNull();
  fireEvent.click(screen.getByText(/Connect the greenhouse · 50/));
  expect(screen.getByText("Add doorway")).toBeVisible();
  click(/^Close Phone$/);
  if(screen.queryByText("Skip"))click(/^Skip$/);
  click(/^Expand room$/);
  expect(screen.getByRole("dialog",{name:"Expand your card shop?"})).toHaveTextContent("11 × 8 → 20 × 20");
  click(/^Cancel$/);
  expect(screen.queryByRole("dialog")).toBeNull();
  click(/^Expand room$/);await act(async()=>{click(/^Expand floor$/);});
  if(screen.queryByText("Skip"))click(/^Skip$/);
  expect(screen.getByText(/20 × 20 tiles/)).toBeVisible();
  expect(screen.queryByRole("button",{name:"Expand room"})).toBeNull();
  }finally{media.mockRestore();}
});

it("retains partial gallery selections across a project switch",async()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:RegExp)=>fireEvent.click(screen.getByRole("button",{name}));
  click(/^Phone · Quests$/);click(/Mini gallery/);click(/Turn on the lamp/);await screen.findByRole("button",{name:"Close Phone"},{timeout:3200});click(/^☀ Solar flare$/);
  click(/Switch project/);click(/Reading nook/);
  await screen.findByText("Take a seat");
  click(/Switch project/);click(/Mini gallery/);
  expect(await screen.findByText(/1 of 3 selected/)).toBeVisible();
});

import {clearPath} from "../game/Planner";
import {landing} from "../game/solo";
it("reserves connected wall exits as a floor grows",()=>{
  expect(landing(["right",4],40)).toEqual({x:39,z:4});
  expect(clearPath(starter().layout,["front",1],[11,8])).toBe(false);
  expect(clearPath(starter().layout,["front",8],[11,8])).toBe(true);
  const wall=[3,4,5].map(z=>({kind:"plant",x:z===4?1:0,z,turn:0}));
  expect(clearPath(wall,["left",4],[11,8])).toBe(false);
});

it("remembers zoom and replays an earned scene without expanding again",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  fireEvent.click(screen.getByText("Cards"));
  fireEvent.click(screen.getByText("Solar flare"));
  fireEvent.click(screen.getByText("Expand for free"));
  fireEvent.click(screen.getByText("Skip"));
  fireEvent.click(screen.getByText("Phone"));
  fireEvent.click(screen.getByText("Journal"));
  fireEvent.click(screen.getByText("Scene journal"));
  fireEvent.click(screen.getByText(/Replay · A growing collection/));
  expect(screen.getByText("2/4 displayed")).toBeVisible();
  fireEvent.click(screen.getByText("Skip"));
  fireEvent.click(screen.getByText("Walk"));
  fireEvent.click(screen.getByText("Find me"));
  expect(localStorage.getItem("starlight.zoom")).toBe("1.2");
  fireEvent.keyDown(window,{key:"0"});
  expect(screen.getByText("Close view")).toBeVisible();
  fireEvent.click(screen.getByText("Phone · Quests"));
  fireEvent.click(screen.getByText("Hide objective"));
  expect(screen.queryByText("Mini gallery")).toBeNull();
});

import {bedroom,cells,fits,approaches,free} from "../game/world";
import {seatPath} from "../game/quest";
it("reserves every tile and finds a usable side for both rotated beds",()=>{
  for(const kind of ["bed","longbed"])for(const turn of [0,1,2,3]){
    const bed={kind,turn,x:3,z:3};
    const tiles=cells(bed);
    expect(tiles).toHaveLength(kind==="bed"?2:3);
    expect(fits([bed],[11,8])).toBe(true);
    for(const p of tiles)expect(free([bed],p.x,p.z)).toBe(false);
    expect(seatPath([bed],{x:5,z:5},bed,[11,8])).toBeDefined();
    const blocked=approaches(bed).map(p=>({...p,kind:"plant",turn:0}));
    expect(seatPath([bed,...blocked],{x:5,z:5},bed,[11,8])).toBeUndefined();
  }
  expect(fits(bedroom(),[11,8])).toBe(true);
  expect(fits(starter().layout,[11,8])).toBe(true);
});
it("previews a bedroom, saves it and stands up on the approach tile",async()=>{
  cleanup();
  const media=vi.spyOn(window,"matchMedia").mockReturnValue({matches:true} as MediaQueryList);
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Build");click("Bedroom layout");click("Save layout");click("Exit Build");
  click("Rest in bed");
  fireEvent.click(await screen.findByText(/Resting · Stand up/));
  expect(screen.getByText("Rest in bed")).toBeVisible();
  click("Open drawer · 3, 2");
  await screen.findByLabelText("Search drawer");
  fireEvent.click(screen.getAllByText(/Store ·/)[0]);
  fireEvent.click(screen.getByText("Retrieve · 1"));
  expect(screen.queryByText("Retrieve · 1")).toBeNull();
  media.mockRestore();
});

it("previews, undoes and saves independent finishes without changing the preset",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const button=(name:string)=>screen.getByRole("button",{name});
  const click=(name:string)=>fireEvent.click(button(name));
  const choose=(name:string,value:string)=>fireEvent.change(screen.getByLabelText(name),{target:{value}});
  click("Build");fireEvent.click(screen.getByText("Floors & walls"));click("Advanced design");
  choose("Floor","oak");choose("Walls","plum");choose("Windows","solid");
  click("Undo finish");
  expect(screen.getByLabelText("Windows")).toHaveValue("");
  click("Redo");click("Save design");click("Advanced design");
  expect(screen.getByLabelText("Windows")).toHaveValue("solid");
  choose("Walls","sea");click("Cancel preview");click("Advanced design");
  expect(screen.getByLabelText("Walls")).toHaveValue("plum");
  expect(screen.getByLabelText("Floor")).toHaveValue("oak");
  expect(screen.queryByText("Art direction")).toBeNull();
  expect(screen.queryByRole("button",{name:"Computer"})).toBeNull();
});

import {act,renderHook} from "@testing-library/react";
import {anchored,usePickup} from "../game/BuildTools";
it("requires a full three seconds and cancels early release",()=>{
  vi.useFakeTimers();
  try{
    const lift=vi.fn(),hook=renderHook(()=>usePickup(lift));
    hook.result.current.begin(7,2);
    vi.advanceTimersByTime(2999);hook.result.current.stop();vi.advanceTimersByTime(100);
    expect(lift).not.toHaveBeenCalled();
    hook.result.current.begin(7,2);vi.advanceTimersByTime(3000);
    expect(lift).toHaveBeenCalledWith(7,2);
    hook.unmount();
  }finally{vi.useRealTimers();}
});
it("keeps the grabbed corner under the cursor through all rotations",()=>{
  const item={x:3,z:2,kind:"table",turn:0,uid:"keep",tint:"#ff7700"};
  for(let turn=0;turn<4;turn++)for(let i=0;i<6;i++){
    const p=anchored(item,{x:6,z:4},turn,i);
    expect(cells(p)[i]).toEqual({x:6,z:4});
    expect(p.uid).toBe("keep");
    expect(p.tint).toBe(item.tint);
  }
});
it("uses the controller to pick up and cancel without changing the layout",()=>{
  cleanup();
  vi.useFakeTimers();
  const buttons=Array.from({length:16},()=>({pressed:false}));
  const original=Object.getOwnPropertyDescriptor(navigator,"getGamepads");
  Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>[{mapping:"standard",buttons,axes:[0,0]}]});
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    fireEvent.click(screen.getByText("Build"));
    for(let i=0;i<3;i++)fireEvent.keyDown(window,{key:"ArrowLeft"});
    buttons[0].pressed=true;
    act(()=>vi.advanceTimersByTime(70));
    act(()=>vi.advanceTimersByTime(3000));
    expect(screen.getByText("Cancel move")).toBeVisible();
    buttons[0].pressed=false;buttons[5].pressed=true;
    act(()=>vi.advanceTimersByTime(70));
    buttons[1].pressed=true;act(()=>vi.advanceTimersByTime(70));
    expect(screen.queryByText("Cancel move")).toBeNull();
    expect(screen.getByText("Save layout")).toBeDisabled();
  }finally{
    cleanup();vi.useRealTimers();
    if(original)Object.defineProperty(navigator,"getGamepads",original);
    else Reflect.deleteProperty(navigator,"getGamepads");
  }
});
it("paints a tile, saves a preset and reapplies it",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByText(name));
  click("Build");fireEvent.click(screen.getByText("Floors & walls"));click("Advanced design");click("Paint tiles, walls & windows");
  const tile=()=>screen.getByLabelText("tile 3 2");
  fireEvent.click(tile());expect(tile()).toHaveAttribute("aria-pressed","true");
  click("My presets · 0/12");
  fireEvent.change(screen.getByLabelText("Preset name"),{target:{value:"Loft"}});
  click("Save design");click("Advanced design");click("My presets · 1/12");
  click("Apply Loft");expect(tile()).toHaveAttribute("aria-pressed","true");
});

import {orbit} from "../game/mesh";
it("maps every floor tile back to its world coordinate at each corner",()=>{
  for(const bounds of [[11,8],[20,20],[40,40]])for(let lock=1;lock<=4;lock++){
    const angle=orbit(lock,bounds);
    for(let x=0;x<bounds[0];x++)for(let z=0;z<bounds[1];z++){
      const p=angle.map(x,z);
      expect(angle.tile(480+80*(p.x-5),277+80*Math.sin(32*Math.PI/180)*p.z)).toEqual({x,z});
    }
  }
});
it("moves a preset window to the side, hangs a light and restores both after saving",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByText(name));
  const spot=(name:string)=>screen.getByLabelText(name);
  click("Build");fireEvent.click(screen.getByText("Floors & walls"));click("Advanced design");click("Windows & wall décor");
  fireEvent.change(spot("Wall tool"),{target:{value:"move"}});
  fireEvent.click(spot("top 2 Classic double window"));
  click("left");fireEvent.click(spot("left 4 Empty"));
  fireEvent.change(spot("Wall tool"),{target:{value:"light"}});
  expect(spot("left 5 Empty")).toBeDisabled();
  fireEvent.click(spot("left 6 Empty"));click("Save design");
  click("Advanced design");click("Windows & wall décor");
  expect(spot("top 2 Empty")).toBeInTheDocument();
  expect(spot("top 6 Card display")).toBeDisabled();
  click("left");
  expect(spot("left 4 Classic double window")).toBeInTheDocument();
  expect(spot("left 6 Neon wall light")).toBeInTheDocument();
});

import {movePane,wallSource} from "../game/WallMove";
it("moves a window between walls without changing the rest of the room",()=>{
  const from=wallSource(-101)!;
  const to=wallSource(-405)!;
  const next=movePane({windows:"lake",wall:"sea"},from,to);
  expect(next).toEqual({windows:"lake",wall:"sea","pane:1":"solid","hang:bottom:5":"double-lake"});
  expect(movePane(next,to,["right",2])).toEqual({windows:"lake",wall:"sea","pane:1":"solid","hang:right:2":"double-lake"});
  expect(wallSource(-3,["bottom",4])).toEqual(["bottom",4]);
});

it("holds a rendered window for three seconds and saves a bottom-wall preview",()=>{
  cleanup();vi.useFakeTimers();
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  vi.stubGlobal("PointerEvent",MouseEvent);
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  try{
    localStorage.clear();
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    fireEvent.click(screen.getByText("Build"));
    const canvas=screen.getByLabelText(/3D room/);
    canvas.setPointerCapture=()=>{};
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,960,640);
    const point={clientX:130,clientY:96,button:0};
    fireEvent.pointerDown(canvas,point);
    fireEvent.pointerUp(canvas,point);
    fireEvent.click(screen.getByText("Cancel move"));
    fireEvent.pointerDown(canvas,point);
    act(()=>vi.advanceTimersByTime(2999));
    expect(screen.queryByLabelText("Destination wall")).toBeNull();
    act(()=>vi.advanceTimersByTime(1));
    fireEvent.pointerUp(canvas,point);
    fireEvent.pointerMove(canvas,{clientX:80,clientY:405});
    expect(screen.getByLabelText("Destination wall")).toHaveValue("left");
    fireEvent.pointerMove(canvas,{clientX:880,clientY:405});
    expect(screen.getByLabelText("Destination wall")).toHaveValue("right");
    fireEvent.change(screen.getByLabelText("Destination wall"),{target:{value:"bottom"}});
    fireEvent.click(screen.getByText("Save position"));
    fireEvent.click(screen.getByText("Floors & walls"));fireEvent.click(screen.getByText("Advanced design"));
    fireEvent.click(screen.getByText("Windows & wall décor"));
    fireEvent.click(screen.getByText("bottom"));
    expect(screen.getByLabelText("bottom 2 Classic double window")).toBeVisible();
  }finally{
    cleanup();ctx.mockRestore();vi.unstubAllGlobals();vi.useRealTimers();
  }
});

it("loads Walk controls, opens apps and isolates room input while playing",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  expect(screen.getByText("Walk")).toHaveAttribute("aria-pressed","true");
  expect(screen.getByLabelText("Walk left")).toBeVisible();
  expect(screen.queryByLabelText("Find a card")).toBeNull();
  expect(screen.queryByLabelText("Project guide")).toBeNull();
  click("Phone");click("Achievements");expect(screen.getByText(/☆ Growing collection/)).toBeVisible();click("← All apps");
  expect(screen.queryByText("Activity")).toBeNull();
  click("Games");fireEvent.keyDown(window,{key:"b"});
  expect(screen.getByText("Walk")).toHaveAttribute("aria-pressed","true");
  click("Tile 1");click("Tile 2");expect(screen.getByText(/1 turn/)).toBeVisible();
  click("← All apps");click("Quests");
  expect(screen.getByRole("dialog",{name:"Phone"})).toContainElement(screen.getByText("Mini gallery"));
  click("Close Phone");click("Cards");
  expect(screen.queryByLabelText("Walk left")).toBeNull();
  expect(screen.getByLabelText("Find a card")).toBeVisible();
});

import {hasInternet} from "../game/Devices";
it("uses the location for internet, independent of the room theme",()=>{
  for(const place of ["house","shop","cafe","arcade"])expect(hasInternet(place)).toBe(true);
  for(const place of ["garden","road","unknown"])expect(hasInternet(place)).toBe(false);
});
it.each(["computer","laptop"])("opens the saved %s by context menu only",async kind=>{
  cleanup();vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  try{
    localStorage.clear();
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const canvas=screen.getByLabelText(/3D room/);
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,960,640);
    const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
    fireEvent.contextMenu(canvas,{clientX:420,clientY:260});
    fireEvent.click(screen.getByRole("menuitem",{name:"Actions"}));
    expect(screen.queryByText("Use computer")).toBeNull();
    fireEvent.click(screen.getByRole("menuitem",{name:"Cancel"}));
    click("Build");
    fireEvent.change(screen.getByLabelText(/Add furniture/),{target:{value:kind}});
    click("Place here");click("Save layout");click("Exit Build");
    fireEvent.contextMenu(canvas,{clientX:400,clientY:358});
    fireEvent.click(screen.getByRole("menuitem",{name:"Use "+kind}));
    await screen.findByText("Activity",{}, {timeout:3500});
    expect(screen.queryByRole("button",{name:"Quests"})).toBeNull();
    click("Achievements");expect(screen.getByText(/☆ Growing collection/)).toBeVisible();
    click("← All apps");click("Activity");
    expect(screen.getByText("Recent changes (1)")).toBeVisible();
    click("← All apps");click("Lighting");
    expect(screen.getByText("Studio lighting & style")).toBeVisible();
    click("Close Computer");
    expect(screen.queryByRole("button",{name:"Computer"})).toBeNull();
  }finally{cleanup();ctx.mockRestore();vi.unstubAllGlobals();}
});

it("manages displays inside the phone and resets only after confirmation",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Phone");click("Display");click("Solar flare");
  expect(screen.getByLabelText("Display spot")).toHaveDisplayValue(/Solar flare/);
  click("Remove from display");click("← All apps");click("Settings");click("Reset room");
  click("Cancel");click("Close Phone");click("Build");
  click("Move window · top 2");click("Cancel move");
  click("Phone");click("Settings");click("Reset room");click("Reset and pocket items");
  expect(screen.queryByText("Move window · top 2")).toBeNull();
  expect(screen.getByText(/Plant × 3/i)).toBeVisible();
  click("Restore packed décor");
  expect(screen.getByText("Move window · top 2")).toBeVisible();
});

it("moves the starter door and display without unlocking a second room",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Build");
  for(const [item,wall] of [["door","left"],["card display","bottom"]]){
    click("Move "+item);
    fireEvent.change(screen.getByLabelText("Destination wall"),{target:{value:wall}});
    click("Save position");
    click("Move "+item);
    expect(screen.getByLabelText("Destination wall")).toHaveValue(wall);
    click("Cancel move");
  }
  click("Cards");
  expect(screen.getByRole("button",{name:/Spot 1: Moon hare/})).toBeVisible();
});

it("expands to twelve spots and keeps both rows accessible",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  fireEvent.click(screen.getByText("Cards"));
  for(let n=2;n<=12;n++){
    if(n>2&&n%2)fireEvent.click(screen.getByText("Expand for free"));
    fireEvent.click(document.querySelector(".shop-list button")!);
  }
  expect(screen.getByText("12/12 displayed")).toBeVisible();
  expect(screen.getByRole("button",{name:/Spot 12:/})).toBeVisible();
});

it("holds the starter door in Walk, drags to another wall and pins the preview",async()=>{
  cleanup();vi.useFakeTimers();localStorage.clear();
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  vi.stubGlobal("PointerEvent",MouseEvent);
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const canvas=screen.getByLabelText(/3D room/);
    canvas.setPointerCapture=()=>{};
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,960,640);
    const start={clientX:720,clientY:160,button:0},end={clientX:80,clientY:405,button:0};
    fireEvent.pointerDown(canvas,start);
    act(()=>vi.advanceTimersByTime(3000));
    fireEvent.pointerMove(canvas,end);
    fireEvent.pointerUp(canvas,end);
    expect(screen.getByText(/Tap to set position/)).toBeVisible();
    fireEvent.pointerDown(canvas,end);
    fireEvent.pointerUp(canvas,end);
    expect(screen.getByLabelText("Destination wall")).toHaveValue("left");
    fireEvent.click(screen.getByText("Save position"));
    await act(async()=>{});
    expect(screen.getByText("Wall position saved.")).toBeVisible();
  }finally{cleanup();ctx.mockRestore();vi.unstubAllGlobals();vi.useRealTimers();}
});

it("drags from the tray, rotates and places once despite a trailing click",()=>{
  cleanup();localStorage.clear();vi.stubGlobal("PointerEvent",MouseEvent);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    fireEvent.click(screen.getByText("Build"));
    const canvas=screen.getByLabelText(/3D room/);
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,960,640);
    const desk=screen.getByRole("button",{name:/^Desk 2/});
    const mouse=(clientX:number,clientY:number)=>({clientX,clientY,button:0});
    fireEvent.pointerDown(desk,mouse(1050,500));
    fireEvent.pointerMove(desk,mouse(980,480));
    expect(document.querySelector(".tray-ghost")).toBeVisible();
    fireEvent.pointerMove(desk,mouse(400,405));
    expect(screen.getByText("Tile 5, 4")).toBeVisible();
    fireEvent.keyDown(window,{key:"r"});
    expect(screen.getByText(/1 × 2 tiles/)).toBeVisible();
    fireEvent.pointerUp(desk,mouse(400,405));
    fireEvent.click(desk,{detail:1});
    expect(document.querySelector(".tray-ghost")).toBeNull();
    expect(screen.getByLabelText("Add furniture")).toHaveValue("");
    expect(screen.getByText(/Move existing · 13/)).toBeVisible();
    fireEvent.click(screen.getByText("Undo"));
    expect(screen.getByText("Save layout")).toBeDisabled();
  }finally{cleanup();vi.unstubAllGlobals();}
});

it("keeps a pocket piece on blocked drop, then places it on a scaled canvas",()=>{
  cleanup();localStorage.clear();vi.stubGlobal("PointerEvent",MouseEvent);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
    click("Build");
    const canvas=screen.getByLabelText(/3D room/);
    canvas.getBoundingClientRect=()=>new DOMRect(20,60,480,320);
    canvas.setPointerCapture=()=>{};
    fireEvent.change(screen.getByLabelText(/Move existing/),{target:{value:"0"}});
    click("Pocket");click("Save layout");
    const plant=screen.getByText("Plant × 1");
    fireEvent.pointerDown(plant,{clientX:620,clientY:230});
    fireEvent.pointerMove(plant,{clientX:260,clientY:305});
    fireEvent.pointerUp(plant,{clientX:260,clientY:305});
    expect(plant).toBeVisible();
    expect(screen.getByText("Save layout")).toBeDisabled();
    click("Cancel placement");click("Plant × 1");
    const end={clientX:220,clientY:262,button:0};
    fireEvent.pointerMove(canvas,end);fireEvent.pointerDown(canvas,end);fireEvent.pointerUp(canvas,end);
    expect(screen.queryByText("Plant × 1")).toBeNull();
    expect(screen.getByText("Save layout")).toBeEnabled();
    click("Undo");
    expect(screen.getByText("Plant × 1")).toBeVisible();
  }finally{cleanup();vi.unstubAllGlobals();}
});

import {Scene} from "../game/mesh";
it("keeps floor seams on tile boundaries at every camera lock and zoom",()=>{
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  try{
    for(const lock of [0,1,2,3,4])for(const zoom of [.4,1,1.4]){
      const scene=new Scene();
      scene.orbit=orbit(lock,[11,8]);scene.factor=zoom;
      scene.floorGrid(11,8,false,()=>0x9287ee);
      const sample=(x:number,z:number)=>{
        const [u,v]=scene.project(x,0,z);
        return scene.rgb[Math.round(v)*960+Math.round(u)];
      };
      const face=sample(5,2),line=sample(5.5,2);
      expect(face).not.toBe(0);
      expect(line).not.toBe(face);
      expect(sample(5,2.5)).toBe(line);
      expect(sample(5.3,2.3)).toBe(face);
      expect(sample(6,3)).toBe(face);
    }
  }finally{vi.unstubAllGlobals();}
});

it("toggles the selected display and switches other spots without removing cards",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Spot 1: Moon hare");
  expect(screen.getByText("Remove from display")).toBeVisible();
  click("Spot 2: empty");
  expect(screen.getByLabelText("Find a card")).toBeVisible();
  click("Spot 2: empty");
  expect(screen.queryByLabelText("Find a card")).toBeNull();
  click("Spot 1: Moon hare");click("× Close display");
  click("Cards");fireEvent.keyDown(screen.getByLabelText("Find a card"),{key:"Escape"});
  expect(screen.getByText("Walk")).toHaveAttribute("aria-pressed","true");
  expect(screen.getByRole("button",{name:"Spot 1: Moon hare"})).toBeVisible();
});

it("opens both the wall frame and freestanding case and closes on the room",()=>{
  cleanup();localStorage.clear();vi.useFakeTimers();
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  vi.stubGlobal("PointerEvent",MouseEvent);
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const canvas=screen.getByLabelText(/3D room/);
    canvas.setPointerCapture=()=>{};
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,960,640);
    const tap=(clientX:number,clientY:number)=>{
      fireEvent.pointerDown(canvas,{clientX,clientY,button:0});
      fireEvent.pointerUp(canvas,{clientX,clientY,button:0});
    };
    for(const [x,y] of [[340,125],[800,280]]){
      tap(x,y);
      expect(screen.queryByLabelText("Find a card")).toBeNull();
      act(()=>{vi.advanceTimersByTime(3000);});
      expect(screen.getByLabelText("Find a card")).toBeVisible();
      tap(500,490);
      expect(screen.getByText("Walk")).toHaveAttribute("aria-pressed","true");
    }
  }finally{cleanup();vi.useRealTimers();ctx.mockRestore();vi.unstubAllGlobals();}
},10000);

import {nearestRoute} from "../game/world";
import {projectWall} from "../game/WallMove";

it("chooses a reachable approach, distinguishes arrival and never wraps rows",()=>{
  const from={x:0,z:1},bounds=[4,3];
  const barrier=[0,1,2].map(z=>({kind:"plant",x:1,z,turn:0}));
  expect(nearestRoute(barrier,from,[{x:3,z:0}],bounds)).toBeUndefined();
  expect(nearestRoute(barrier,from,[from],bounds)).toEqual([]);
  expect(nearestRoute(barrier,from,[{x:2,z:1},{x:0,z:2}],bounds)).toEqual([{x:0,z:2}]);
  expect(nearestRoute([],from,[{x:499,z:499}],[500,500])).toHaveLength(997);
});

it("snaps raised fixtures back to their wall in each corner view",()=>{
  for(const [x,z,dx,dz,wall,n] of [
    [4,0,1,1,"front",4],[0,3,1,-1,"left",3],[7,7,-1,-1,"bottom",7],[10,4,-1,1,"right",4]
  ] as const){
    expect(projectWall({x:x-3*dx,z:z-3*dz},dx,dz,[11,8])).toEqual([wall,n]);
  }
});

it("cancels a pending drawer action before arrival",()=>{
  cleanup();vi.useFakeTimers();
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    for(const label of ["Build","Bedroom layout","Save layout","Exit Build","Open drawer · 3, 2"])fireEvent.click(screen.getByText(label));
    fireEvent.keyDown(window,{key:"Escape"});
    act(()=>vi.advanceTimersByTime(3000));
    expect(screen.queryByLabelText("Search drawer")).toBeNull();
  }finally{cleanup();vi.useRealTimers();}
});

it("uses a standard controller to switch a wall, step a position and cancel",()=>{
  cleanup();vi.useFakeTimers();
  const buttons=Array.from({length:16},()=>({pressed:false}));
  const original=Object.getOwnPropertyDescriptor(navigator,"getGamepads");
  Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>[{mapping:"standard",buttons,axes:[0,0]}]});
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    fireEvent.click(screen.getByText("Build"));fireEvent.click(screen.getByText("Move door"));
    const press=(i:number)=>{
      buttons[i].pressed=true;act(()=>vi.advanceTimersByTime(70));
      buttons[i].pressed=false;act(()=>vi.advanceTimersByTime(70));
    };
    press(13);expect(screen.getByLabelText("Destination wall")).toHaveValue("left");
    press(15);expect(screen.getByLabelText("Wall position")).toHaveValue("1");
    press(1);expect(screen.queryByLabelText("Destination wall")).toBeNull();
  }finally{
    cleanup();vi.useRealTimers();
    if(original)Object.defineProperty(navigator,"getGamepads",original);else Reflect.deleteProperty(navigator,"getGamepads");
  }
});

it("places a touch selection at release on a phone-sized canvas",()=>{
  cleanup();localStorage.clear();
  vi.stubGlobal("PointerEvent",class extends MouseEvent{pointerType="touch";isPrimary=true;pointerId=2;});
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    fireEvent.click(screen.getByText("Build"));
    const canvas=screen.getByLabelText(/3D room/);
    canvas.getBoundingClientRect=()=>new DOMRect(0,80,336,224);
    canvas.setPointerCapture=()=>{};
    fireEvent.click(screen.getByRole("button",{name:/^Desk 2/}));
    fireEvent.pointerDown(canvas,{clientX:140,clientY:222});
    fireEvent.pointerUp(canvas,{clientX:168,clientY:222});
    expect(screen.getByText("Desk · 6, 4")).toBeInTheDocument();
  }finally{cleanup();vi.unstubAllGlobals();}
});

it("previews a bedroom and applies a room palette with undo",()=>{
  cleanup();render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByText(name));
  click("Build");click("Bedroom layout");expect(screen.getByText("Save layout")).toBeEnabled();
  click("Undo");expect(screen.getByText("Save layout")).toBeDisabled();
  click("Floors & walls");click("Advanced design");click("Designer rooms");click("Winter observatory");
  expect(screen.getByDisplayValue("Glacier")).toBeVisible();
});

import {level,threshold,guestSkills,needed} from "../game/Skills";
it("shares levels across rooms and caps progress at 99",()=>{
  for(let i=2;i<=99;i++){
    expect(level(threshold(i)-1)).toBe(i-1);
    expect(level(threshold(i))).toBe(i);
  }
  expect(level(9999999)).toBe(99);
  const s=initial();
  expect(needed(s)).toBe(3);
  s.here="garden";expect(needed(s)).toBe(6);
  guestSkills(s,["moon"],[{display:["moon","sun"]}]);
  guestSkills(s,[],[]);
  expect(s.xp?.cards).toBe(50);
});
it("keeps fixture cards and product labels separate through saving",()=>{
  cleanup();localStorage.clear();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Build");
  function add(kind:string){
    fireEvent.change(screen.getByLabelText("Add furniture"),{target:{value:kind}});
    click("Place here");
  }
  add("cardshelf");click("Add · Moon hare");click("Add · Solar flare");
  click("Save layout");click("Exit Build");click("Build");
  fireEvent.change(screen.getByLabelText(/Move existing/),{target:{value:"12"}});
  expect(screen.getByText("Remove · Solar flare")).toBeVisible();
  fireEvent.keyDown(window,{key:"ArrowLeft"});fireEvent.keyDown(window,{key:"ArrowLeft"});
  add("deckrack");
  fireEvent.change(screen.getByLabelText("Deck 1"),{target:{value:"Winter starter"}});
  click("Save layout");click("Exit Build");click("Build");
  fireEvent.change(screen.getByLabelText(/Move existing/),{target:{value:"13"}});
  expect(screen.getByDisplayValue("Winter starter")).toBeVisible();
});
it("offers games and a separate skills app on the phone",()=>{
  cleanup();render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
  click("Phone");click("Skills");
  expect(screen.getByLabelText("Cards level progress")).toBeVisible();
  click("← All apps");click("Games");click("Play for XP");
  expect(screen.getByText(/XP round · Match/)).toBeVisible();
});

import {timeline,turnToward} from "../game/motion";
it("cancels delayed interactions and finishes reverse poses once",()=>{
  vi.useFakeTimers();
  try{
    const draw=vi.fn(),finish=vi.fn();
    const abort=timeline("Door",false,draw,finish);
    vi.advanceTimersByTime(150);abort();vi.advanceTimersByTime(600);
    expect(draw).toHaveBeenCalled();expect(finish).not.toHaveBeenCalled();
    timeline("Rest",true,draw,finish);vi.advanceTimersByTime(900);
    expect(draw).toHaveBeenLastCalledWith(0);expect(finish).toHaveBeenCalledTimes(1);
    expect(turnToward(3,-3,.5)).toBeCloseTo(Math.PI);
  }finally{vi.useRealTimers();}
});
it("shows pocket contents, honors system motion settings and isolates the cabinet",async()=>{
  cleanup();
  const media=vi.spyOn(window,"matchMedia").mockReturnValue({matches:true} as MediaQueryList);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
    click("Phone");click("Inventory");expect(screen.getByText("In your pocket")).toBeVisible();
    click("← All apps");click("Settings");
    expect(screen.getByLabelText("Reduce motion")).toBeDisabled();
    expect(screen.getByLabelText(/Sound effects/)).toHaveValue("0");
    click("← All apps");click("Travel");click("Visit Arcade Lounge");
    await screen.findByText("Neon Arcade Lounge");
    click("Cosmic Pairs");
    expect(screen.getByRole("dialog",{name:"Cosmic Pairs"})).toBeVisible();
    expect(screen.queryByText("← All apps")).toBeNull();click("Close");click("Return home");
    await screen.findByText("Starlight Card Shop");
  }finally{media.mockRestore();}
});

it("uses only the screen side for rotated computer and cabinet interactions",()=>{
  for(const kind of ["console","laptop","computer"]){
    expect(approaches({kind,x:3,z:2,turn:1})).toEqual([{x:4,z:2}]);
    expect(approaches({kind,x:3,z:2,turn:2})).toEqual([{x:3,z:1}]);
  }
});

it("keeps the same walk on repeated taps and allows a controller to close a drawer",()=>{
  cleanup();localStorage.clear();vi.useFakeTimers();
  const buttons=Array.from({length:16},()=>({pressed:false}));
  const original=Object.getOwnPropertyDescriptor(navigator,"getGamepads");
  Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>[{mapping:"standard",buttons,axes:[0,0]}]});
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const tap=(name:string)=>fireEvent.click(screen.getByText(name));
    for(const name of ["Build","Bedroom layout","Save layout","Exit Build","Open drawer · 3, 2"])tap(name);
    for(let i=0;i<15&&!screen.queryByLabelText("Search drawer");i++){
      tap("Open drawer · 3, 2");
      act(()=>vi.advanceTimersByTime(120));
    }
    expect(screen.getByLabelText("Search drawer")).toBeVisible();
    buttons[1].pressed=true;act(()=>vi.advanceTimersByTime(80));
    expect(screen.queryByLabelText("Search drawer")).toBeNull();
  }finally{
    cleanup();vi.useRealTimers();
    if(original)Object.defineProperty(navigator,"getGamepads",original);else Reflect.deleteProperty(navigator,"getGamepads");
  }
});

it("ignores a phone swipe and lets a tap cancel a display before it opens",()=>{
  cleanup();localStorage.clear();vi.useFakeTimers();
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  vi.stubGlobal("PointerEvent",class extends MouseEvent{pointerType="touch";isPrimary=true;pointerId=1;});
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const canvas=screen.getByLabelText(/3D room/);
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,336,224);
    canvas.setPointerCapture=()=>{};
    const touch={clientX:280,clientY:98,button:0};
    fireEvent.pointerDown(canvas,{...touch,clientY:48});
    fireEvent.pointerUp(canvas,touch);
    expect(screen.queryByText(/Walking to/)).toBeNull();
    fireEvent.pointerDown(canvas,touch);fireEvent.pointerUp(canvas,touch);
    expect(screen.getByText(/Walking to/)).toBeVisible();
    for(let i=0;i<28&&!screen.queryByText("Inspect · Cancel");i++)act(()=>vi.advanceTimersByTime(100));
    fireEvent.click(screen.getByText("Inspect · Cancel"));
    act(()=>vi.advanceTimersByTime(900));
    expect(screen.queryByLabelText("Find a card")).toBeNull();
  }finally{cleanup();vi.useRealTimers();ctx.mockRestore();vi.unstubAllGlobals();}
});

it("reveals the player behind fixtures while preserving the foreground hit target",()=>{
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  try{
    const scene=new Scene();
    for(const id of [0,-3,-5,-101]){
      scene.ids.fill(id);scene.depth.fill(9);scene.rgb.fill(0);
      scene.id=-2;scene.revealPlayer=true;
      scene.triangle([0,0,1],[10,0,1],[0,10,1],0xffffff);
      expect(scene.rgb[4]).toBe(0xffeaff75);
      expect(scene.ids[4]).toBe(id);expect(scene.depth[4]).toBe(9);
      scene.revealPlayer=false;scene.rgb.fill(0);
      scene.triangle([0,0,1],[10,0,1],[0,10,1],0xffffff);
      expect(scene.rgb[4]).toBe(0);
    }
  }finally{vi.unstubAllGlobals();}
});

it("keeps a furnished home through a café win and an arcade transfer",async()=>{
  cleanup();localStorage.clear();
  const request=vi.spyOn(globalThis,"fetch");
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
    click("Build");expect(screen.queryByText("Arcade lounge layout")).toBeNull();
    click("Bedroom layout");click("Save layout");click("Exit Build");
    click("Phone");click("Travel");click("Visit Card Café");
    await screen.findByText("Moonrise Card Café");
    expect(screen.queryByText("Build")).toBeNull();
    click("Star Draft");
    const random=vi.spyOn(Math,"random").mockReturnValue(0);
    try{click("Start round");}finally{random.mockRestore();}
    await screen.findByText(/Total 0 \/ 13/);
    for(const n of [1,3,9])click("Card "+n);
    click("Bank score");
    await screen.findByText(/920 points · \+1 ticket/);
    click("Close");click("Phone");click("Travel");click("Visit Arcade Lounge");
    await screen.findByText("Neon Arcade Lounge");
    expect(screen.getByText("★ 1 ticket")).toBeVisible();
    click("Phone");click("Quests");expect(screen.queryByText("✓ Star Draft")).toBeNull();
    click("Deliver to Mina");await screen.findByText(/★ 2 tickets/);
    expect(screen.queryByText("Deliver to Mina")).toBeNull();
    click("Achievements");expect(screen.getByText("Orbit · 1 delivery")).toBeVisible();
    click("rest");await screen.findByRole("button",{name:"rest",pressed:true});
    click("Close");click("Return home");
    await screen.findByText("Starlight Card Shop");
    expect(screen.getByText("Open drawer · 3, 2")).toBeVisible();
    expect(screen.getByRole("button",{name:"Spot 1: Moon hare"})).toBeVisible();
    expect(request).not.toHaveBeenCalled();
  }finally{request.mockRestore();cleanup();}
});

import {Journal} from "../game/Journal";
import {coat} from "../game/SurfaceTray";
import {followOrbit} from "../game/Requests";
import {roomMesh} from "../game/models";

it("counts each story once and filters finished quests independently of daily requests",()=>{
  cleanup();
  const solo=initial();
  solo.room.done=["gallery"];
  solo.arcade={guests:1,training:1};
  render(<Journal solo={solo}/>);
  expect(screen.getByText("20%")).toBeVisible();
  expect(screen.getByText("14%")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Unfinished"));
  expect(screen.queryByText(/Shop · Mini gallery/)).toBeNull();
  fireEvent.click(screen.getByText("Completed"));
  expect(screen.getByText(/Shop · Mini gallery/)).toBeVisible();
});

it("allows compatible finishes and preserves fixtures",()=>{
  const old={"hang:left:0":"light",floor:"oak"};
  const item={name:"Neon",colors:[],wall:"neon",floor:"volt"};
  expect(coat(old,item,"left",11)).toEqual({...old,left:"neon"});
  expect(coat(old,item,"floor",11)).toEqual({...old,floor:"volt"});
  expect(coat(old,{...item,wall:undefined},"front",11)).toBeUndefined();
  expect(coat(old,{...item,floor:undefined},"floor",11)).toBeUndefined();
  expect(coat(old,item,"front",11)?.["panel:10"]).toBe("neon");
});

it("maps the floor and two visible wall faces at every camera corner",()=>{
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  try{
    for(let corner=1;corner<=4;corner++){
      const angle=orbit(corner,[11,8]);
      const ids=roomMesh([],4,{},true,initial(),undefined,"Low","",-1,angle).ids;
      expect(ids.includes(-10)).toBe(true);
      expect(ids.includes(angle.a>0?-11:-14)).toBe(true);
      expect(ids.includes(angle.b>0?-12:-13)).toBe(true);
    }
  }finally{vi.unstubAllGlobals();}
});
it("keeps Orbit clear of the avatar and within room edges",()=>{
  let p=followOrbit(undefined,0,0,10,[11,8]);
  for(let x=0;x<=10;x+=.25){
    p=followOrbit(p,x,0,p.at+50,[11,8]);
    expect(Math.hypot(p.x-x,p.z)).toBeGreaterThan(1.2);
    expect(p.x>=0&&p.x<=10&&p.z>=0&&p.z<=7).toBe(true);
  }
});

it("drags a finish from Build onto the rendered floor and rejects wall-only material there",async()=>{
  cleanup();localStorage.clear();
  vi.stubGlobal("ImageData",class {data=new Uint8ClampedArray(960*640*4);});
  vi.stubGlobal("PointerEvent",MouseEvent);
  const ctx=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    fireEvent.click(screen.getByText("Build"));
    fireEvent.click(screen.getByText("Floors & walls"));
    screen.getByLabelText(/3D room/).getBoundingClientRect=()=>new DOMRect(0,0,960,640);
    const drag=(name:string)=>{
      const item=screen.getByText(name);
      fireEvent.pointerDown(item,{clientX:1030,clientY:50,button:0});
      fireEvent.pointerMove(item,{clientX:640,clientY:540});
      fireEvent.pointerUp(item,{clientX:640,clientY:540});
    };
    drag("Ocean glass");
    expect(screen.getByText("Choose wall space.")).toBeVisible();
    drag("Honey oak");
    expect(await screen.findByText("Honey oak applied · floor")).toBeVisible();
    fireEvent.click(screen.getByText("Advanced design"));
    expect(screen.getByLabelText("Floor")).toHaveValue("oak");
  }finally{cleanup();ctx.mockRestore();vi.unstubAllGlobals();}
});

import {dates} from "../game/arcade";
import {Mastery} from "../game/Mastery";
import {Goals} from "../game/Lounge";
import {Requests} from "../game/Requests";
import {Projects} from "../game/Projects";
it("removes completed tasks while retaining room controls and journal records",()=>{
  cleanup();
  const solo=initial(),{day,week}=dates();
  solo.room={...solo.room,rank:7,size:7,done:["gallery","nook"],project:"gallery",finish:"amber"};
  solo.other={room:solo.room,pocket:{},layout:[],theme:4};
  solo.arcade={guests:3,training:3,regularDay:day,stars:3,day,week,stamps:6,today:["lights","rail","draft","duel"],
    claimed:Object.fromEntries(["games","cards","building","design","gardening","projects"].map(k=>[k,day]))};
  const props={solo,layout:[],busy:false,task:async()=>true};
  const {rerender}=render(<>
    <Projects {...props} filled={1} read={vi.fn()} travel={vi.fn()} plant={vi.fn()} lamp={vi.fn()} build={vi.fn()}/>
    <Requests {...props}/><Mastery {...props}/><Goals data={solo.arcade}/>
  </>);
  expect(screen.queryByText(/Main story|Daily requests|Daily games|Side stories|Choose a story|Next floor/)).toBeNull();
  expect(screen.getByText("Room rewards & tools")).toBeVisible();
  rerender(<Journal solo={solo} completed/>);
  expect(screen.getByText(/Shop · Mini gallery/)).toBeVisible();
  expect(screen.getByText(/Mina · Card table/)).toBeVisible();
  expect(screen.getByText(/Five Stars/)).toBeVisible();
});

import {canExpand} from "../game/Planner";
it("offers only earned expansions for the current room and stops at the largest floor",()=>{
  const s=initial();
  s.xp={projects:100};
  expect(canExpand(s)).toBe(false);
  s.room.done=["gallery"];s.room.rank=2;
  expect(canExpand(s)).toBe(true);
  s.here="garden";
  expect(canExpand(s)).toBe(false);
  s.xp.projects=375;
  expect(canExpand(s)).toBe(true);
  s.room.size=2;s.room.rank=3;s.room.done.push("nook");s.xp.projects=700;
  expect(canExpand(s)).toBe(false);
  s.other={layout:[],room:initial().room,theme:4,pocket:{}};
  expect(canExpand(s)).toBe(true);
  s.room.size=3;s.room.rank=7;
  for(const level of [10,12,14,16]){
    s.xp.projects=25*level*(level-1)/2-1;
    expect(canExpand(s)).toBe(false);
    s.xp.projects++;
    expect(canExpand(s)).toBe(true);
    s.room.size++;
  }
  expect(canExpand(s)).toBe(false);
});

it("traces three Observatory signals and comes home with the build controls",async()=>{
  cleanup();
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
    click("Phone");click("Travel");click("Visit Observatory");
    await screen.findByText("First light");
    for(const route of ["0123765489abfedc","0123765489abfedc","048cd95126aefb73"]){
      for(const c of route.slice(1)){
        const n=parseInt(c,16)+1;
        fireEvent.click(screen.getByRole("button",{name:new RegExp("^Star "+n+"(,|$)")}));
      }
      click("Bank chart");
    }
    await screen.findByText(/Signal received/);
    click("Return home");
    await screen.findByText("Build");
  }finally{cleanup();}
},15000);

import {festival} from "../game/Market";
it("lets a new guest meet Pax, light the seasonal lanterns and come home",async()=>{
  cleanup();
  try{
    render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
    const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
    click("Phone");click("Travel");click("Visit Lantern Market");
    await screen.findByText("Lantern Market");
    click("Pax");await screen.findByText("A lightning bolt");click("A lightning bolt");
    expect(await screen.findByText(/The bolt splits/)).toBeVisible();
    click("Close");click("Light lanterns");
    await screen.findByText("Moon");
    for(const c of festival().order)click(["Moon","Leaf","Star","Wave"][+c]);
    click("Collect 50 Games XP + 1 ticket");
    expect(await screen.findByText(/You lit the lanterns/)).toBeVisible();
    click("Close");click("Return home");
    await screen.findByText("Starlight Card Shop");
    click("Phone");click("Journal");
    expect(await screen.findByText(/Pax · Acquaintance/)).toBeInTheDocument();
  }finally{cleanup();}
});
