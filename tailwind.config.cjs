/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme");
module.exports = {
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
	darkMode: "class", // allows toggling dark mode manually
	theme: {
		extend: {
			fontFamily: {
				sans: [
					'"Plus Jakarta Sans Variable"',
					'"Noto Sans SC Variable"',
					'"PingFang SC"',
					'"Hiragino Sans GB"',
					'"Microsoft YaHei"',
					...defaultTheme.fontFamily.sans,
				],
				display: ["var(--font-display)"],
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
