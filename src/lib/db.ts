import 'server-only'
import postgres from 'postgres'

const g = globalThis as unknown as { kayaSql?: postgres.Sql }
export const sql = (g.kayaSql ??= postgres(process.env.DATABASE_URL!, { max: 8, idle_timeout: 60, connection: { TimeZone: 'Asia/Kolkata' }, onnotice: () => {} }))
