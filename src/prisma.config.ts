import {assertWrap} from '@augment-vir/assert';
import {PrismaAdapterType} from './util/prisma-adapter-type.js';
import {
    createPrismaConfig,
    prismaAdapterTypeEnvVarName,
    testNameEnvVarName,
} from './util/prisma-config-setup.js';

const adapterType = assertWrap.isEnumValue(
    process.env[prismaAdapterTypeEnvVarName],
    PrismaAdapterType,
);
const testName = process.env[testNameEnvVarName];

export default createPrismaConfig(adapterType, testName);
