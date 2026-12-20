<script lang="ts">
  import { NumberInput, NumberInputControl } from "../../src/number-input"
  import { OTPInput, OTPInputSlot } from "../../src/otp-input"

  let { readOnly = false }: { readOnly?: boolean } = $props()
</script>

<OTPInput maxLength={4} aria-label="Code" {readOnly}>
  {#each [0, 1, 2, 3] as i (i)}<OTPInputSlot index={i} />{/each}
</OTPInput>
<NumberInput aria-label="Amount" {readOnly}>
  <NumberInputControl />
</NumberInput>
