import {join, resolve} from 'node:path';
import {PrismaAdapterType} from './prisma-adapter-type.js';

export const repoRootDirPath = resolve(import.meta.dirname, '..');
export const prismaDirPath = join(repoRootDirPath, 'prisma');
export const migrationsDirPath = join(prismaDirPath, 'migrations');
export const notCommittedDirPath = join(repoRootDirPath, '.not-committed');
export const srcDirPath = join(repoRootDirPath, 'src');
export const prismaConfigFilePath = join(srcDirPath, 'prisma.config.ts');

export const prismaSchemaFilePaths: Record<PrismaAdapterType, string> = {
    [PrismaAdapterType.Sqlite]: join(prismaDirPath, 'sqlite.prisma'),
};

export const dbDirPath = join(notCommittedDirPath, 'db');
