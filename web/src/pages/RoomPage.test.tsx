import {it,expect,vi} from "vitest";
import {render,screen,fireEvent} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {RoomPage} from "./RoomPage";
vi.mock("../app/auth",()=>({useAuth:()=>({user:null})}));
it("lets guests expand a sample shelf without accessing private inventory",()=>{
  const request=vi.spyOn(globalThis,"fetch");
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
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
  expect(screen.getByText("Recent changes (2)")).toBeInTheDocument();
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
  expect(screen.getByText("A light in the window")).toBeVisible();
});

it("earns a room through the sample gallery and returns home",()=>{
  cleanup();
  render(<MemoryRouter><RoomPage demo/></MemoryRouter>);
  const click=(name:RegExp)=>fireEvent.click(screen.getByRole("button",{name}));
  click(/Start a project/);click(/Mini gallery/);click(/Turn on the lamp/);
  click(/^☾ Moon hare$/);
  click(/^☀ Solar flare$/);click(/^♣ Fern spirit$/);click(/Feature .*Fern spirit/);
  click(/Amber lamp/);
  fireEvent.click(screen.getByText("Preview larger floor"));
  click(/Expand floor/);
  click(/Close view/);
  expect(screen.getByText("Whole floor")).toBeVisible();
  click(/Add stairs/);click(/Visit greenhouse/);
  expect(screen.getByText("Starlight Greenhouse")).toBeVisible();
  click(/Plant iris/);click(/Return home/);
  expect(screen.getByText(/Gallery curator/)).toBeVisible();
});
