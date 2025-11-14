
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    './node_modules/@heroui/**/*.{js,ts,jsx,tsx}',

    // Or if using `src` directory:
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Define a custom font family that you can use with classes like `font-header`
      fontFamily: {
        header: ["Parisienne", "cursive"],
        body: ["Open Sans", "sans-serif"],
      },
      // Here you can extend Tailwind's default colors with the custom ones you defined.
      colors: {
        'bg-mint': '#E0FFF0',
        'blush': '#FFE4E1',
        'cream': '#FFF5E1',
        'chocolate': '#9C634F',
        'meat_brown': '#e7bb2c',
        'columbia_blue': '#c5eae4',
        
        // This is a powerful technique: link Tailwind's colors to your CSS variables
        // This allows the `bg-background`, `text-background`, etc., classes to
        // dynamically change with your `:root` and `@media (prefers-color-scheme: dark)` rules.
        'background': 'var(--background)',
        'foreground': 'var(--foreground)',
      },
    },
  },
  plugins: [],
}