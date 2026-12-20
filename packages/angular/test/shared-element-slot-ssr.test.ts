// @vitest-environment node
import { Component } from "@angular/core"
import { expect, test } from "vitest"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../src/menu"
import { Toolbar, ToolbarButton } from "../src/toolbar"
import { render, tagWith } from "./render"

@Component({
  selector: "test-root",
  imports: [Menu, MenuContent, MenuItem, MenuTrigger, Toolbar, ToolbarButton],
  template: `
    <div uiToolbar aria-label="Document">
      <ng-container uiMenu>
        <button uiMenuTrigger uiToolbarButton>Share</button>
        <div *uiMenuContent>
          <div uiMenuItem value="email">Email</div>
        </div>
      </ng-container>
    </div>
  `,
})
class ToolbarMenu {}

test("the server renders a menu trigger that's a toolbar button with the menu trigger's data-slot", async () => {
  const html = await render(ToolbarMenu)
  expect(tagWith(html, "Share")).toContain('data-slot="menu-trigger"')
})
