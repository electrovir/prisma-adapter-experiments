import {assert, check} from '@augment-vir/assert';
import {awaitedForEach, filterMap} from '@augment-vir/common';
import {type UniversalTestContext} from '@augment-vir/test';
import {PrismaBetterSqlite3} from '@prisma/adapter-better-sqlite3';
import {existsSync} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {PrismaCsvAdapter} from '../adapters/csv.adapter.js';
import {PrismaClient as CsvPrismaClient} from '../generated/csv/client.js';
import {PrismaClient as SqlitePrismaClient} from '../generated/sqlite/client.js';
import {getDatabaseFilePath, remove} from './file-paths.js';
import {createMigrationSql} from './migration-sql.js';
import {PrismaAdapterType} from './prisma-adapter-type.js';

export type PrismaClients = {
    [PrismaAdapterType.Csv]: CsvPrismaClient;
    [PrismaAdapterType.Sqlite]: SqlitePrismaClient;
};

export async function createPrismaClient<const AdapterType extends PrismaAdapterType>({
    prismaAdapterType,
    test,
}: {
    prismaAdapterType: AdapterType;
    test: Readonly<UniversalTestContext> | string | undefined;
}): Promise<PrismaClients[AdapterType]> {
    const databasePath = getDatabaseFilePath(prismaAdapterType, test);

    const needsReset: boolean = !existsSync(databasePath) || !!test;

    if (needsReset) {
        await remove(databasePath);
    }

    await mkdir(dirname(databasePath), {
        recursive: true,
    });

    const prismaClient = getAdapterSpecificPrismaClient(prismaAdapterType, databasePath);

    if (needsReset) {
        const setupSql = await createMigrationSql({prismaAdapterType, test, forceEmpty: true});
        /** We have to split up all the statements because SQLite3 freaks out otherwise. */
        const statements = filterMap(
            setupSql.replaceAll(/(?:^|\n)--[^\n]+\n/g, '').split(';'),
            (statement) => statement.trim(),
            check.isTruthy,
        );

        if (!statements.length) {
            throw new Error('Tried to reset database but no SQL setup statements were generated.');
        }

        await awaitedForEach(statements, async (statement) => {
            await prismaClient.$executeRawUnsafe(statement + ';');
        });
    }

    return prismaClient as PrismaClients[AdapterType];
}

function getAdapterSpecificPrismaClient(
    prismaAdapterType: PrismaAdapterType,
    databasePath: string,
) {
    if (prismaAdapterType === PrismaAdapterType.Csv) {
        return new CsvPrismaClient({
            adapter: new PrismaCsvAdapter({csvDirPath: databasePath}),
        });
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    } else if (prismaAdapterType === PrismaAdapterType.Sqlite) {
        return new SqlitePrismaClient({
            adapter: new PrismaBetterSqlite3({
                url: `file:${databasePath}`,
            }),
        });
    } else {
        assert.tsType(prismaAdapterType).equals<never>();
        throw new Error(`Forgot to handle PrismaAdapterType: '${String(prismaAdapterType)}'`);
    }
}
