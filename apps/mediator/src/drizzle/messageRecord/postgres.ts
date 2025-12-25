import { getPostgresBaseRecordTable, postgresBaseRecordIndexes } from '@credo-ts/drizzle-storage'
import { didcommConnection } from '@credo-ts/drizzle-storage/didcomm/postgres'
import { foreignKey, jsonb, pgTable, text } from 'drizzle-orm/pg-core'

export const messageRecord = pgTable(
  'MessageRecord',
  {
    ...getPostgresBaseRecordTable(),

    connectionId: text('connection_id').notNull(),
    message: jsonb('message').notNull(),
  },
  (table) => [
    ...postgresBaseRecordIndexes(table, 'messageRecord'),
    foreignKey({
      columns: [table.contextCorrelationId, table.connectionId],
      foreignColumns: [didcommConnection.contextCorrelationId, didcommConnection.id],
    }).onDelete('cascade'),
  ]
)
