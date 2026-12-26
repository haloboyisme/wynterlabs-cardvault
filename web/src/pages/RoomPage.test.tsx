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
