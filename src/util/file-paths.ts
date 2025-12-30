import {assert, check} from '@augment-vir/assert';
import {type UniversalTestContext} from '@augment-vir/test';
import {existsSync} from 'node:fs';
import {rm, stat} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {PrismaAdapterType} from './prisma-adapter-type.js';
import {getTestName} from './test-name.js';

export const repoRootDirPath = resolve(import.meta.dirname, '..', '..');
export const prismaDirPath = join(repoRootDirPath, 'prisma');
export const notCommittedDirPath = join(repoRootDirPath, '.not-committed');
export const srcDirPath = join(repoRootDirPath, 'src');
export const prismaConfigFilePath = join(srcDirPath, 'prisma.config.ts');

export function createPrismaSchemaFilePath(prismaAdapterType: PrismaAdapterType) {
    return join(prismaDirPath, `${prismaAdapterType}.prisma`);
}
export function createPrismaMigrationsDirPath(
    prismaAdapterType: PrismaAdapterType,
    test: Readonly<UniversalTestContext> | string | undefined,
) {
    return join(
        ...[
            notCommittedDirPath,
            'migrations',
            prismaAdapterType,
            getTestName(test),
        ].filter(check.isTruthy),
    );
}

export const dbDirPath = join(notCommittedDirPath, 'db');

export function getDatabaseFilePath(
    prismaAdapterType: PrismaAdapterType,
    test: Readonly<UniversalTestContext> | string | undefined,
) {
    const dbName = getTestName(test) || 'dev';

    if (prismaAdapterType === PrismaAdapterType.Sqlite) {
        return join(dbDirPath, `${dbName}.db`);
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    } else if (prismaAdapterType === PrismaAdapterType.Csv) {
        return join(dbDirPath, dbName);
    } else {
        assert.tsType(prismaAdapterType).equals<never>();
        throw new Error(`Unhandled prisma adapter type: ${String(prismaAdapterType)}`);
    }
}

/** Handles existing paths, non-existing paths, directories, and files. */
export async function remove(path: string) {
    if (existsSync(path)) {
        if ((await stat(path)).isDirectory()) {
            await rm(path, {
                force: true,
                recursive: true,
            });
        } else {
            await rm(path, {
                force: true,
            });
        }
    }
}
