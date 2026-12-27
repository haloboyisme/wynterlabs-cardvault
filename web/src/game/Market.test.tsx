import {expect,it,vi} from "vitest";
import {render,screen,cleanup} from "@testing-library/react";
import {Conversation,festival,friendship,MarketFinale,neighbors} from "./Market";
import {aisle,browseAt} from "./visitors";
import {offset} from "./world";

it("rotates four solvable seasonal orders and changes the holiday title at UTC midnight",()=>{
  const seasons=[0,3,6,9].map(m=>festival(new Date(Date.UTC(2026,m,1))));
  expect(new Set(seasons.map(s=>s.order)).size).toBe(4);
  for(const {order} of seasons)expect([...order].sort().join("")).toBe("0123");
  expect(festival(new Date("2026-12-24T00:00:00Z")).title).toBe("Starfall holidays");
  expect(festival(new Date("2027-01-01T00:00:00Z")).title).toBe("Frostlight");
});
it("uses the front of a stocked display in every rotation",()=>{
  for(const turn of [0,1,2,3]){
    const item={kind:"cardstand",turn,x:7,z:3,display:["demo"]};
    const path=aisle([item],{x:0,z:0});
    expect(path[1]).toEqual(offset(item,0,1));
    expect(browseAt(path,1000)).toMatchObject(path[1]);
  }
});
it("remembers dialogue choices and unlocks the ending only for all three friendships",()=>{
  const data={guests:3,bonds:{pax:"aaa",ivy:"bbb",nova:"ab"}};
  const {rerender}=render(<MarketFinale data={data}/>);
  expect(screen.queryByText(/last lantern/i)).toBeNull();
  data.bonds.nova="aba";
  rerender(<MarketFinale data={data}/>);
  expect(screen.getByText(/9\/9/)).toBeVisible();
  for(const who of neighbors){
    expect(friendship(data,who).memories).toHaveLength(3);
    rerender(<Conversation who={who} busy={false} data={data} task={vi.fn()}/>);
    expect(screen.queryByRole("button")).toBeNull();
  }
  cleanup();
});
