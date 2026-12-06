---
order: 203
title: Cross-Origin Communication & Storage Partitioning
description: Developer guide to postMessage, MessageChannel, type-safe messaging protocols, third-party cookie partitioning (CHIPS), and Storage Access API.
icon: arrows-right-left
tags: iframe, postmessage, messagechannel, cross-origin, storage, chips, cookies
category: Iframe Engineering
---

# Cross-Origin Communication & Storage Partitioning

Under the **Same-Origin Policy (SOP)**, scripts running inside an iframe and host document cannot directly inspect or mutate each other's memory state unless both share exact match on scheme, hostname, and port.

To enable controlled, secure communication across origin boundaries, the HTML standard provides the `postMessage` API and `MessageChannel` mechanisms.

---

## 1. Bidirectional `window.postMessage`

The `window.postMessage()` method safe-enables cross-origin communication.

### Host Page (Parent) Implementation

```typescript
// 1. Sending a message to child iframe
const iframe = document.getElementById('map-embed') as HTMLIFrameElement;

function sendRouteToFrame(routeData: unknown) {
  if (!iframe.contentWindow) return;
  
  // ALWAYS specify the targetOrigin explicitly! NEVER use '*' in production.
  const targetOrigin = 'https://embed.gpxroute.com';
  
  iframe.contentWindow.postMessage(
    { type: 'LOAD_ROUTE', payload: routeData },
    targetOrigin
  );
}

// 2. Receiving messages from child iframe
window.addEventListener('message', (event: MessageEvent) => {
  // CRITICAL SECURITY CHECK: Always verify event.origin
  if (event.origin !== 'https://embed.gpxroute.com') {
    return; // Ignore untrusted messages
  }

  const { type, payload } = event.data;
  if (type === 'ROUTE_SELECTED') {
    console.log('User selected route:', payload.routeId);
  }
});
```

### Embedded Page (Child Iframe) Implementation

```typescript
// Listening for messages inside iframe
window.addEventListener('message', (event: MessageEvent) => {
  // Verify host origin
  if (event.origin !== 'https://app.gpxroute.com') return;

  const { type, payload } = event.data;
  if (type === 'LOAD_ROUTE') {
    renderGpxPath(payload);
    
    // Acknowledge back to parent using event.source
    if (event.source && 'postMessage' in event.source) {
      (event.source as Window).postMessage(
        { type: 'ROUTE_LOADED_ACK', timestamp: Date.now() },
        { targetOrigin: event.origin }
      );
    }
  }
});
```

---

## 2. High-Performance Point-to-Point Messaging: `MessageChannel`

For dedicated direct communication pipes between multiple iframes or Web Workers without routing through global `window.onmessage` handlers, use `MessageChannel`:

```typescript
// Parent initializes a channel
const channel = new MessageChannel();

// Pass port1 to Iframe A and port2 to Iframe B
iframeA.contentWindow.postMessage('connect-port', 'https://origin-a.com', [channel.port1]);
iframeB.contentWindow.postMessage('connect-port', 'https://origin-b.com', [channel.port2]);

// Inside Iframe A: Receive port and send direct messages to Iframe B
window.addEventListener('message', (event) => {
  if (event.data === 'connect-port') {
    const directPort = event.ports[0];
    directPort.postMessage({ message: 'Hello direct from Iframe A!' });
  }
});
```

---

## 3. Storage Partitioning & Third-Party Cookies

Modern browsers enforce strict storage privacy boundaries for embedded content:

```
Unpartitioned Cookies (Legacy):
[Any Iframe] ──(reads)──> Same Cookie Jar as Top-Level Site

Partitioned Cookies (CHIPS):
Top Site A ──> Embedded Iframe X ──> Jar (Site A + Iframe X)
Top Site B ──> Embedded Iframe X ──> Jar (Site B + Iframe X)
```

### CHIPS (Cookies Having Independent Partitioned State)

To allow an embedded iframe to set essential state cookies without relying on unpartitioned third-party tracking cookies, use the `Partitioned` attribute:

```http
Set-Cookie: session_token=xyz123; Secure; SameSite=None; Partitioned; Path=/;
```

### Storage Access API

If an embedded iframe requires access to unpartitioned first-party state (e.g., single sign-on authentication session), it must explicitly request user authorization:

```javascript
// Check if storage access is granted
const hasAccess = await document.hasStorageAccess();

if (!hasAccess) {
  try {
    // Requires a user gesture (e.g. button click)
    await document.requestStorageAccess();
    // Storage access granted: cookies and localStorage now reflect top-level domain context
  } catch (err) {
    console.error('Storage access denied by user or browser policy', err);
  }
}
```
