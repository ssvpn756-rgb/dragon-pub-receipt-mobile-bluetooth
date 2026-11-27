# Receipt font notice

The three-line restaurant heading uses **TeX Gyre Bonum Bold**, a Bookman-derived typeface based on URW Bookman L. It is loaded from the TeX Gyre Bonum stylesheet hosted by CDNFonts so the project does not need a locally supplied Bookman Old Style font file. The TeX Gyre project identifies Bonum as based on URW Bookman L and distributes it under the GUST Font License.

- Typeface source and lineage: https://ctan.org/pkg/tex-gyre-bonum
- Stylesheet used by the app: https://fonts.cdnfonts.com/css/tex-gyre-bonum
- The rest of the receipt body continues to use the bundled Roboto Condensed npm font package.

The heading font is requested when the page loads. The receipt renderer waits for the heading font before creating the Bluetooth bitmap. An internet connection is required to load the heading font from the CDN.
