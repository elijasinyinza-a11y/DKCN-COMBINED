# Site fonts (self-hosted)

Loaded by `src/app/layout.tsx` with `next/font/local`, so pages no longer call Google Fonts.

| File | Source | Kept |
|---|---|---|
| `Inter-Variable.woff2` | google/fonts `ofl/inter/Inter[opsz,wght].ttf` | weights 400–700, optical size fixed at 14 (Google's default) |
| `CormorantGaramond-Variable.woff2` | google/fonts `ofl/cormorantgaramond/CormorantGaramond[wght].ttf` | weights 500–700 |

Both are cut to the characters Google serves as its "latin" and "latin-ext" subsets (fontTools):

```sh
fonttools varLib.instancer "Inter[opsz,wght].ttf" opsz=14 wght=400:700 -o inter.ttf
fonttools varLib.instancer "CormorantGaramond[wght].ttf" wght=500:700 -o cormorant.ttf
pyftsubset <file>.ttf --unicodes="$LATIN,$LATIN_EXT" --name-IDs='*' --flavor=woff2 --output-file=<name>.woff2
```

Both fonts are under the SIL Open Font License 1.1 (`OFL-*.txt`). Share images (`src/lib/og.tsx`) still fetch the fonts from Google when they are generated, as before.
