<div align="center">

# 🎄 Christmas Coupons for Mom 🎄

**A Christmas gift made with love by Emily** ❤️

_Choose a little something whenever you deserve it most._

</div>

---

## 🎁 The gift

A little book of coupons for Mom, wrapped up as a website. Pick a coupon, press **Redeem this coupon**, and Emily takes care of the rest. Every coupon can be used three times.

The number of uses left is remembered by the browser, so it's best to redeem from the same device each time.

## ✨ Add a coupon

Each coupon is a Markdown file in [`src/lib/coupons/`](src/lib/coupons). Use a heading for the title, followed by a description:

```md
# Breakfast in bed

One relaxed morning with a homemade breakfast, served with love.
```

The filename becomes the coupon's ID, and the coupon appears on the site the next time it's built. To retire a coupon for good, delete its file.

## 🛠️ Development

Built with [SvelteKit](https://svelte.dev/docs/kit) and [Tailwind CSS](https://tailwindcss.com). `nix develop` (or direnv) provides Node.

```sh
npm install
npm run dev     # start the dev server
npm run check   # type-check
npm run lint    # check formatting and lint
npm run build   # build the static site into ./build
```

## 🚀 Deploy

The site is prerendered to static files and packaged as this flake's default package:

```sh
nix build   # output in ./result
```

Caddy serves it on `mini`, through the `coupons` input of `nix-config`. To publish a change:

1. Push this repo.
2. In `nix-config`, run `nix flake update coupons`, then commit and push `main`.
