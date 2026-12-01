<script lang="ts">
import { DARK_MODE, DEFAULT_THEME, LIGHT_MODE } from "@constants/constants.ts";
import Icon from "@iconify/svelte";
import { getStoredTheme, setTheme } from "@utils/setting-utils.ts";
import { onMount } from "svelte";
import type { LIGHT_DARK_MODE } from "@/types/config.ts";

let { id = "scheme-switch" }: { id?: string } = $props();
let mode: LIGHT_DARK_MODE = $state(DEFAULT_THEME);
onMount(() => {
	mode = getStoredTheme();
});

function toggleTheme() {
	mode = mode === DARK_MODE ? LIGHT_MODE : DARK_MODE;
	setTheme(mode);
}
</script>

<button
    {id}
    type="button"
    class="btn-plain scale-animation rounded-lg h-11 w-11 active:scale-90"
    aria-label={mode === DARK_MODE ? "切换到亮色" : "切换到暗色"}
    title={mode === DARK_MODE ? "切换到亮色" : "切换到暗色"}
    onclick={toggleTheme}
>
    <Icon
        icon={mode === DARK_MODE ? "material-symbols:wb-sunny-outline-rounded" : "material-symbols:dark-mode-outline-rounded"}
        class="text-[1.25rem]"
    />
</button>
