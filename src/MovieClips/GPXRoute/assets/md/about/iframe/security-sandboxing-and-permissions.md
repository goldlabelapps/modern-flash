---
order: 202
title: Security, Sandboxing & Permissions Policy
description: Deep dive into iframe security architecture, including the sandbox attribute, allow directive (Permissions Policy), Content Security Policy frame-ancestors, X-Frame-Options, and clickjacking defense.
icon: shield-check
tags: iframe, security, sandbox, permissions-policy, clickjacking, csp
category: Iframe Engineering
---

# Security, Sandboxing & Permissions Policy

Because an `<iframe>` can embed external untrusted third-party content, the web platform provides defense-in-depth security mechanisms to isolate, restrict, and govern embedded browsing contexts.

---

## 1. The `sandbox` Attribute

The `sandbox` attribute applies an extra set of restrictions to content embedded in an iframe. When specified without flags (`sandbox=""`), it enables the most restrictive security posture possible:

```html
<!-- Maximum security: Untrusted HTML rendering without scripts, forms, or same-origin access -->
<iframe src="/untrusted-snippet.html" sandbox></iframe>
```

### Sandbox Attribute Token Breakdown

| Token | Granted Permission | Risk / Implications |
| :--- | :--- | :--- |
| `allow-scripts` | Allows execution of JavaScript in the iframe. | Essential for interactive widgets, but allows script execution. |
| `allow-same-origin` | Retains origin privileges (cookies, localStorage, Same-Origin DOM access). | **DANGER**: If combined with `allow-scripts` on same-origin content, iframe can remove its own sandbox! |
| `allow-forms` | Permits form submission. | Protects against phishing unless explicitly needed. |
| `allow-popups` | Allows `window.open()`, `target="_blank"` navigation. | Prevents unrequested popup window creation. |
| `allow-popups-to-escape-sandbox` | Allows popups to NOT inherit the parent sandbox restrictions. | Lets opened windows run without restrictions. |
| `allow-top-navigation` | Allows iframe to navigate top-level browsing context (`window.top.location`). | Protects host application from unwanted full-page redirects. |
| `allow-top-navigation-by-user-activation` | Allows top-level navigation **only** triggered by direct user gesture. | Ideal compromise for ad clickthroughs while preventing auto-redirects. |
| `allow-downloads` | Permits file downloads initiated via `<a>` download or navigation. | Prevents drive-by file downloads. |

> [!WARNING]
> Never set both `allow-scripts` and `allow-same-origin` when embedding untrusted content hosted on your own domain! If an iframe has both, it can execute JavaScript to manipulate the parent's DOM or programmatically alter its own `sandbox` attribute.

---

## 2. Permissions Policy (The `allow` Attribute)

The `allow` attribute specifies a **Permissions Policy** for the iframe, granting or restricting access to device hardware, sensor APIs, and sensitive web platform features.

```html
<iframe
  src="https://maps.example.com/embed"
  allow="geolocation 'self' https://maps.example.com; camera 'none'; microphone 'none'; payment 'none'; fullscreen 'self'"
></iframe>
```

### Standard Policy Directives

- **`geolocation`**: Access to `navigator.geolocation`.
- **`camera` / `microphone`**: Access to `navigator.mediaDevices.getUserMedia()`.
- **`fullscreen`**: Allows `element.requestFullscreen()`.
- **`payment`**: Access to Payment Request API.
- **`autoplay`**: Permits automatic media playback.
- **`display-capture`**: Access to Screen Capture API (`getDisplayMedia`).
- **`web-share`**: Access to Web Share API.

---

## 3. Protecting Your Application from Being Framed

To prevent malicious sites from framing your web application (protecting against **Clickjacking** and UI redressing attacks), configure server response headers:

### Content Security Policy: `frame-ancestors` (Modern Recommended Approach)

The `frame-ancestors` directive specifies valid parents that may embed the page:

```http
# Block all framing entirely
Content-Security-Policy: frame-ancestors 'none';

# Allow framing only by exact same origin
Content-Security-Policy: frame-ancestors 'self';

# Allow framing by trusted domains
Content-Security-Policy: frame-ancestors 'self' https://trusted-partner.com https://*.example.com;
```

### Legacy Header: `X-Frame-Options`

For backward compatibility with legacy browsers:

```http
# Options: DENY | SAMEORIGIN
X-Frame-Options: SAMEORIGIN
```

---

## 4. Controlling Document Embeddings: `frame-src`

To control what URLs your application is allowed to embed inside an iframe, use the CSP `frame-src` directive:

```http
Content-Security-Policy: frame-src 'self' https://www.youtube-nocookie.com https://maps.googleapis.com;
```
