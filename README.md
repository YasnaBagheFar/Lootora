# Lootora

A demo shop for gaming gear: find, compare and order headsets, mice, keyboards and controllers.

It is a React app made with Vite, Tailwind CSS and the [shadcn/ui](https://ui.shadcn.com/) design system. The screens follow the user flow and the service blueprint in the Lootora Figma file.

## Run it on your computer

You need [Node.js](https://nodejs.org/). In this folder, run `npm install` once, then `npm run dev`, and open the address it prints.

## Change things

- Products and prices: `src/data/products.json`
- News: `src/data/news.json`
- All other text: `src/i18n/en.json`
- Colors: the theme variables in `src/index.css` (`:root` is light, `.dark` is dark)
- Shipping price, discount codes and delivery times: the top of `src/lib/shop.ts`

## Live page

`npm run build` writes the finished site to `docs`. GitHub Pages can publish the `docs` folder of the `main` branch.
