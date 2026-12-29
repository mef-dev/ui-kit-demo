# UI Kit demo

Explore [MEF.DEV UI Kit](https://www.npmjs.com/package/@natec/mef-dev-ui-kit) components, try their controls and inspect the examples. See the [component reference](https://mef.dev/ui_kit/index.html) or [open the hosted gallery](https://mef.dev/ui_kit_demo).

## Run the gallery

Use Node.js 22.12 or later in the 22.x series and npm.

```sh
git clone --branch dev https://github.com/mef-dev/ui-kit-demo.git
cd ui-kit-demo
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The gallery runs without a platform account or an API key. Some source examples load from GitHub.

## Optional local check with an ApiKey

Use the separate profile check to confirm that a development key can read the profile of an installed UI plugin. You need the plugin's namespace alias and registered UI name. The gallery itself needs no plugin registration.

1. Open **Settings → Credentials → Namespace** in MEF.DEV. Select the namespace that owns the UI plugin and create an **ApiKey** with access to its profile.
2. Add `http://localhost:4200` to **Sources** (allowed origins). Include the scheme and port. Use the same host in your browser.
3. Copy [local/profile.example.json](local/profile.example.json) to `local/profile.json`. Git ignores this local file. Set `apiUrl` to the trusted HTTPS API origin without a path or trailing slash. Replace `sales` and `orders-ui` with the namespace alias and UI name, then paste the key into `apiKey`.
4. Stop the gallery if it is running. Run `npm run start:profile`, open [http://localhost:4200](http://localhost:4200) and select `local/profile.json` in the file picker.

[Connector 17.6.0](https://www.npmjs.com/package/@natec/mef-dev-platform-connector/v/17.6.0) sends a single GET to `/api/v2/plugins/{alias}/{pluginName}/ui-profile` with the `ApiKey` header. A successful response shows the installation alias, UI name and version. If access fails, verify the namespace, permissions and allowed origin. For a 404, check the registered UI name and installed version.

The local check reads the file in your browser. Keep the key out of source code, screenshots and network logs. Stop the check with Ctrl+C and run `npm start` to return to the gallery.

## Build the hosted gallery

`npm run build:mef-dev` writes the gallery to `dist/app` for the `/ui_kit_demo/` base path. It uses the regular application entry point. The local profile check and `local/profile.json` stay outside the production build.
