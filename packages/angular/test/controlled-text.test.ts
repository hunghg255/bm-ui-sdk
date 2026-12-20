// @vitest-environment jsdom
import { Component, signal } from "@angular/core"
import { expect, test } from "vitest"
import { Input } from "../src/input"
import { PasswordInput, PasswordInputControl } from "../src/password-input"
import { Textarea } from "../src/textarea"
import { mount } from "./mount"

@Component({
  selector: "test-root",
  imports: [Input, PasswordInput, PasswordInputControl, Textarea],
  template: `
    <input uiInput id="code" [value]="text()" (valueChange)="take($event)" />
    <textarea
      uiTextarea
      id="note"
      [value]="text()"
      (valueChange)="take($event)"
    ></textarea>
    <div uiPasswordInput [value]="text()" (valueChange)="take($event)">
      <input uiPasswordInputControl id="pin" />
    </div>
  `,
})
class Short {
  readonly text = signal("abc")

  take(next: string) {
    if (next.length <= 3) {
      this.text.set(next)
    }
  }
}

test("a controlled text field keeps the text its parent kept", async () => {
  const { host, instance, settle } = await mount(Short)
  for (const id of ["code", "note", "pin"]) {
    const field = host.querySelector<HTMLInputElement>(`#${id}`)!
    field.value = "abcd"
    field.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
    expect(instance.text()).toBe("abc")
    expect(field.value, id).toBe("abc")
  }
})
