import {it,expect} from "vitest";
import {swap,delta} from "./CollectorStudio";
it("swaps cards across pages and rejects external drops",()=>{
  const ids = Array.from({length:12},(_,i)=>String(i));
  expect(swap(ids,"0","11")[0]).toBe("11");
  expect(swap(ids,"foreign","0")).toEqual(ids);
  expect(ids[0]).toBe("0");
});
it("requires two observations and preserves price direction",()=>{
  expect(delta([["a",110]])).toBeNull();
  expect(delta([["a",110],["b",0]])).toBe(-110);
  expect(delta([["a",10],["b",110]])).toBe(100);
});
