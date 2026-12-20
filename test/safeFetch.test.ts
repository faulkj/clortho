import { describe, expect, it } from 'vitest'
import { isBlockedAddress } from '../server/utils/safeFetch'

describe('isBlockedAddress', () => {
   it.each(['127.0.0.1', '10.1.2.3', '169.254.169.254', '::1', '::ffff:10.0.0.1', 'fd00::1'])(
      'blocks %s', ip => expect(isBlockedAddress(ip)).toBe(true))

   it.each(['93.184.216.34', '2606:4700::1111'])(
      'allows %s', ip => expect(isBlockedAddress(ip)).toBe(false))
})
