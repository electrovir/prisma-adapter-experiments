import {assertWrap} from '@augment-vir/assert';
import {
    addSuffix,
    ensureErrorAndPrependMessage,
    randomString,
    stringify,
} from '@augment-vir/common';
import type {
    IsolationLevel,
    SqlDriverAdapter,
    SqlMigrationAwareDriverAdapterFactory,
    SqlQuery,
    SqlQueryable,
    SqlResultSet,
    Transaction,
    TransactionOptions,
} from '@prisma/driver-adapter-utils';
import {ColumnTypeEnum, Debug, DriverAdapterError} from '@prisma/driver-adapter-utils';
import {Mutex} from 'async-mutex';
import {executeSql, sql, type ExecuteSqlParams} from 'csv-sql-engine';
import {tmpdir} from 'node:os';
import {basename, join} from 'node:path';

const debug = Debug('prisma:driver-adapter:csv');

type CsvQueryableOptions = ExecuteSqlParams;

class CsvQueryable implements SqlQueryable {
    public readonly provider = 'sqlite';
    public readonly adapterName = 'Experimental-CSV';

    constructor(protected readonly csvAdapterOptions: Readonly<CsvQueryableOptions>) {}

    public async queryRaw(query: SqlQuery): Promise<SqlResultSet> {
        try {
            debug(`[js::queryRaw] ${JSON.stringify(query)}`);

            const results = assertWrap.isDefined((await this.execute(query))[0], 'No query result');

            return {
                columnNames: results.columnNames,
                columnTypes: results.columnNames.map(() => ColumnTypeEnum.Text),
                rows: results.values,
            };
        } catch (error) {
            throw ensureErrorAndPrependMessage(
                error,
                `Query failed:\n\n${stringify(query, 4)}\n\n`,
            );
        }
    }

    public async executeRaw(query: SqlQuery): Promise<number> {
        debug(`[js::executeRaw] ${JSON.stringify(query)}`);

        const results = await this.execute(query);

        return results.flat().reduce((accum, result) => {
            return accum + result.numberOfRowsAffected;
        }, 0);
    }

    protected async execute(query: SqlQuery) {
        return await executeSql(
            sql(
                addSuffix({value: query.sql, suffix: ';'}).split('?'),
                ...query.args.map((value) => String(value)),
            ),
            this.csvAdapterOptions,
        );
    }
}

class CsvTransaction extends CsvQueryable implements Transaction {
    public readonly options: TransactionOptions = {
        usePhantomQuery: false,
    };

    constructor(
        csvAdapterOptions: Readonly<CsvQueryableOptions>,
        protected unlockParent: () => void,
    ) {
        super(csvAdapterOptions);
    }

    public commit(): Promise<void> {
        debug(`[csv::commit]`);
        this.unlockParent();
        return Promise.resolve();
    }

    public rollback(): Promise<void> {
        debug(`[csv::rollback]`);
        this.unlockParent();
        return Promise.resolve();
    }
}

class PrismaCsvAdapterDriver extends CsvQueryable implements SqlDriverAdapter {
    protected readonly mutex = new Mutex();

    public async executeScript(script: string): Promise<void> {
        await executeSql(script, this.csvAdapterOptions);
    }

    public async startTransaction(
        isolationLevel?: IsolationLevel | undefined,
    ): Promise<Transaction> {
        if (isolationLevel && isolationLevel !== 'SERIALIZABLE') {
            throw new DriverAdapterError({
                kind: 'InvalidIsolationLevel',
                level: isolationLevel,
            });
        }

        const transactionOptions: TransactionOptions = {
            usePhantomQuery: false,
        };

        const tag = '[js::startTransaction]';
        debug('%s options: %O', tag, transactionOptions);

        const release = await this.mutex.acquire();

        return new CsvTransaction(this.csvAdapterOptions, release);
    }

    public dispose(): Promise<void> {
        /** Nothing to clean up. */
        return Promise.resolve();
    }
}

export type PrismaCsvAdapterOptions = {
    csvDirPath: string;
    shadowCsvDirPath?: string | undefined;
};

export class PrismaCsvAdapter implements SqlMigrationAwareDriverAdapterFactory {
    public readonly provider = 'sqlite';
    public readonly adapterName = 'prisma-csv-adapter';

    constructor(
        protected readonly options: PrismaCsvAdapterOptions,
        protected readonly debug = false,
    ) {}

    protected createDriverAdapter(csvDirPath: string) {
        return Promise.resolve(
            new PrismaCsvAdapterDriver({
                csvDirPath,
                rejectUnsupportedOperations: this.debug,
            }),
        );
    }

    public connect(): Promise<SqlDriverAdapter> {
        return this.createDriverAdapter(this.options.csvDirPath);
    }

    public connectToShadowDb(): Promise<SqlDriverAdapter> {
        const shadowCsvDirPath =
            this.options.shadowCsvDirPath ||
            join(tmpdir(), basename(this.options.csvDirPath), 'shadow', randomString(8));

        return this.createDriverAdapter(shadowCsvDirPath);
    }
}
