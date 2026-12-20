<script lang="ts">
  import { Combobox, ComboboxInput } from "../../src/combobox"
</script>

<Combobox
  items={[
    { value: "next", label: "Next.js" },
    { value: "nuxt", label: "Nuxt" },
  ]}
>
  <ComboboxInput aria-label="Framework" placeholder="Select a framework" />
</Combobox>
