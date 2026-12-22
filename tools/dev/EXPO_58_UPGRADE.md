# Expo SDK58 upgrade

Expo ~58.0.26; related Expo modules and React19.3/React Native0.88.1 aligned using
installed Expo bundledNativeModules.json. Added matching Metro runtime, dom-webview,
Reanimated4.7.1, Worklets0.13.0 and RN Metro config to satisfy peers.
Updated input ref types to React.ComponentRef<typeof TextInput> for generated RN types,
and handled nullable/legacy numeric tab icon colors without unsafe type casts.
Lockfile updated; API dependency versions unchanged.

Checks: offline Expo install --check PASS (uses bundled version map, not live server);
mobile typecheck PASS; lint PASS with33warnings;75mobile tests PASS;Wave0 PASS.
No native device/Expo Go/browser runtime acceptance claimed. Online Expo install --fix
failed TLS in sandbox; offline fix could not spawn bare pnpm, so exact recommended
versions installed with Corepack. No dependency security audit claimed.

After pulling, run corepack pnpm install --frozen-lockfile then restart Expo with --clear.
Use an Expo Go build supporting SDK58 or an appropriate development build. Older custom
native builds need rebuilding, not just a JavaScript reload.
