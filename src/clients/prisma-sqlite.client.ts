import {type UniversalTestContext} from '@augment-vir/test';
import {PrismaAdapterType} from '../util/prisma-adapter-type.js';
import {createPrismaClient} from '../util/prisma-client.js';

export async function createSqlitePrismaClient(
    testContext: Readonly<UniversalTestContext> | undefined,
) {
    const prismaClient = await createPrismaClient({
        prismaAdapterType: PrismaAdapterType.Sqlite,
        test: testContext,
    });

    return prismaClient;
}
