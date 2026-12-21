/** Resolves the set owner from the explicit field, falling back to the first key's creator. */
export const setOwner = (doc: SetDoc): SetMember | null => {
   if (doc.owner) return doc.owner
   const first = doc.keys[0]
   return first
      ? {
         id: first.createdBy,
         name: first.ownerName ?? first.owner,
         email: first.owner.includes('@') ? first.owner : undefined
      }
      : null
}

/** True only for the set owner or a listed set admin. */
export const isSetMember = (principal: Principal, doc: SetDoc): boolean => {
   const
      match = matches(principal),
      owner = setOwner(doc)
   return Boolean(owner && match(owner)) || Boolean(doc.admins?.some(match))
}

/** Checks management access through a global role, set token, or membership. */
export const canManageSet = (principal: Principal, doc: SetDoc): boolean =>
   isSysadmin(principal) || isSetTokenFor(principal, doc.setName) || isSetMember(principal, doc)

/** True when the principal is a sysadmin or the current set owner. */
export const isSetOwner = (principal: Principal, doc: SetDoc): boolean => {
   const owner = setOwner(doc)
   return isSysadmin(principal) || Boolean(owner && matches(principal)(owner))
}

const matches = (principal: Principal) => (ref: SetMemberRef): boolean => Boolean(
   ref.id && ref.id === ownershipId(principal) ||
   ref.email && principal.emailVerified && principal.email &&
      ref.email.toLowerCase() === principal.email.toLowerCase())
