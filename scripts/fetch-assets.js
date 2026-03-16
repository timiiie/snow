#!/usr/bin/env node
// Simple script to fetch the exported logo SVG from the Figma export server
// and save it to `public/logo.svg`. Run this locally before starting the dev server
// if you want the app to inline the exact SVG markup.

import fs from 'fs'
import path from 'path'

const OUT_DIR = path.resolve(process.cwd(), 'public')
const OUT_FILE = path.join(OUT_DIR, 'logo.svg')

// Default URL from src/figma-assets.ts — change if your export server differs
const DEFAULT_URL = 'http://localhost:3845/assets/3bc69a7d419517d584504463bb3619ae37cf1454.svg'

async function fetchAndWrite(url = DEFAULT_URL) {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status} when fetching ${url}`)
    const text = await res.text()
    await fs.promises.mkdir(OUT_DIR, { recursive: true })
    await fs.promises.writeFile(OUT_FILE, text, 'utf8')
    console.log(`Wrote ${OUT_FILE}`)
  } catch (err) {
    console.error('Failed to fetch logo SVG:', err)
    process.exit(1)
  }
}

const arg = process.argv[2]
fetchAndWrite(arg)
