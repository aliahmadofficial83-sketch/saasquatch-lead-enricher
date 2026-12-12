# SaaSquatch Lead Enricher

An AI-powered B2B Lead Enrichment, Email Validation, and Lead Scoring platform built for the Caprae Capital Full Stack Developer Pre-Work Challenge.

## Key Features & Business Value
* **Weighted Lead Scoring (0–100):** Evaluates Company Size and Annual Revenue to automatically rank leads into **High**, **Medium**, and **Low** Priority Tiers for faster sales outreach.
* **Business Email Validation:** Distinguishes corporate domains (`Valid Business`) from personal/free accounts (`gmail.com`, `yahoo.com`), role-based inboxes (`info@`), and malformed addresses.
* **Automated Deduplication & Bulk CSV Workflows:** Supports seamless CSV uploads, duplicate record removal, and clean enriched CSV downloads.

## Tech Stack & Architecture
* **Frontend:** React, TypeScript, Vite (Built via Google AI Studio)
* **Data Processing:** Client-side CSV parsing engine, regex-based email verification, and dynamic scoring rules.
* **Sample Output:** See `saasquatch-enriched-leads_3_yebIvq.csv` in this repository for enriched lead results.
