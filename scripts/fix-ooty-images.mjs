#!/usr/bin/env node

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, updateDoc } from 'firebase/firestore'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function loadEnvFile(path) {
  if (!existsSync(path)) return {}
  const vars = {}
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const equals = trimmed.indexOf('=')
    if (equals === -1) continue
    const key = trimmed.slice(0, equals).trim()
    let value = trimmed.slice(equals + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    vars[key] = value
  }
  return vars
}

const FILE_VARS = loadEnvFile(resolve(ROOT, '.env.local'))
const env = (key) => process.env[key] ?? FILE_VARS[key]

const app = initializeApp({
  apiKey: env('VITE_FIREBASE_API_KEY'),
  authDomain: env('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: env('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: env('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: env('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: env('VITE_FIREBASE_APP_ID'),
})
const db = getFirestore(app)

const makeUrl = (id) => `https://images.unsplash.com/photo-${id}?w=800&auto=format`

const newOotyData = {
  heroImage: makeUrl('1602216056096-3b40cc0c9944'), // teaEstate
  gallery: [
    makeUrl('1533587851505-d119e13fa0d7'), // pineForest
    makeUrl('1558431382-27e303142255'), // lakeBoats
    makeUrl('1540541338287-41700207dee6'), // viewpoint
    makeUrl('1583417319070-4a69db38a482'), // hillRailway
    makeUrl('1506905925346-21bda4d32df4'), // heroValley
    makeUrl('1512343879784-a960bf40e7f2'), // waterfall
  ],
  attractions: [
    {
      name: 'Botanical Gardens',
      note: '55 acres of terraced gardens and a 20-million-year-old fossil tree.',
      image: makeUrl('1533587851505-d119e13fa0d7')
    },
    {
      name: 'Ooty Lake & Boat House',
      note: 'Pedal and row boats; best light in the late afternoon.',
      image: makeUrl('1558431382-27e303142255')
    },
    {
      name: 'Doddabetta Peak',
      note: 'Highest point in the Nilgiris at 2,637 m, with a telescope house.',
      image: makeUrl('1540541338287-41700207dee6')
    },
    {
      name: 'Nilgiri Mountain Railway',
      note: 'The iconic blue and cream toy train spanning viaducts and tunnels.',
      image: makeUrl('1583417319070-4a69db38a482')
    },
    {
      name: 'Tea Factory & Museum',
      note: 'See the CTC process live and taste fresh chocolate and tea.',
      image: makeUrl('1506905925346-21bda4d32df4')
    },
    {
      name: 'Pykara Falls & Lake',
      note: 'Undisturbed natural beauty about 20 km outside the main town.',
      image: makeUrl('1512343879784-a960bf40e7f2')
    }
  ]
}

async function run() {
  console.log('Updating Ooty destination...')
  await updateDoc(doc(db, 'destinations', 'ooty'), newOotyData)
  
  console.log('Updating ooty-classic-3d package...')
  await updateDoc(doc(db, 'packages', 'ooty-classic-3d'), {
    image: makeUrl('1583417319070-4a69db38a482') // hillRailway
  })
  
  console.log('Updating ooty-kodai-combo-5d package...')
  await updateDoc(doc(db, 'packages', 'ooty-kodai-combo-5d'), {
    image: makeUrl('1602216056096-3b40cc0c9944') // teaEstate
  })
  
  console.log('Done!')
  process.exit(0)
}

run().catch(console.error)
