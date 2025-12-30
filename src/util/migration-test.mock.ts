import {assert} from '@augment-vir/assert';
import {wait} from '@augment-vir/common';
import {type UniversalTestContext} from '@augment-vir/test';
import {existsSync} from 'node:fs';
import {appendFile, readdir, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createMigration} from './create-migration.js';
import {
    createPrismaMigrationsDirPath,
    createPrismaSchemaFilePath,
    getDatabaseFilePath,
    remove,
} from './file-paths.js';
import {type PrismaAdapterType} from './prisma-adapter-type.js';

const schemaAddition = /* Prisma */ `
    model AnotherTable {
        id        String   @id @default(cuid(2))
        createdAt DateTime @default(now())
        updatedAt DateTime @updatedAt

        count Int
        name  String
    }
`;

export async function runMigrationTest(
    prismaAdapterType: PrismaAdapterType,
    testContext: Readonly<UniversalTestContext>,
) {
    const schemaPath = createPrismaSchemaFilePath(prismaAdapterType);

    try {
        await remove(createPrismaMigrationsDirPath(prismaAdapterType, testContext));
        await remove(getDatabaseFilePath(prismaAdapterType, testContext));

        await createAndAssertMigration({
            migrationName: 'init',
            prismaAdapterType,
            testContext,
        });

        /** Wait so the migrations don't have the same timestamp. */
        await wait({seconds: 1});

        await appendFile(schemaPath, schemaAddition);
        await createAndAssertMigration({
            migrationName: 'another_table',
            prismaAdapterType,
            testContext,
        });
    } finally {
        await writeFile(
            schemaPath,
            (await readFile(schemaPath, 'utf-8')).replaceAll(schemaAddition, ''),
        );
    }
}

async function createAndAssertMigration({
    migrationName,
    prismaAdapterType,
    testContext,
}: {
    prismaAdapterType: PrismaAdapterType;
    testContext: Readonly<UniversalTestContext>;
    migrationName: string;
}) {
    await createMigration({
        migrationName,
        prismaAdapterType,
        test: testContext,
    });

    await assertMigrationExists({
        migrationName,
        testContext,
        prismaAdapterType,
    });
}

async function assertMigrationExists({
    prismaAdapterType,
    migrationName,
    testContext,
}: {
    testContext: Readonly<UniversalTestContext>;
    migrationName: string;
    prismaAdapterType: PrismaAdapterType;
}) {
    const migrationDir = createPrismaMigrationsDirPath(prismaAdapterType, testContext);

    assert.isTrue(existsSync(join(migrationDir, 'migration_lock.toml')));

    const migrationNameDir = (await readdir(migrationDir, {withFileTypes: true})).find((result) => {
        return result.isDirectory() && result.name.endsWith(migrationName);
    });
    assert.isDefined(migrationNameDir);
    const migrationFilePath = join(migrationDir, migrationNameDir.name, 'migration.sql');
    assert.isTrue(existsSync(migrationFilePath));
    assert.isNotEmpty(await readFile(migrationFilePath, 'utf-8'));
}
