# NOVA — Sound, sculpted

A storefront demo built with plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

**[Live site](https://mohamed68-code.github.io/nova-store/)** — open it and scroll.

## What's in it

- **Scroll-driven product story.** A sticky section pins the product while three feature panels swap in as you scroll, with a progress rail that fills with your position.
- **Pinned horizontal rail.** The collection scrolls sideways while the page scrolls down, then releases. On phones it falls back to a native swipe rail with snap points.
- **Parallax craft band.** The background image moves at a different rate from the text.
- **Product grid with real state.** Finish swatches swap the product photo, "Add to bag" feeds a working cart drawer with quantities, line totals and a subtotal.
- **Counters, reveals, a ticker, a magnetic hero panel** and a cursor glow, all hand-written.
- **Responsive** from 320px up, with a full-screen mobile menu.
- **Reduced motion respected.** Everything degrades to a static, readable page when the visitor asks for it.

## Structure

```
index.html          markup and copy
assets/styles.css   all styling, design tokens at the top
assets/app.js       scroll engine, cart, menu, reveals
assets/img/         product and scene photography
```

## Run it locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser.

## Notes

NOVA is a fictional brand; the products, prices and specifications are invented for the demo. The product photography is AI-generated for the same reason. Checkout is intentionally not connected, and the newsletter form says so instead of pretending to send.

Designed and built by [Mohamed Esam](https://github.com/mohamed68-code).
