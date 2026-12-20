import { BlockList, isIP } from 'node:net'
import { lookup } from 'node:dns/promises'

/** True when `ip` is private, loopback, link-local, multicast, reserved, or not an IP at all. */
export const isBlockedAddress = (ip: string): boolean => {
   const
      v4 = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i)?.[1],
      addr = v4 ?? ip,
      family = isIP(addr)
   return !family || blocked.check(addr, family === 4 ? 'ipv4' : 'ipv6')
}

/**
 * Fetches a remote JSON document with SSRF guards: https only (http to localhost in dev),
 * no userinfo, no private/reserved resolved addresses, no redirects, 10s timeout, 256 KB cap.
 * Throws an Error carrying an `import.*` `messageKey` (and optional `vars`) on rejection.
 */
export const safeFetchJson = async (url: string): Promise<unknown> => {
   const target = URL.canParse(url) ? new URL(url) : fail('import.invalidUrl')
   if (target.username || target.password) fail('import.invalidUrl')
   const devLocal = process.env.NODE_ENV !== 'production'
      && target.protocol === 'http:'
      && LOCAL.includes(target.hostname)
   target.protocol !== 'https:' && !devLocal && fail('import.httpsRequired')

   if (!devLocal) {
      const addrs = await lookup(target.hostname.replace(/^\[|\]$/g, ''), { all: true })
         .catch(() => fail('import.fetchFailed'))
      addrs.some(a => isBlockedAddress(a.address)) && fail('import.blockedAddress')
   }

   const res = await fetch(target, {
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: { accept: 'application/json' }
   }).catch(() => fail('import.fetchFailed'))
   res.status >= 300 && res.status < 400 && fail('import.redirect')
   !res.ok && fail('import.httpStatus', { status: res.status })
   !res.headers.get('content-type')?.includes('json') && fail('import.notJson')

   const
      reader = res.body?.getReader(),
      chunks: Uint8Array[] = []
   let size = 0
   for (let r = await reader?.read(); r && !r.done; r = await reader!.read()) {
      size += r.value.byteLength
      size > LIMIT && (await reader!.cancel(), fail('import.tooLarge'))
      chunks.push(r.value)
   }
   try {
      return JSON.parse(new TextDecoder().decode(Buffer.concat(chunks)))
   } catch {
      return fail('import.invalidJson')
   }
}

const
   LIMIT = 256 * 1024,

   LOCAL = ['localhost', '127.0.0.1', '[::1]'],

   fail = (key: MessageKey, vars?: MessageVars): never => {
      throw Object.assign(new Error(key), { messageKey: key, vars })
   },

   blocked = (() => {
      const
         list = new BlockList(),
         v4: [string, number][] = [
            ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
            ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16],
            ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4]
         ],
         v6: [string, number][] = [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]
      v4.forEach(([net, bits]) => list.addSubnet(net, bits, 'ipv4'))
      v6.forEach(([net, bits]) => list.addSubnet(net, bits, 'ipv6'))
      return list
   })()
