<script lang="ts">
  import { Input } from "../../src/input"

  let value = $state("")

  export function shown() {
    return value
  }
</script>

<Input aria-label="Name" bind:value>
  {#snippet render({ props })}<input {...props} />{/snippet}
</Input>
