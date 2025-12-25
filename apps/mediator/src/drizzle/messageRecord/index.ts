import { DrizzleRecord } from '@credo-ts/drizzle-storage'
import { DrizzleMessageRecordAdapter } from './DrizzleMessageRecordAdapter.js'
import * as postgres from './postgres.js'
import * as sqlite from './sqlite.js'

export const messageRecordDrizzleRecord = {
  adapter: DrizzleMessageRecordAdapter,
  postgres,
  sqlite,
} satisfies DrizzleRecord
