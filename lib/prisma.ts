import { PrismaClient } from '@prisma/client'

// ----------------------------------------------------------------------------
// Prisma Client Singleton
// ----------------------------------------------------------------------------
// In development, Next.js hot-reloads modules on every file save. Without
// this guard, every reload would create a brand new PrismaClient — and a
// brand new connection pool — while the old ones stay open until they hit
// Postgres's connection limit, eventually crashing local dev with
// "too many clients already."
//
// We work around this by stashing the client on `globalThis`, which
// survives module reloads in dev but does not exist in a fresh production
// process, so production always gets exactly one client per server
// instance.
// ----------------------------------------------------------------------------

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['warn', 'error']
        : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
