# Dragon Pub Receipt Desk — සිංහල Setup Guide

## අවශ්‍ය දේ
- Node.js 22.12 හෝ ඊට ඉහළ
- Git
- GitHub සහ Vercel accounts

## Windows PC එකේ run කිරීම
1. ZIP එක extract කරන්න.
2. `dragon-pub-receipt` folder එකේ PowerShell open කරන්න.
3. `npm install` run කරන්න.
4. `npm test` run කරන්න.
5. `npm run build` run කරන්න.
6. `npm run dev` run කර Vite පෙන්වන local address එක Chrome එකෙන් open කරන්න.

`npm run dev` මඟින් React/Vite frontend එක සහ local Node/Express API එක දෙකම ආරම්භ වේ.

## GitHub repository එක update කිරීම
මෙම project එක ඔබගේ දැනටමත් භාවිත කරන repository එකට push කරන්න:

`https://github.com/ssvpn756-rgb/dragon-pub-receipt-mobile-bluetooth.git`

දැනටමත් GitHub remote එක connect කරලා තිබේ නම්:

```powershell
git add .
git commit -m "Update Dragon Pub receipt layout"
git push origin main
```

පළමු වතාවට repository එක connect කරනවා නම් පමණක්:

```powershell
git init
git branch -M main
git remote add origin https://github.com/ssvpn756-rgb/dragon-pub-receipt-mobile-bluetooth.git
git add .
git commit -m "Initial Dragon Pub Receipt System"
git push -u origin main
```

## Vercel CI/CD
1. Vercel Dashboard → Add New → Project.
2. `ssvpn756-rgb/dragon-pub-receipt-mobile-bluetooth` repository එක Import කරන්න.
3. Framework Preset `Vite` තෝරන්න.
4. Root Directory `./`, Build Command `npm run build`, Output Directory `dist`, Install Command `npm install` ලෙස තබන්න.
5. Environment Variables අවශ්‍ය නැත.
6. Deploy කරන්න.

GitHub Actions workflow එක `.github/workflows/ci.yml` හරහා push සහ pull request වලදී tests සහ production build පරීක්ෂා කරයි. Vercel Git integration එක `main` branch එකට push කළ විට Production Deployment එකක් සිදු කරයි.

## Receipt layout
- Heading එක පේළි තුනකින් පෙන්වයි: Dragon Pub / Chinese / Restaurant.
- Receipt එකේ සියලුම text සඳහා Fontsource මගින් locally bundle කරන Roboto Condensed webfont භාවිත වේ. Android, Browser Print සහ Bluetooth Bitmap තුනේම එකම font family එක භාවිත වේ.
- Heading සහ address අතර ඉඩක් ඇත. Receipt No, Date, User සහ Order No rows අතර line spacing ඇත.
- Order No, items section, Items count, TOTAL සහ payments අතර සිහින් continuous horizontal rules යොදයි.
- එක් එක් product එකකට වෙන වෙනම separator line එකක් නොයොදයි.
- TOTAL label සහ amount එකම පේළියේ පෙන්වයි.
- Cash, Paid amount සහ Change rows පෙන්වයි. Change = Cash − Total; negative change 0 ලෙස පෙන්වයි.
- Receipt එක 58mm thermal paper සඳහා සකස් කර ඇත.

## Mobile භාවිතය
1. **Details** tab එකෙන් restaurant details, receipt number, date/time, order number, products, quantity, price සහ payment fields ඇතුළත් කරන්න.
2. පහළ fixed **Generate receipt preview** button එක භාවිත කරන්න.
3. Generate වූ පසු **Preview** tab එකට යයි.
4. Preview එකෙන් **Edit**, **Print**, හෝ **BT Print** තෝරන්න.
5. Mobile inputs සඳහා විශාල touch area සහ 16px input font භාවිත වේ.

## 58mm Browser printing
- Print dialog එකේ 58mm paper/roll තෝරන්න.
- Scale 100% / Actual Size කරන්න.
- Margins අවම කරන්න; browser headers/footers off කරන්න.
- Printer driver එකේ printable width අනුව edge clipping තිබේද test print එකකින් බලන්න.

## Bluetooth / ESC-POS printing
- HTTPS ඇති Android Chrome භාවිත කරන්න.
- Preview screen එකේ Bluetooth print තෝරා printer එක select කරන්න.
- BLE service UUID: `000018f0-0000-1000-8000-00805f9b34fb`.
- BLE characteristic UUID: `00002af1-0000-1000-8000-00805f9b34fb`.
- Preview එක html2canvas මඟින් bitmap කර 384-dot ESC/POS raster image ලෙස යවයි. එම නිසා preview එකේ font, boldness, spacing සහ lines Bluetooth print එකටත් සමානව යැවීමට උත්සාහ කරයි.
- Printer එක BLE GATT සහ අදාළ UUIDs support කළ යුතුයි. Classic Bluetooth SPP-only printers සඳහා Web Bluetooth ක්‍රමය නොගැළපේ.
- Printer model එක අනුව raster command support සහ 384-dot width පරීක්ෂා කර physical test print එකක් ගන්න.
- iPhone Safari හි Web Bluetooth සහාය නොමැති නිසා direct BT print සඳහා Android Chrome භාවිත කරන්න.

## සීමාවන්
- Receipt data database එකක save නොවේ.
- Receipt number automatic sequence එකක් නොවේ; form එකෙන් user වෙනස් කරයි.
- Browser Bluetooth support සහ printer BLE protocol එක device/model අනුව වෙනස් විය හැක.
- මෙම ZIP එකේ dependency lock file එකක් ඇතුළත් කර නැත. පළමුව `npm install` ධාවනය කළ විට ඔබගේ PC එකේ `package-lock.json` නිර්මාණය/යාවත්කාලීන වේ.


## Receipt heading font (v1.3.3)

බිලේ පේළි තුනක heading එකට URW Bookman L මත පදනම් වූ TeX Gyre Bonum Bold font එක යොදා ඇත. ඔබට Bookman font file එකක් ලබාදීමට අවශ්‍ය නැහැ; CDN එකෙන් load වෙනවා. Bluetooth bitmap එක සකස් කිරීමට පෙර font එක load වී අවසන් වනතුරු system එක රැඳී සිටිනවා. මේ font එක load කිරීමට internet සම්බන්ධතාවය අවශ්‍යයි. වැඩි විස්තර `FONT-NOTICE.md` තුළ ඇත.


## Receipt spacing update (1.3.4)
- Receipt No., date/time, user, and order number rows now have slightly more vertical spacing (`line-height: 1.55`).
- Gap between the telephone number and the Receipt No. block is reduced slightly (`margin-top: 15px`).


## Receipt spacing and typography update (1.3.5)
- `Dragon Pub / Chinese / Restaurant` heading remains unchanged.
- Reduce the gap between Restaurant and the first address line.
- Reduce the gap between the phone number and Receipt No.
- Reduce the gaps from Order No. to the first item, from the item amount to Items count, from Items count to TOTAL, and from TOTAL to Cash.
- Increase receipt body text from 13px to 13.5px, excluding the brand heading.
- Increase TOTAL from 14px to 15px.
- Changes apply to the shared receipt preview, browser print, and Bluetooth bitmap rendering.


## Version 1.3.6 — TOTAL, print speed, Fun Print mini printer
- TOTAL font size is increased by 1px only (15px → 16px). Other receipt fonts are unchanged.
- Standard ESC/POS BLE transfer changed from 15-byte packets + 50ms wait to 20-byte packets and 8ms pacing for write-without-response. Write-with-response is already acknowledged by BLE and does not add an artificial delay.
- Added **Save for Fun Print**. This creates a 384-dot PNG from the exact receipt preview and shares it to the Android share sheet when supported; otherwise it downloads the PNG. In Fun Print / Funny Print, open Picture/Photo, choose the downloaded image, preview and print.
- Important: LX-D02 / BH-01 devices are documented as a Funny-LX proprietary protocol family, not generic ESC/POS. Do not use the ESC/POS Bluetooth button for LX-D02. Use the Fun Print image export route unless the device firmware is confirmed ESC/POS-compatible. A third-party community implementation reports LX-D02 support, but this web app does not yet implement its authorization/transport protocol.
- The mini-printer app's import and paper settings may require choosing the image size/contrast in the companion app. Run a small test print first.
