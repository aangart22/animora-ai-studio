# ANIMORA AI STUDIO — Version 3.0 Mobile PWA

## What is new in V3
- Mobile-first layout for Android/iPhone screens.
- Bottom navigation on small screens.
- Larger touch targets and safe-area spacing.
- Responsive preview canvas for landscape, portrait and square ratios.
- Installable Progressive Web App (PWA) on supported browsers.
- Service worker caches the app shell for repeat/offline opening after first successful visit.
- App icons and web manifest.
- Existing V2 features remain: prompt storyboard, editable captions, add scene, reference image pan/zoom, browser text-to-speech, WebM export, project JSON and local project history.

## Test on a phone
### Recommended: publish with HTTPS
PWA installation and service workers require a secure context (HTTPS), except localhost.
1. Create a GitHub repository, for example `animora-ai-studio`.
2. Upload all files from this folder to the repository root:
   - `index.html`
   - `style.css`
   - `app.js`
   - `manifest.webmanifest`
   - `sw.js`
   - `icon.svg`
   - `icon-512.png`
3. Open repository Settings → Pages.
4. Select Deploy from a branch → `main` → `/ (root)` → Save.
5. Open the published HTTPS URL on your Android phone in Chrome.
6. Tap the **Install app** button if it appears. Alternatively Chrome menu → Install app / Add to Home screen.
7. Open ANIMORA from the new home-screen icon.

### Quick test from laptop on the same Wi-Fi
Run `python -m http.server 8000` in this folder. To open from phone, use the laptop's LAN IP and port, e.g. `http://192.168.x.x:8000`. This is for testing only; browsers generally won't allow PWA installation or service workers over a plain LAN HTTP address. Use HTTPS hosting for installability.

## Important
- This is a static browser app. It does not include a cloud GPU, cloud user accounts, or genuine generative text-to-video model.
- Storyboard creation is local prompt/template-assisted logic. Image motion is a gentle pan/zoom effect, not AI frame synthesis.
- Speech uses voices available on the device/browser. Speech is not mixed into the exported WebM.
- WebM export support depends on browser/device. If the browser cannot record Canvas, export will report that it is unsupported.
- Projects are stored in localStorage on that device/browser only; they do not sync.
- Hosting providers' free-tier terms and quotas can change.
- For true text-to-video generation and MP4 with mixed audio, a separate backend, model inference service/GPU, queue and storage are required. Do not expose private API keys in frontend files.
