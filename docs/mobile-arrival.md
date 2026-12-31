# Mobile-first arrival

The home page remains the canonical bio destination. A short introduction, primary work/booking action, three compact world entry points and a Sonisphere spotlight replace the long biographical opening. The original CMS biography remains accessible in More about my path. Career availability remains visible. No new database schema or changes to personal content settings.

The decorative 1.2-second opening accents the existing heading, light and optional static SVG orbit with CSS and sessionStorage. It uses no overlay, focus trap or interaction lock. It skips reduced motion, direct section links, scrolled returns, and storage-disabled browsers. It is dismissed by interaction. It is not a loading screen.

Mobile quick actions appear after the opening section on supported public pages. They account for safe-area padding, hide near the contact form, work chooser, visible media, footer, menu, dialog or focused input, and respond to visual viewport changes. Touch sizing and actual device keyboard behavior still require hardware testing. The main navigation remains available.

Wynora and Wyntech inquiries keep required name, email and message visible; other fields are optional behind native disclosure. Existing selected-service query links retain their context. Scheduling is a normal external link rather than window.open; no promise that in-app browsers allow the external provider. Booking means inquiry, not payment or confirmation.

Analytics events: social_arrival (allowlisted source, fixed route, mobile_layout), world_explore (fixed route/destination), work_options_open, inquiry_started, existing inquiry_intent and inquiry_accepted. No form data, full referrer URL, user identifier or arbitrary query value is sent. These are counts, not deduplicated customers or confirmed bookings. Use the canonical homepage with ?utm_source=instagram&utm_medium=social&utm_campaign=bio (or tiktok/linkedin/youtube). Instagram may omit referrers; UTM tags help identify arrivals. Check actual Analytics event receipt and plan support.

Release verification uses isolated Chromium touch viewports and fixture data, not physical phones or actual email or payments. On real iPhone/Android: open from Instagram/TikTok bio, test first screen and back navigation, video and WebGL playback, schedule links, public PDF, keyboard, form autofill and successful inquiry receipt. Run a production Lighthouse/Web Vitals measurement before claiming speed improvements. Do not autoplay heavy media.
