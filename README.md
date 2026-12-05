# TECHNORA 4.0 — Cinematic Website Foundation

A responsive, cinematic 3D website concept for **TECHNORA 4.0**, hosted by **SAFI Institute of Advanced Study, Vazhayoor, Malappuram, Kerala**.

## Files

- `index.html` — cinematic intro, Enter the World transition, portals and event information sections
- `style.css` — responsive layout, title animation, cinematic overlays and mobile styling
- `script.js` — Three.js environment, procedural futuristic skyline, concept sports car, headlights, camera sequence and user-triggered ambient audio

## Included in this version

- Dark opening screen and atmospheric 3D city scene
- Procedural 3D concept car with wheels, headlights and light beams
- Timed car/headlight reveal and camera movement
- Animated TECHNORA 4.0 title reveal
- Correct institute/location wording
- User-controlled sound toggle (no autoplay)
- Skip intro and replay intro controls
- Enter the World transition
- Four clickable gateway cards leading to Events, About, Schedule and Registration
- Responsive mobile layout and reduced-motion support
- Basic fallback copy if WebGL cannot initialize

## Important visual-quality note

This is a substantial browser-based cinematic prototype, not a finished AAA game or photorealistic film render. The car and city are generated from Three.js geometry. A true photorealistic result requires custom high-quality GLB/GLTF models, PBR textures, HDR environment maps, detailed set dressing and performance testing on target phones. Those assets are not bundled in this code-only starter.

The sound toggle creates a subtle synthesized ambient layer only after the visitor taps it. It does not include a licensed recorded engine sound effect. A real engine recording can be added later once an audio file is supplied or licensed.

## Run locally

Use a local web server because the project uses JavaScript modules.

### VS Code

1. Put all files in one folder.
2. Open the folder in VS Code.
3. Install the Live Server extension.
4. Right-click `index.html` and select **Open with Live Server**.

### GitHub Pages

1. Open your repository.
2. Upload all four files to the repository root, replacing the old versions.
3. Go to **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Choose `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

## Replace before public launch

Update these placeholders in `index.html`:
- Confirmed event names and descriptions
- Official festival date and event timings
- Official registration URL (`href="#"` on `#registrationLink`)
- Official contact details and social media accounts, if needed

Do not publish placeholder schedule or registration details as confirmed information.

## External resources

Three.js and web fonts are loaded from CDNs, so an internet connection is required.
