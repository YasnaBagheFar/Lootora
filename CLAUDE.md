# Design system

All user interface work in this project uses [shadcn/ui](https://ui.shadcn.com/) by default, even when a request does not mention it.

- Build screens from the components in `src/components/ui`. Look there before writing any new interface element.
- If a component is missing, add it with the official CLI (`npx shadcn@latest add <name>`). Do not copy it by hand or bring in another component library.
- Check the current docs at https://ui.shadcn.com/docs before using a component, since its API may have changed.
- Put shared app parts in `src/components/app` and screens in `src/pages`.

# The app

- Lootora is a demo shop. The plan is the Figma file "Lootora": the page "Service Design" has the flows (find a product, checkout, tracking, feedback) and "Page 1" has the wireframes. The dark look comes from Yasna's Lovable version.
- It has to work for a casual gamer who gets lost in options and technical words. Explain every spec in simple words (`specs` in `src/i18n/en.json`).
- There is no server. The basket, orders, addresses and comments are saved only in the browser (`src/lib/store.ts`), and "Exit" in the profile deletes them.
- Never ask for a password or a card number. Payment is a demo with a success and a failure path, and the screens say so.
- Product facts, prices and ratings come from the Digikala page linked in each product. Never invent a spec: leave it out, and the compare page shows "Not listed". Update the "checked on" date when you check them again.
- `src/data/products.json` is made by `scripts/build_products.py`. Do not edit it by hand: change `src/data/checked.json` or the script. The script only uses facts from the product title, and leaves out gift cards and things that are not for gaming.
- Read only the public Digikala pages that their robots.txt allows, and do not go around a block.
- Never write made-up comments or ratings. The only comments shown are the ones people write in the app.
- Product photos load from Digikala. Do not copy them into the project without permission from the owner.
- All text is in `src/i18n/en.json`, except products and news in `src/data`. Never write it into components.
- Every page has to work on a phone first, then on a desktop.

# Colors

- Every color lives in the theme variables in `src/index.css` (light and dark). Use the theme classes, such as `bg-background` and `text-primary`.
- Never write hex, rgb or oklch values, or Tailwind palette classes such as `bg-blue-500`, in components.

# Changes and publishing

- Work on a branch and open a pull request into `main`. Keep GitHub and the local copy the same.
- When a change Yasna asked for is finished and checked, merge its pull request without asking again, then update `main` in the local copy.
- When Yasna asks to see the result, get the latest `main`, run `npm run dev`, check that the page loads, and give the localhost address. Leave it running.
- Use simple words with Yasna.
- Before each commit that changes the app, run `npm run lint` and `npm run build`, and commit the updated `docs` folder.
- If `docs` has a merge conflict, run `npm run build` again instead of editing it by hand.
