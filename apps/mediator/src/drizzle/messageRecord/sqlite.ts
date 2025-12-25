import { getSqliteBaseRecordTable, sqliteBaseRecordIndexes } from '@credo-ts/drizzle-storage'
import { didcommConnection } from '@credo-ts/drizzle-storage/didcomm/sqlite'
import { foreignKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const messageRecord = sqliteTable(
  'MessageRecord',
  {
    ...getSqliteBaseRecordTable(),

    connectionId: text('connection_id').notNull(),
    message: text('message', { mode: 'json' }).notNull(),
  },
  (table) => [
    ...sqliteBaseRecordIndexes(table, 'messageRecord'),
    foreignKey({
      columns: [table.connectionId, table.contextCorrelationId],
      foreignColumns: [didcommConnection.id, didcommConnection.contextCorrelationId],
    }).onDelete('cascade'),
  ]
)
