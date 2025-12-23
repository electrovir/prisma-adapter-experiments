import {type UniversalTestContext} from '@augment-vir/test';
import {PrismaBetterSqlite3} from '@prisma/adapter-better-sqlite3';
import {existsSync} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {PrismaClient} from '../generated/sqlite/client.js';
import {PrismaAdapterType} from '../prisma-adapter-type.js';
import {getDatabaseFilePath} from '../prisma-config-setup.js';
import {resetDatabase} from '../reset-database.js';

export async function createSqlitePrismaClient(
    testContext: Readonly<UniversalTestContext> | undefined,
) {
    const databaseFilePath = getDatabaseFilePath(PrismaAdapterType.Sqlite, testContext);

    await mkdir(dirname(databaseFilePath), {recursive: true});

    if (!existsSync(databaseFilePath) || testContext) {
        await resetDatabase(PrismaAdapterType.Sqlite, testContext);
    }
    const adapter = new PrismaBetterSqlite3({url: `file:${databaseFilePath}`});

    return new PrismaClient({adapter});
}
