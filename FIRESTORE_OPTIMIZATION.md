# Firestore performance changes

This file explains the one-time Firebase setup required by the pagination and
N+1 fixes added to the LCD DALULE app.

## What changed

- `suggestions` are now fetched in pages of **20** using `limit(20)` +
  `startAfter(cursor)` (`loadSuggestionsPage` in `src/lib/cloud.ts`).
  `subscribeSuggestions` is also limited to the newest 20 suggestions and runs
  only while the Community screen is open.
- `loadUserVotes` now uses **one** collection-group query
  (`collectionGroup('votes').where('userId', '==', uid)`) instead of one
  `getDoc()` per suggestion (the former N+1 problem).
- The admin visits list loads the newest 20 visits (live) and loads older
  pages on demand with `startAfter`; the total counter uses an aggregation
  `count()` query instead of downloading every visit document.

## Required: enable the collection-group index

The votes query needs the `votes.userId` single-field index with **Collection
group** scope. Without it, Firestore returns a `failed-precondition` error.

### Option A — Firebase Console (fastest)

1. Firebase Console → Firestore Database → **Indexes** → **Single-field**.
2. Find `votes` → `userId` → **Edit** → enable **Collection group** scope →
   Save. Wait until the index status is **Enabled**.

### Option B — Firebase CLI

The index definition is already in `firestore.indexes.json`. If this repo
isn't linked to a `firebase.json`, run:

```bash
firebase firestore:indexes:list --project <your-project-id>
firebase deploy --only firestore:indexes --project <your-project-id>
```

If the CLI asks for `firebase.json`, add a minimal one first (or copy the
index definition manually in the Console using Option A):

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

## Required: deploy the updated security rules

`firestore.rules` (and `DRAFT_firestore.rules`) now include:

```text
match /{path=**}/votes/{userId} {
  allow read: if true;
}
```

This is required for collection-group queries; the existing
`suggestions/{id}/votes/{uid}` read/write rules remain in place.

Deploy from the Firebase Console (Firestore → Rules → paste & Publish) or:

```bash
firebase deploy --only firestore:rules --project <your-project-id>
```

## Verify after deploy

1. Open the Community page with a signed-in account that has voted before;
   your vote state should appear for the loaded suggestions.
2. Open the admin Settings screen: the visits log shows 20 entries initially
   with a "تحميل المزيد" button; the total count should reflect all visits via
   the aggregation query.
3. Check the browser console for `failed-precondition` errors. If present,
   the collection-group index isn't enabled yet.

## Pagination details

- `SUGGESTIONS_PAGE_SIZE = 20` in `src/lib/cloud.ts`.
- Each page query asks for `pageSize + 1` documents (one sentinel) only to
  know whether more data exists; only 20 are returned to the UI per call.
- `VISITS_PAGE_SIZE = 20` in `src/components/SettingsPage.tsx`.
