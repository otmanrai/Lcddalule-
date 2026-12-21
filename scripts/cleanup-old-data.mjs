#!/usr/bin/env node
/**
 * Scheduled data-retention job for LCD DALULE's Firestore database.
 *
 * 1) Deletes `visits` documents whose `lastActive` is older than
 *    VISIT_RETENTION_DAYS (default 30 days).
 * 2) Backfills `expiresAt` (a Firestore Timestamp) on existing visits so the
 *    native Firestore TTL policy can auto-delete them later even if they are
 *    never updated again. New/updated visits already receive expiresAt from
 *    src/lib/cloud.ts.
 *
 * Credentials: FIREBASE_SERVICE_ACCOUNT_JSON (full service-account JSON) or
 * GOOGLE_APPLICATION_CREDENTIALS. The service account needs Firestore document
 * read/write permissions (roles/datastore.user).
 *
 * Usage:
 *   node scripts/cleanup-old-data.mjs --dry-run   # report only, no writes
 *   node scripts/cleanup-old-data.mjs             # apply
 *
 * Env:
 *   FIRESTORE_PROJECT_ID   default gen-lang-client-0330270789
 *   FIRESTORE_DATABASE_ID  default the app's named Firestore database
 *   VISIT_RETENTION_DAYS   default 30
 */
import fs from 'node:fs';
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const PROJECT_ID = process.env.FIRESTORE_PROJECT_ID || 'gen-lang-client-0330270789';
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || 'ai-studio-lcddalule-ad1150f5-bc35-4966-aae5-049c724e3347';
const RETENTION_DAYS = Math.max(1, Number(process.env.VISIT_RETENTION_DAYS || 30));
const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000;
const DRY_RUN = process.argv.includes('--dry-run');
const PAGE_SIZE = 400;

function loadCredential() {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (json) return cert(JSON.parse(json));
  const file = process.env.FIREBASE_SERVICE_ACCOUNT_FILE;
  if (file) return cert(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return applicationDefault();
  throw new Error('Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS');
}

const app = initializeApp({ credential: loadCredential(), projectId: PROJECT_ID });
const db = getFirestore(app, DATABASE_ID);
const cutoff = Date.now() - RETENTION_MS;

console.log(`${DRY_RUN ? '[dry-run] ' : ''}Cleanup visits older than ${RETENTION_DAYS} days (cutoff ${new Date(cutoff).toISOString()})`);
console.log(`Project: ${PROJECT_ID} | Database: ${DATABASE_ID}`);

async function deleteOldVisits() {
  let deleted = 0;
  let cursor = null;

  while (true) {
    let q = db.collection('visits')
      .where('lastActive', '<', cutoff)
      .orderBy('lastActive')
      .limit(PAGE_SIZE);
    if (cursor) q = q.startAfter(cursor);
    const snap = await q.get();
    if (snap.empty) break;
    cursor = snap.docs[snap.docs.length - 1];

    if (!DRY_RUN) {
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    deleted += snap.size;
    console.log(`  ${DRY_RUN ? 'would delete' : 'deleted'} ${snap.size} old visits (total ${deleted})`);
  }
  return deleted;
}

async function backfillExpiresAt() {
  let scanned = 0;
  let updated = 0;
  let deleted = 0;
  let cursor = null;

  while (true) {
    let q = db.collection('visits').select('lastActive', 'timestamp', 'expiresAt').limit(PAGE_SIZE);
    if (cursor) q = q.startAfter(cursor);
    const snap = await q.get();
    if (snap.empty) break;
    cursor = snap.docs[snap.docs.length - 1];

    const batch = db.batch();
    let ops = 0;

    for (const doc of snap.docs) {
      scanned++;
      const data = doc.data();
      if (data.expiresAt) continue; // already has TTL field

      const base = typeof data.lastActive === 'number'
        ? data.lastActive
        : (typeof data.timestamp === 'number' ? data.timestamp : Date.now());
      const expiresAtMs = base + RETENTION_MS;

      if (expiresAtMs <= Date.now()) {
        // Should normally be covered by deleteOldVisits() above.
        if (!DRY_RUN) { batch.delete(doc.ref); ops++; }
        deleted++;
      } else {
        if (!DRY_RUN) {
          batch.update(doc.ref, { expiresAt: Timestamp.fromMillis(expiresAtMs) });
          ops++;
        }
        updated++;
      }
    }

    if (!DRY_RUN && ops > 0) await batch.commit();
  }

  return { scanned, updated, deleted };
}

const deletedOld = await deleteOldVisits();
const backfill = await backfillExpiresAt();

console.log('\n=== SUMMARY ===');
console.log(`Old visits ${DRY_RUN ? 'to delete' : 'deleted'}: ${deletedOld}`);
console.log(`Scanned in backfill: ${backfill.scanned}, expiresAt ${DRY_RUN ? 'to set' : 'set'}: ${backfill.updated}, ${DRY_RUN ? 'to delete' : 'deleted'}: ${backfill.deleted}`);
console.log('Also make sure the Firestore TTL policy is enabled for collection group "visits", field "expiresAt" (see DATA_RETENTION.md).');

await app.delete();
