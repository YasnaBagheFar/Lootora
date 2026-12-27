# Lootora

A demo shop for gaming gear: find, compare and order gaming gear, from headsets and games to laptops and consoles.

It is a React app made with Vite, Tailwind CSS and the [shadcn/ui](https://ui.shadcn.com/) design system. The screens follow the user flow and the service blueprint in the Lootora Figma file.

## Run it on your computer

You need [Node.js](https://nodejs.org/). In this folder, run `npm install` once, then `npm run dev`, and open the address it prints.

## Change things

- Products and prices: `src/data/products.json`. A script writes this file, see below
- Products with specs checked by hand: `src/data/checked.json`
- News: `src/data/news.json`
- All other text: `src/i18n/en.json`
- Colors: the theme variables in `src/index.css` (`:root` is light, `.dark` is dark)
- Shipping price, discount codes and delivery times: the top of `src/lib/shop.ts`

## Update the products

The products are the ones in stock on Digikala's public category pages on the "checked on" date in the app. They do not update by themselves. Save the category pages again as JSON files in one folder, then run `python3 scripts/build_products.py FOLDER`. The top of the script explains the file format. After that, change the date in `src/i18n/en.json` and check the prices in `src/data/news.json`.

## Live page

`npm run build` writes the finished site to `docs`. GitHub Pages can publish the `docs` folder of the `main` branch.
