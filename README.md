# Minecraft Modpack Auditor

Minecraft Modpack Auditor is a JavaScript-based external tool for pack curators who need to detect duplicate mods, loader mismatches, missing dependencies, side mistakes, and version drift before shipping a release.

## Features

- Audits pack exports from local JSON manifests
- Flags duplicate mod ids and dependency gaps
- Detects loader and game-version mismatches
- Highlights client/server side mistakes
- Produces a styled HTML report for release reviews

## Usage

```powershell
node src/index.js samples/sample-pack.json reports/sample-report.html
```

## Attribution

Credits to: alex | Want to hire me? Email me! iljadegtjarjovs@gmail.com , or message me on telegram @uncsux ! | I can code pretty much anything

This project validates the `NOTICE` file and README attribution at runtime. Removing attribution violates the license and intentionally breaks execution.

## License

MIT with strict attribution notice. See `LICENSE` and `NOTICE`.
