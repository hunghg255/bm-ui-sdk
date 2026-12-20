// @vitest-environment jsdom
import { Component } from "@angular/core"
import { expect, test } from "vitest"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../src/menu"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"
import { Toolbar, ToolbarButton } from "../src/toolbar"
import { Tooltip, TooltipContent, TooltipTrigger } from "../src/tooltip"
import { mount } from "./mount"

@Component({
  selector: "test-root",
  imports: [Menu, MenuContent, MenuItem, MenuTrigger, Toolbar, ToolbarButton],
  template: `
    <div uiToolbar aria-label="Document">
      <ng-container uiMenu>
        <button id="share" uiMenuTrigger uiToolbarButton>Share</button>
        <div *uiMenuContent>
          <div uiMenuItem value="email">Email</div>
        </div>
      </ng-container>
    </div>
  `,
})
class ToolbarMenu {}

@Component({
  selector: "test-root",
  imports: [
    Popover,
    PopoverContent,
    PopoverTrigger,
    Tooltip,
    TooltipContent,
    TooltipTrigger,
  ],
  template: `
    <ng-container uiPopover>
      <ng-container uiTooltip>
        <button id="details" uiTooltipTrigger uiPopoverTrigger>Details</button>
        <span uiTooltipContent>More about it</span>
      </ng-container>
      <div *uiPopoverContent>Details</div>
    </ng-container>
  `,
})
class TooltipPopover {}

test("a menu trigger that's a toolbar button keeps the menu trigger's data-slot", async () => {
  const { host, settle } = await mount(ToolbarMenu)
  const button = host.querySelector<HTMLButtonElement>("#share")!
  expect(button.dataset.slot).toBe("menu-trigger")
  button.click()
  await settle()
  expect(button.getAttribute("aria-expanded")).toBe("true")
  expect(button.dataset.slot).toBe("menu-trigger")
  button.click()
  await settle()
  expect(button.getAttribute("aria-expanded")).toBe("false")
  expect(button.dataset.slot).toBe("menu-trigger")
})

test("a popover trigger that's a tooltip trigger keeps the popover trigger's data-slot", async () => {
  const { host, settle } = await mount(TooltipPopover)
  const button = host.querySelector<HTMLButtonElement>("#details")!
  expect(button.dataset.slot).toBe("popover-trigger")
  button.click()
  await settle()
  expect(button.dataset.slot).toBe("popover-trigger")
})
