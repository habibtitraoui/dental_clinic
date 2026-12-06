# PureSmile Dental Studio — tutorial plan

## Scope and approach

PureSmile is a French-language, single-page static site (`index.html`, `styles.css`, `script.js` and six local images in `assets/`). There are no separate application routes, accounts, admin area, database or backend in this checkout. The recording will use slow scrolling, a visible cursor and 1.5–2-second pauses; no reference video was supplied.

## Numbered recording checklist

1. [ ] **Home and navigation:** preloader, top bar and hours, logo, desktop navigation and booking button; hero, gallery and booking links, animated badge and particles, service ticker, animated statistics, scroll progress and header behavior.
2. [ ] **Services:** inspect all six cards — blanchiment, orthodontie, implants, facettes, gencives and pédiatrie. Open each detail modal to show description, benefits, price and duration; demonstrate closing and booking with a preselected service.
3. [ ] **Clinic experience:** show the clinic image, care commitments and booking link.
4. [ ] **Smile diagnostic quiz:** show all three questions, back navigation, result and its price/duration, service details, booking with preselection and restart.
5. [ ] **Patient journey:** show the four stages from consultation through follow-up and guarantee.
6. [ ] **Before/after gallery:** show all three cases and operate the comparison sliders by pointer and keyboard.
7. [ ] **Doctors:** show Dr Leila Mansouri, Dr Karim Bouras and Dr Sara Amrani; open and close each profile and demonstrate booking from a profile.
8. [ ] **Pricing:** show pricing, consultation, installment and certification information; open treatment details from the price list and show its booking link.
9. [ ] **Testimonials:** show the carousel, previous/next buttons and dots, automatic cycling and hover/focus pause; demonstrate touch swipe in the mobile recording if practical.
10. [ ] **FAQ:** open and close each of the six answers, including the single-open accordion behavior; show the contact link without placing a call.
11. [ ] **Reservation:** demonstrate required-field validation, fictional contact details, service selection, date selection, Sunday closure and unavailable slots, selecting an available slot, step navigation, recap, confirmation and reset. The slot statuses are simulated deterministically in JavaScript, and confirmation is client-side only: no appointment is sent or persisted. Make this clear in the tutorial/README.
12. [ ] **Footer and floating actions:** show contact details, opening hours, social links, footer section links, WhatsApp control and return-to-top; do not initiate calls, messages or external contact. The legal and privacy links currently point to `#`, not separate pages.
13. [ ] **Mobile:** use a separate mobile viewport to show the responsive layout, menu open/close and section navigation, plus the fixed call, WhatsApp and appointment actions. Demonstrate the appointment link without triggering external contact.

## Preparation and delivery after approval

- Serve the existing files locally; no database, seed or production build is applicable. Use fictional details only, and do not modify production code or real environment files.
- Check the external Tailwind browser CDN, Google Fonts and Font Awesome resources. They may be blocked by the environment's outbound-host restrictions; report the visual impact and seek approval before any workaround that modifies the application.
- Record desktop at 1372×880 and 100% zoom with a visible injected cursor and smooth scrolling; record mobile separately. Wait for assets and avoid loading flashes where practical.
- Produce a full H.264/yuv420p/30 fps MP4, feature clips, the Playwright specification, this plan and a README under `tutorial/`. Document any unavailable or unshown features and explain the simulated reservation behavior.

**Status:** Discovery only. No environment preparation, server, package installation or recording has been started. Awaiting approval.
