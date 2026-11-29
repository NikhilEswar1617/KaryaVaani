# 🔮 KaryaVaani (कार्यवाणी) — Master UI/UX Design System Guide
### *"Your Voice. Your Actions." — Universal Multilingual AI Voice Assistant*

---

## 💎 Product Identity, Mission & Vision

> **KaryaVaani — Your Voice. Your Actions.**
>
> KaryaVaani is a multilingual, voice-first AI platform designed to make essential digital services accessible to everyone in India, regardless of their language, literacy level or technical knowledge.
>
> Millions of Indians struggle with online applications, government forms, hospital registrations and other digital services because of complicated interfaces, language barriers and difficulties with typing. KaryaVaani addresses this problem by allowing people to complete these tasks through natural conversations in their preferred language.
>
> Users simply speak what they need. KaryaVaani understands their intention, identifies the relevant service, asks simple follow-up questions, collects the required information and prepares the application or request. Before any action is taken, it reads the information back to the user for confirmation. Where official integrations are available, it can also submit requests and provide reference numbers and voice-based status updates.
>
> The platform can support citizens accessing government services, patients registering at hospitals, students applying for scholarships, small business owners managing daily operations and elderly people who need assistance with digital services.
>
> Voice is not an additional feature in KaryaVaani; it is the primary interface. Users can explain, correct, confirm and track their requests without navigating complicated menus or typing lengthy information.
>
> **Our vision is simple:** *Nobody should be excluded from essential digital services because they cannot read, type or navigate complicated applications. Just speak, and get things done.*

### 1. Visual Identity & Aesthetic Heritage
* **iOS Lavender Glassmorphism:** Translucent floating glass cards (`backdrop-filter: blur(24px) saturate(180%)`), soft ambient purple and lavender mesh gradients (`#9561D9`, `#7144B8`, `#DCCBFA`), crisp white cards with subtle border illumination, and generous breathing room.
* **3D Crystal Voice Orb:** A mathematical, 60 FPS Canvas 2D sphere containing dual counter-rotating neon filament ribbons (an amber-orange and pink lower spline arching across the center, and an electric cyan-violet upper ring) rendered with additive blending (`'lighter'`).
* **Clean Vector Navigation:** Custom SVG icons with active glow indicators replacing crude emojis, paired with an elevated center Voice Orb trigger.
* **Universal Accessibility:** WCAG 2.1 AAA contrast ratios, scalable typography (+15% and +30%), spoken voice alternatives on all interactive elements, and a high-contrast mode for visual impairments.

---

## 🎨 Design Tokens & Palette

| Token | Hex / Value | Semantic Role |
|---|---|---|
| `--primary-purple` | `#9561D9` | Signature brand purple, active icons, glowing highlights |
| `--deep-purple` | `#7144B8` | Primary button gradient start, high-contrast headings |
| `--lavender` | `#DCCBFA` | Subtle card borders, ambient atmospheric mesh glows |
| `--light-bg` | `#F8F6FC` | iOS-inspired soft lavender canvas background |
| `--card-bg` | `rgba(255, 255, 255, 0.88)` | Translucent glassmorphic card surface |
| `--primary-text` | `#242033` | Deep obsidian-purple body text (13.8:1 contrast) |
| `--secondary-text` | `#777286` | Secondary metadata and helper labels |
| `--accent-teal` | `#36A99A` | Verification badges, live call status, task completion |
| `--spring-ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | Native iOS spring deceleration curve |

---

## 🧭 Vector Bottom Navigation Architecture

The bottom navigation bar features five intuitive vector touchpoints:

```
┌────────────────────────────────────────────────────────────────────────┐
│   [ ⌂ ]          [ ⎈ ]             ╭───╮             [ 📋 ]     [ 👤 ] │
│   Home          Know All          │ 🎙 │           Requests    Profile │
│    ••                             ╰───╯                                │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Home (`#bnav-btn-home`):** Modern SVG home outline with pitched roof and doorway. Navigates to the Universal Dashboard.
2. **Know All / Explore (`#bnav-btn-explore`):** SVG compass / discovery star icon. Navigates to the Universal Knowledge Hub (Screen 11).
3. **Elevated Center Voice Orb (`#bnav-btn-voice`):** Elevated circular floating action button with vibrant purple-indigo gradient, glowing shadow, subtle ping ripple, and modern SVG microphone. Tapping triggers a tactile sound and immediately activates the 3D Voice Assistant.
4. **Requests & Tracking (`#bnav-btn-requests`):** SVG clipboard task icon with checkmark and dynamic status notification badge.
5. **Profile & Accessibility (`#bnav-btn-profile`):** SVG user profile silhouette with accessibility indicator.

---

## 🌐 Universal Service & Knowledge Catalog (12 Major Domains)

Instead of being limited to 5 services, KaryaVaani allows citizens to **know anything and execute every task**:

| # | Domain | Indic Name | Capabilities & Citizen Actions |
|---|---|---|---|
| **01** | **Civic & Govt Schemes** | नागरिक व सरकारी योजना | Broken streetlights, potholes, water supply, Ration Card, Voter ID, Aadhaar address change, Caste/Income certificates, PM Awas Yojana. |
| **02** | **Healthcare & OPD** | स्वास्थ्य व अस्पताल | Book AIIMS & Govt hospital OPD tokens, Ayushman Bharat ABHA card, medicine reminders & dosage in native voice, symptom checker. |
| **03** | **Agriculture & Mandi Rates** | कृषि व मंडी भाव (किसान) | Live APMC crop mandi prices (MSP), localized rain/frost forecasts, pest & fertilizer advisory, PM-Kisan ₹2,000 installment tracking. |
| **04** | **Education & Scholarships** | शिक्षा व छात्रवृत्ति | National & State post-matric scholarships, college admissions, competitive exam alerts (SSC, Police, NEET, UPSC), spoken AI homework tutor. |
| **05** | **Business & Voice Khata** | दुकान व व्यापार खाता | Spoken sales ledger ("Ramesh gave ₹1,200"), instant GST PDF invoice drafting, customer credit udhar reminders, Mudra loans. |
| **06** | **Legal Rights & Police Help** | कानूनी अधिकार व न्याय | Free legal aid (NALSA), step-by-step FIR guide, consumer court compensation, tenant-landlord agreements, women's legal rights. |
| **07** | **Jobs & Skilling** | रोजगार व नौकरी | Local verified daily wage jobs, delivery & driver openings, PMKVY free skill training centers, spoken voice resume builder. |
| **08** | **Banking & Money** | बैंकिंग व आर्थिक सेवा | Spoken bank balance inquiry, safe UPI payment audio guide, Jan Dhan accounts, gold loans, PMFBY crop insurance claims. |
| **09** | **Train & Bus Transit** | सफ़र, ट्रेन व बस | Live train running status & PNR confirmation, state road transport bus timetables, metro smart card recharge, voice GPS directions. |
| **10** | **Bills & Gas Cylinder** | बिजली बिल व गैस सिलेंडर | Electricity & water bill check & pay, 1-tap LPG cylinder booking (Indane, Bharat, HP Gas), power outage complaints, mobile recharge. |
| **11** | **Universal Knowledge Q&A** | जिज्ञासा (कुछ भी पूछें) | Instant spoken answers to ANY question in science, history, recipes, health facts, math, technology, culture, or daily life. |
| **12** | **24/7 Emergency Hub** | आपातकालीन सुरक्षा | Instant one-tap dialers for 112 (National Emergency), 1091 (Women Helpline), 1930 (Cybercrime Fraud), 108 (Ambulance), 1098 (Childline). |

---

## 📱 The 11 Functional Application Screens

1. **Screen 1 — Welcome & Onboarding:** Signature 3D Voice Orb, *"Speak Freely, Know Anything, Get Things Done"*, and primary Get Started CTA.
2. **Screen 2 — Language Selection:** 8 Indian languages (English, हिन्दी, தமிழ், తెలుగు, ಕನ್ನಡ, മലയാളം, বাংলা, मराठी) with audio pronunciation preview.
3. **Screen 3 — Universal Home Dashboard:** Omni-Prompt AI search bar, horizontal left-to-right category filter chips, 2-by-2 full-width horizontal gliding carousel of 12 universal services (exactly 2 service columns occupying 100% screen width, with additional columns completely hidden until horizontal scroll with scroll-snap and 3-page interactive dot navigation), interactive Daily Activities & Reminders (Mandi alerts, BP medicine dose, electricity bill payment, milk/kirana khata with spoken readback), unconstrained vertical scrolling with deep bottom clearance spacer, and Spoken Q&A Answers fully scrollable above the bottom navigation dock.
4. **Screen 4 — Voice Assistant Hub:** Full-screen 3D crystal orb, real-time waveform visualizer, 4 interactive states (*Idle, Listening, Processing, Speaking*), and live transcript display.
5. **Screen 5 — AI Conversation & Clarification:** Conversational intent extraction, structured follow-up questions, and spoken voice listen buttons.
6. **Screen 6 — Request Preview & Verification:** Glassmorphic summary card with editable fields and "Read Full Summary" TTS readback.
7. **Screen 7 — Confirmation Modal:** 5-second countdown timer, voice approval button, and safety cancellation.
8. **Screen 8 — Live Request Status & Tracking:** Reference ID (`#BLR-9812-2026`), 4-stage visual timeline tracker, and spoken status update.
9. **Screen 9 — My Requests & Actions:** Tabbed repository (All, Drafts, Active, Resolved) with category badges and re-open triggers.
10. **Screen 10 — Profile & Universal Accessibility:** In-app text scaling (Normal, Large, X-Large), high-contrast toggle, speech speed, and privacy controls.
11. **Screen 11 — Dedicated Universal Knowledge Hub:** Interactive question input with instant verified answers, spoken TTS playback, fact-check tags, and category exploration.

---

## 🚀 How to Experience the Design

Open the local master design directly in your browser:
* [`c:/Users/rekha/OneDrive/Desktop/KaryaVaani project/index.html`](file:///c:/Users/rekha/OneDrive/Desktop/KaryaVaani%20project/index.html)

All previous code and obsolete files have been removed; this clean, standalone master design is the sole version maintained in your workspace.

