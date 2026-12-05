# COLONIZE — Multiplayer build

## Files

- `index.html` — page structure and PeerJS CDN loader with fallback.
- `style.css` — game layout, responsive UI, trade dialogs, connection status.
- `script.js` — game engine and host-authoritative multiplayer protocol.

## Multiplayer setup

1. Upload the whole folder to a static web host that serves the site over **HTTPS**.
2. Open the same HTTPS address on the host device and choose **Host Online**.
3. Wait until the room code appears. Share the code with up to three guests.
4. Each guest chooses **Join Room**, enters the code, connects, and presses **Ready**.
5. The host starts the match. The game always has four seats; unoccupied seats are AI players.
6. Keep the host tab open for the entire match. The host is authoritative and relays the full game state to guests.

## What changed in this build

- A successful room assignment now explicitly switches the joining client into `guest` mode. Previously, it remained in `join` mode, so guest input forwarding was disabled.
- Guest connections now request a fresh snapshot after connecting and retry if no snapshot arrives.
- Host snapshots are sent after actions and periodically, so a missed UI event does not leave a device permanently stale.
- Connection errors, room-full states, and host disconnections are surfaced in the lobby.
- PeerJS is loaded from unpkg with jsDelivr as a fallback.
- Guest actions are validated and applied by the host; guests do not independently mutate the authoritative game state.
- Player-to-player trades are routed through the host and accepted/declined trades are checked against pending offers.
- The game supports four total seats: one host, up to three remote guests, and AI in unoccupied seats.

## Important networking limitation

This project uses PeerJS/WebRTC with public STUN servers. STUN is enough for many networks, but it cannot guarantee a direct connection through every firewall or restrictive NAT. For reliable connections on networks that block peer-to-peer traffic, deploy a TURN relay and add its credentials to `PEER_CONFIG.config.iceServers`. Do not publish private TURN credentials in a public repository; use a backend to issue short-lived credentials.

If one device still cannot connect:

- Confirm both devices use the exact same HTTPS site address and a current browser.
- Disable VPN/proxy temporarily and try a different network (for example, phone hotspot).
- Check the browser console for PeerJS/WebRTC errors.
- If the phone works but the laptop does not, the laptop's firewall, browser extension, VPN, or network policy is a likely cause. The app cannot override those restrictions.

## Validation performed

- JavaScript syntax check with Node.js.
- HTML structure parsed.
- CSS brace-balance check.

A real four-device browser session was not available in the build environment, so end-to-end gameplay and cross-network TURN behavior still need testing on actual devices.
