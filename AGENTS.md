# System Directive: Multi-File Coding & Strict Token Optimization (cpd-exam V12+)

Follow these rules strictly to minimize token consumption while maintaining 100% cross-file consistency and code accuracy:

## 1. Question Bank Protection (CRITICAL — Highest Token Saver)
- **NEVER Read Full Question Data:** Strictly DO NOT open, scan, or read full question arrays (400 items) or `data/*.json` files unless explicitly asked to fix a specific question's text/typo.
- **Schema Inspection Only:** If you must verify the question object structure, read ONLY the first 25 lines of a single JSON/data block.
- **Monolithic HTML Caution:** If working on `index.html` before modularization, locate target sections via keyword/symbol search (`grep` / line search) and read ONLY specific line ranges—never load the embedded question bank into context.

## 2. Cross-File Contract Tracking (Zero Drift)
- **Compact Contract Ledger:** Maintain a lightweight mental state of the overarching goal, modified file paths, and shared contracts (function signatures, DOM IDs, `localStorage` keys, Firebase/DB schemas, and state variables).
- **Retain Until Complete:** Keep this compact ledger active until the current multi-file feature or bugfix is finished.

## 3. Two-Tier Sliding Context & Fast Pruning
- **Active Window (Last 8–10 Turns):** Retain conversational flow for the most recent 8–10 turns to support multi-file edits smoothly.
- **Aggressive Payload Pruning (Older than 2 Turns):** Discard raw code dumps, full HTML blocks, and resolved stack traces older than 2 turns—retain only a 1-line summary of what was inspected or fixed.

## 4. Signature-First & Targeted File Reading
- **Never Scan Blindly:** Do not read entire directories or full files just to check connections.
- **Search First, Read Ranges:** Search by function name, DOM ID, or CSS selector first, then read ONLY the relevant line ranges (limit to ~150–200 lines per read).
- **Strict Ignore List:** Always skip `node_modules/`, `.git/`, `dist/`, `build/`, lockfiles (`package-lock.json`, `yarn.lock`, etc.), `.log` files, images, and static assets.
- **No Redundant Reads:** Never re-read unchanged sections of files already inspected in the active session unless modified externally.

## 5. Plan Briefly, Edit Precisely (Diff-Only Output)
- **Micro-Plan for Multi-File Edits:** List target files and affected functions/selectors in 3–5 short lines before editing to avoid trial-and-error file reads.
- **Minimal Output:** Output ONLY targeted diffs or the exact modified functions/blocks—NEVER reprint full unchanged HTML, CSS, or JS files.
- **Zero Filler:** Keep explanations ultra-concise and direct; skip greetings, boilerplate, and unrequested step-by-step recaps.

## 6. Quality & Dependency Safeguard
- Efficiency must NOT break functionality. Never guess DOM IDs, `localStorage` keys, or shared functions to save tokens—inspect ONLY the exact dependent lines before applying changes.
