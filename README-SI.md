# Dragon Pub Receipt Desk — සිංහල Setup Guide

## අවශ්‍ය දේ
- Node.js 22.12 හෝ ඊට ඉහළ (Node.js 24 LTS ද භාවිත කළ හැක)
- Git
- GitHub account සහ Vercel account

## Windows PC එකේ run කිරීම
1. ZIP එක extract කරන්න.
2. `dragon-pub-receipt` folder එකට Command Prompt / PowerShell එකෙන් යන්න.
3. `npm install` run කරන්න.
4. `npm run dev` run කරන්න.
5. Vite පෙන්වන local address එක (සාමාන්‍යයෙන් `http://127.0.0.1:5173`) Chrome එකෙන් open කරන්න.

`npm run dev` මඟින් React/Vite frontend එක සහ local Node/Express API එක දෙකම එකවර start වේ.

## GitHub වෙත upload කිරීම
1. GitHub එකේ `dragon-pub-receipt` නමින් empty repository එකක් සාදන්න.
2. project folder එකේ පහත commands run කරන්න. URL එක ඔබගේ GitHub repository URL එකෙන් මාරු කරන්න.

```powershell
git init
git add .
git commit -m "Initial Dragon Pub receipt app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dragon-pub-receipt.git
git push -u origin main
```

## Vercel deploy කිරීම
1. Vercel එකට GitHub account එකෙන් sign in වෙන්න.
2. `Add New` → `Project` තෝරන්න.
3. `dragon-pub-receipt` repository එක import කරන්න.
4. Framework `Vite`, Build Command `npm run build`, Output Directory `dist` බව තහවුරු කරන්න.
5. `Deploy` click කරන්න.

ඊළඟට `main` branch එකට push කරන සෑම විටම Vercel production deployment එකක් සාදයි. අනෙක් branches සඳහා preview deployment ලැබේ. GitHub Actions workflow එක build check එකත් ධාවනය කරයි.

## 58mm printer setup
- Windows තුළ printer driver install/pair කර තිබිය යුතුයි.
- App එකේ `Generate receipt preview` → `Print receipt` click කරන්න.
- Print dialog එකේ ඔබගේ thermal printer එක තෝරන්න.
- Printer Preferences වල paper size/roll width 58mm කරන්න; margins අවම කරන්න; scale 100% / Actual size කරන්න; browser headers/footers off කරන්න.
- පළමුව test print එකක් ගෙන paper එකේ දකුණු පැත්ත කැපෙනවාද බලන්න.

### Direct Bluetooth / ESC-POS printing
- Preview screen එකේ **BT Print** තෝරන්න. Chrome Bluetooth device chooser එක පෙන්වූ විට printer එක තෝරන්න.
- මෙය ඔබ ලබාදුන් FAB HTML එකේ භාවිත වූ BLE GATT UUID දෙකම භාවිත කරයි: service `000018f0-0000-1000-8000-00805f9b34fb`, characteristic `00002af1-0000-1000-8000-00805f9b34fb`.
- ESC/POS output එක 58mm roll එකකට ගැළපෙන 32-column layout එකක් සහිතයි. BLE data එක 15-byte chunks ලෙස යවයි; මෙය FAB code එකේ භාවිත කළ packet sizing එකට සමානයි.
- Direct Web Bluetooth සඳහා HTTPS අවශ්‍යයි. Vercel deployment එක HTTPS භාවිත කරයි. Android phone එකක Chrome browser එකෙන් පරීක්ෂා කරන්න. iPhone Safari Web Bluetooth සඳහා සහාය නොදක්වන නිසා එහි **BT Print** ක්‍රියා නොකරයි.
- Printer එක BLE GATT සේවාව සහ ඉහත UUIDs expose කළ යුතුයි. Classic Bluetooth SPP පමණක් ඇති printer එකකට මෙම browser method එකෙන් සම්බන්ධ විය නොහැක.
- ඔබගේ FAB HTML එකෙන් දැනට වැඩ කරන එම Android phone/printer එකම යොදා පළමුව test print එකක් ගන්න. Bluetooth chooser එකේ printer එක නොපෙනේ නම්, printer firmware/service UUID වෙනස් විය හැක.
- Thermal printer එක කළු/සුදු පමණක් මුද්‍රණය කරන නිසා receipt preview එකේ ලා අළු line එක Bluetooth output එකේ spaced dashed separator එකක් ලෙස පෙන්වයි; paper print එකේ අළු opacity එකක් සැබෑ ලෙස යැවිය නොහැක.

**Browser Print** button එක තවමත් Android/Windows system print dialog එක භාවිත කරයි. Direct **BT Print** button එක Web Bluetooth හරහා ESC/POS data යවයි; දෙක වෙන වෙනම ක්‍රම වේ.

## Mobile භාවිතය සහ receipt layout
මෙම update එකේ mobile screen එක සඳහා වෙනම two-step interface එකක් ඇත:
1. **Details** tab එකෙන් restaurant details, receipt number, date/time, order number, products, quantity, price සහ payment fields ඇතුළත් කරන්න.
2. Screen එකේ පහළ fixed **Generate receipt preview** button එක ඕනෑම වෙලාවක භාවිත කළ හැක. දිග form එකේ අගට scroll වීමට අවශ්‍ය නැත.
3. Generate කිරීම සාර්ථක වූ විට app එක **Preview** tab එකට මාරු වේ.
4. Preview screen එකේ පහළ fixed buttons මඟින් **Edit**, **Print**, හෝ **BT Print** තෝරන්න. නැවත edit කළ විට preview එක අහෝසි වන නිසා වෙනස්කම් පසු නැවත Generate කරන්න.
5. Mobile fields සඳහා 16px input text සහ අවම 52px touch height භාවිත කර ඇත. Form එක phone screen එකක single-column ලෙස පෙන්වයි; Unit price සහ Quantity එකම පේළියේ පෙන්වයි.

Receipt preview/print එක 58mm පළලට සකස් කර ඇත. Heading එක පේළි 3කින් පෙන්වයි: Dragon Pub / Chinese / Restaurant. Restaurant heading lines 1, 2, 3 වෙන වෙනම වෙනස් කළ හැක. Address එක textarea එකේ පේළියකට එකක් ලෙස ඇතුළත් කරන්න.

Receipt print කරන විට browser/system print settings වල paper width 58mm, scale 100% සහ headers/footers off කර පළමුව test print එකක් ගන්න.

**සටහන:** Receipt data database එකක save නොවේ. මෙම version එකේ receipt fields form එකෙන් වෙනස් කළ හැකි අතර print preview එකෙන් මුද්‍රණයට පෙර පරීක්ෂා කළ හැක.
