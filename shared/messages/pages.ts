/** Set list page strings. */
export const setList = {
   heading: 'Key sets',
   empty: 'No sets yet. Name one below; it is created when you generate its first key.',
   loadMore: 'Load more',
   loaded: 'Loaded {count} more sets',
   newPlaceholder: 'new-set-name',
   newSubmit: 'New set',
   newTitle: 'Open the new set',
   newDisabledTitle: 'Enter an available name first',
   newHint: 'A set is created when you generate its first key.',
   openTitle: 'Open {name}',
   collision: 'disabled: name collision',
   keyCountOne: '1 key',
   keyCountMany: '{count} keys',
   filterLabel: 'Filter sets',
   mine: 'Mine',
   mineTitle: 'Show only sets you manage',
   all: 'All',
   allTitle: 'Show all sets',
   mineEmpty: 'None of these sets are yours. Switch to All to browse every set.'
}

/** Set detail page strings. */
export const setPage = {
   back: 'Back',
   backTitle: 'Back to all sets',
   unsaved: 'Nothing has been saved. Leave anyway?',
   leave: 'Leave',
   leaveTitle: 'Discard and go back',
   stay: 'Stay',
   stayTitle: 'Keep editing',
   newHint: 'New set: nothing is saved until the first key is generated.',
   tabsLabel: 'Set sections',
   tabKeys: 'Keys',
   tabActivity: 'Activity',
   tabSettings: 'Settings',
   keysHeading: 'Keys',
   generateButton: 'Generate key',
   generateButtonTitle: 'Generate a new key pair in this set',
   importButton: 'Import',
   importButtonTitle: 'Import public keys from a JWKS URL or pasted JSON',
   hideInactiveTitle: 'Hide retired and revoked keys',
   showInactiveTitle: 'Show retired and revoked keys',
   hideInactive: 'Hide {count} inactive',
   showInactive: 'Show {count} inactive',
   noActive: 'No active keys; all are retired or revoked.',
   noKeys: 'No keys in this set yet.',
   generalHeading: 'General',
   generalBody: 'Rename this set. Its JWKS URL moves with the name.',
   adminsHeading: 'Admins',
   adminsBody: 'People who can manage keys, tokens, and settings for this set.',
   ownerHeading: 'Owner',
   ownerBody: 'The accountable owner of this set. Transfer it to hand over responsibility.',
   tokensHeading: 'API tokens',
   tokensBody: 'Tokens scoped to this set for automation and CI.',
   dangerHeading: 'Danger zone',
   dangerBody: 'Permanently delete this set and every key in it.'
}

/** Signed-out page strings. */
export const signedOut = {
   heading: 'Signed out',
   body: 'Your Clortho session has ended. Your identity provider may still be signed in.',
   signIn: 'Sign in again'
}
