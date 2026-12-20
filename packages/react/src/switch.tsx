import {
  switchPrimitive,
  type SwitchOptions,
  type SwitchState,
} from "@ui-sdk/core/switch"
import {
  controlRender,
  useFieldControl,
  withTabIndex,
  type ButtonControlProps,
} from "./field-context"
import { createParts, usePart } from "./use-primitive"

const parts = createParts(switchPrimitive, { root: "button", thumb: "span" })

// The hidden native input that takes part in the form.
function SwitchInput() {
  return usePart(switchPrimitive, "input", {}, {}, "input")
}

/**
 * A control that turns a setting on or off, with the hidden native input that takes part in the form.
 * @stable
 */
function Switch({
  disabled,
  name,
  render,
  hiddenInput,
  tabIndex,
  ...props
}: SwitchOptions &
  ButtonControlProps<SwitchState> & {
    /**
     * Whether to render the hidden native input. By default it renders only
     * when the switch takes part in a form (with `name`, `required` or `form`)
     * or has a custom `render`. Set `true` for a nameless switch that still
     * needs native `change` events or a form reset.
     */
    hiddenInput?: boolean
  }) {
  const field = useFieldControl()
  const formName = name ?? field?.name
  // bm-ui-sdk: the hidden input costs more than half of a switch's mount, so
  // it renders only when the switch takes part in a form.
  const withInput =
    hiddenInput ??
    (formName !== undefined ||
      !!props.required ||
      props.form !== undefined ||
      // A custom element may not be labelable: a label then reaches the input.
      render !== undefined)
  return (
    <parts.Root
      {...props}
      disabled={disabled || field?.disabled}
      name={formName}
      render={controlRender(
        field,
        "button",
        withTabIndex("button", render, tabIndex),
        withInput ? <SwitchInput /> : undefined
      )}
    />
  )
}

/**
 * The thumb that slides along the switch as it turns on or off.
 * @stable
 */
const SwitchThumb = parts.Thumb

export { createSwitchController } from "@ui-sdk/core/switch"
export type {
  SwitchApi,
  SwitchCheckedChangeReason,
  SwitchController,
  SwitchOptions,
  SwitchPrimitive,
  SwitchState,
  SwitchThumbState,
} from "@ui-sdk/core/switch"

export { Switch, SwitchThumb }
