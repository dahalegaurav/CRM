CREATIVE MARATHI GIRL — PREMIUM FLIPBOOK STARTER

RUN LOCALLY (XAMPP)
1. Copy the complete 'creative-marathi-flipbook' folder into C:\xampp\htdocs\
2. Start Apache in XAMPP Control Panel.
3. Open: http://localhost/creative-marathi-flipbook/
4. Keep an internet connection active for the page-flip library, Google Fonts and temporary remote photo placeholders.

FILES
- index.html : 18 editable catalogue pages and page content
- style.css  : luxury theme and mobile-first responsive styling
- script.js  : StPageFlip 3D page-turn engine, touch/drag gestures, page controls, keyboard and reader fullscreen

REPLACING PLACEHOLDER PHOTOS
- Create/use your own files inside assets/ (example: assets/baby-casting-01.jpg).
- In index.html, replace each temporary images.unsplash.com URL with the local path, e.g. assets/baby-casting-01.jpg.
- For CSS background images (cover), replace the URL inside the background-image style.
- Use high-resolution photos; keep important subjects near the centre so they crop well on mobile.

IMPORTANT
The current catalogue uses temporary remote Unsplash image URLs, not scraped Google images. Replace them with your own business photos before publishing. The WhatsApp number on the back cover is a placeholder: replace 91XXXXXXXXXX with your country code and business number (digits only).

The flipbook uses StPageFlip via jsDelivr CDN. Internet access is required unless you download and host the library locally.

ANIMATION NOTES
- The catalogue is a real interactive page-flip book powered by StPageFlip, not a slideshow.
- On phones it switches to a single-page portrait book; on wider screens it uses a two-page spread.
- Drag a page corner or swipe horizontally to turn pages. The arrows also animate the page turn.
- Keep internet access enabled while using the CDN-hosted page-flip library.

PREMIUM INTERACTIVE FEATURES (v3)
- Product search across the featured casting collections.
- Product enquiry buttons open WhatsApp with a prefilled product-specific message.
- Click catalogue photographs to open an enlarged image viewer.
- Page thumbnail navigation with direct page jumps.
- Save/favourite product frames; saved list persists in this browser using localStorage.
- Share the current page using the device share sheet, or copy a deep link with ?page=N.
- Frame customisation preview for name, date and finish; preview is illustrative only.
- Local analytics for visits, page views, shares and WhatsApp enquiry clicks.

BEFORE PUBLISHING
1. In script.js, replace WHATSAPP_NUMBER = '91XXXXXXXXXX' with the real business number (digits only, including country code).
2. Replace all stock photo URLs with your own approved casting photographs.
3. Analytics and favourites are currently device/browser-local. For a shared dashboard across visitors and devices, integrate a backend/database and analytics endpoint.
4. The customisation preview is a visual sample, not a production quote or exact render of a finished casting.
5. Test WhatsApp links, share behaviour, page-turn gestures and layout on actual Android and iPhone devices before launch.
