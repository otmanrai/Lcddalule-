// Shared Firestore error logging (used by App and Settings screens).
// Kept free of Firebase imports so it can stay in the initial bundle without
// pulling the Firestore SDK.
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  console.error('Firestore Error: ', JSON.stringify({
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  }));
}

export { OperationType, handleFirestoreError };
