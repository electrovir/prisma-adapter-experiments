import {type UniversalTestContext} from '@augment-vir/test';
import {PrismaAdapterType} from '../util/prisma-adapter-type.js';
import {createPrismaClient} from '../util/prisma-client.js';

export async function createCsvPrismaClient(
    testContext: Readonly<UniversalTestContext> | undefined,
) {
    return createPrismaClient({
        prismaAdapterType: PrismaAdapterType.Csv,
        test: testContext,
    });
}
