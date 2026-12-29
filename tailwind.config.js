/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Tom de índigo usado no fundo das telas, no topo das tabelas e nas bordas dos cartões
        tint: {
          page: "#f5f6fc",
          head: "#ecedfb",
          text: "#454a7c",
          border: "#dcdff0",
        },
      },
    },
    
  },
  plugins: [],
};
