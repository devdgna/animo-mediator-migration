import { AskarToDrizzleStorageMigrator } from '@credo-ts/askar-to-drizzle-storage-migration'
import { agentDependencies } from '@credo-ts/node'
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import { loadAskar } from './config/askarLoader.js'
import { loadStorage } from './config/storageLoader.js'
import { config, logger } from './config.js'

export async function askarToDrizzleMigration() {
  const { askar: askarModule } = await loadAskar({ enableStorage: true })
  if (!askarModule) throw new Error('Expected Askar to be configured')

  const { drizzle: drizzleModule } = loadStorage()
  if (!drizzleModule) throw new Error('Expected Drizzle to be configured')

  // Get database URL for direct connection to disable/enable FK constraints
  const databaseUrl = config.storage.type === 'drizzle' ? config.storage.databaseUrl : null
  if (!databaseUrl) throw new Error('Expected Drizzle storage to be configured with a database URL')

  // Use a pool to manage connections
  const pool = new pg.Pool({ connectionString: databaseUrl })
  const db = drizzle(pool)

  const migrator = await AskarToDrizzleStorageMigrator.initialize({
    drizzleModule,
    agentDependencies,
    logger,
    askarModule,
  })

  // Drop all foreign key constraints before migration
  logger.info('Dropping foreign key constraints for migration...')
  const fkResult = await db.execute(sql`
    SELECT conname, conrelid::regclass AS table_name
    FROM pg_constraint 
    WHERE contype = 'f' 
    AND connamespace = 'public'::regnamespace
  `)

  const foreignKeys = fkResult.rows as Array<{ conname: string; table_name: string }>

  for (const fk of foreignKeys) {
    const tableName = fk.table_name.replace(/"/g, '') // Remove any existing quotes
    logger.debug(`Dropping FK ${fk.conname} on ${tableName}`)
    await pool.query(`ALTER TABLE "${tableName}" DROP CONSTRAINT "${fk.conname}"`)
  }

  try {
    await migrator.migrate()
    logger.info('Migration completed successfully')
  } finally {
    // Note: FK constraints will be re-added by running drizzle migrations again
    logger.info('Run drizzle:migrate:postgres to re-add foreign key constraints')
    await pool.end()
  }
}

askarToDrizzleMigration().then(() => {
  logger.info('Migration complete')
  process.exit()
})
