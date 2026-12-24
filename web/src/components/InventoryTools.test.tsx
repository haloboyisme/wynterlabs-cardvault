import {expect,it} from "vitest";
import {gain,triggered} from "./InventoryTools";
it("counts copies and keeps unknown costs and missing prices out of gains",()=>{
  expect(gain({price:125,cost:150,qty:3})).toBe(-75);
  expect(gain({price:125,cost:0,qty:3})).toBe(375);
  expect(gain({price:null,cost:100,qty:3})).toBeNull();
  expect(gain({price:100,cost:null,qty:3})).toBeNull();
});
it("checks both inclusive thresholds and ignores unset rules",()=>{
  expect(triggered({price:100,target:100,direction:"above"})).toBe(true);
  expect(triggered({price:10,target:100,direction:"below"})).toBe(true);
  expect(triggered({price:null,target:100,direction:"below"})).toBe(false);
  expect(triggered({price:100,target:null,direction:"above"})).toBe(false);
});
