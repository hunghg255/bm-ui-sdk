<script lang="ts">
  import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../src/menu"
</script>

<Menu defaultOpen>
  <MenuTrigger>Actions</MenuTrigger>
  <MenuContent>
    <MenuItem value="delete" shortcut="Backspace">Delete</MenuItem>
  </MenuContent>
</Menu>
