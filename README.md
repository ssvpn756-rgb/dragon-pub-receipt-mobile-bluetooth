# Dragon Pub Receipt Desk

A React + Vite interface with a Node.js API for validating receipt details and rendering a 58mm thermal-paper receipt preview.


## Requirements

- Node.js 22.12 or newer (Node.js 24 LTS is suitable)
- npm (included with Node.js)
- Git (for GitHub and Vercel deployment)

## Run on Windows

1. Extract the project ZIP.
2. Open Command Prompt or PowerShell in the `dragon-pub-receipt` folder.
3. Install dependencies:

   ```powershell
   npm install
   ```

4. Start the React development server and local Node API together:

   ```powershell
   npm run dev
   ```

5. Open the local URL shown by Vite, normally `http://127.0.0.1:5173`.

The React app calls `/api/receipt`. During local development, Vite forwards that endpoint to the Express/Node API at `127.0.0.1:3001`. On Vercel, `api/receipt.js` runs as a Node.js serverless function.

## Build check

```powershell
npm run build
```

The production frontend is generated in `dist/`.

## GitHub + Vercel CI/CD

### 1. Create a GitHub repository

Create an empty repository named `dragon-pub-receipt` on GitHub. Do not add a README or .gitignore there because this project already contains them.

In the project folder, run (replace the URL with your repository URL):

```powershell
git init
git add .
git commit -m "Initial Dragon Pub receipt app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dragon-pub-receipt.git
git push -u origin main
```

The GitHub Actions workflow at `.github/workflows/ci.yml` runs `npm install` and `npm run build` on pushes and pull requests.

### 2. Deploy through Vercel

1. Sign in to Vercel using the same GitHub account.
2. Select **Add New → Project**.
3. Import the `dragon-pub-receipt` repository.
4. Confirm these settings if Vercel asks:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
5. Select **Deploy**.

Vercel detects the root-level `api/receipt.js` function. No database or environment variables are required for this version.

After deployment, Vercel's Git integration creates Preview Deployments for branches and Production Deployments for pushes to the configured production branch (normally `main`). The GitHub Actions workflow is the CI build check; Vercel's Git integration provides the continuous deployment.

## 58mm thermal printer settings

1. Connect or pair the printer with the Windows PC and install its Windows printer driver.
2. Open the deployed or local app in Chrome or Edge.
3. Enter the details and select **Generate receipt preview**.
4. Select **Print receipt**.
5. In the print dialog, select the thermal printer.
6. In the printer's **Printing Preferences / Paper Size**, select or create a 58mm roll. Set margins to none/minimum where supported and scaling to 100% / Actual size. Turn off browser headers and footers.
7. Print one test page and adjust the driver's printable width if the right edge is clipped.

The page CSS requests a 58mm page, but the Windows printer driver controls the actual printable area. Different printer models have different margins and supported paper settings.

### Direct Bluetooth / ESC-POS printing

The preview has a **Bluetooth print** action. It uses the same BLE GATT identifiers as the Bluetooth function in the supplied FAB HTML:

- Service UUID: `000018f0-0000-1000-8000-00805f9b34fb`
- Characteristic UUID: `00002af1-0000-1000-8000-00805f9b34fb`

The app sends ESC/POS data in 15-byte BLE chunks, following the packet size used in the FAB code. The payload is formatted for a 58mm printer using a 32-column text layout.

Web Bluetooth requires a secure context (HTTPS) and browser support. Test from the deployed HTTPS Vercel URL in Chrome on Android. Safari on iOS does not support Web Bluetooth. The printer must expose the BLE GATT service/characteristic above; a Classic Bluetooth SPP-only printer will not work through this browser API. Since the supplied FAB HTML uses these exact UUIDs, use the same phone and printer for the first Dragon Pub test print.

The **Browser print** action remains available as a separate operating-system print-dialog path. Thermal printers are monochrome: the browser preview's faint grey rules are approximated by spaced dashed separators in direct ESC/POS output.

## Current limitations

- Receipt data is validated and formatted but is not saved to a database.
- The app does not issue official receipt numbers automatically.
- The total follows the sum of item lines unless **Manually override the receipt total** is selected.


## Mobile workflow
On narrow screens, the app switches to a focused two-step interface. Use **Details** to enter the receipt data, then the fixed bottom **Generate receipt preview** action. After generation, the app opens **Preview** with fixed **Edit**, **Print**, and **BT Print** actions.

CI/CD AUTOMATION TEST SUCCESS.
