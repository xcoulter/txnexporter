import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import {Parser} from 'json2csv';
import {fileURLToPath} from 'url';
import dotenv from 'dotenv';

dotenv.config();

const apikey = process.env.API_KEY;
const baseUrl = process.env.BASE_URL;

interface Transaction {
    hash: string;
    from: string;
    to: string;
    timeStamp: string;
    value: string;
}

async function fetchTransactions(address: string, action: string): Promise<Transaction[]> {
    if (!apikey) {
        console.error('Please provide an API key in a .env file.');
        process.exit(1);
    }

    if (!baseUrl) {
        console.error('Please provide a base URL in a .env file.');
        process.exit(1);
    }

    try {
        const response = await axios.get(baseUrl, {
            params: {
                module: 'account',
                action,
                address,
                startblock: 0,
                endblock: 99999999,
                page: 1,
                offset: 10000,
                sort: 'asc',
                apikey,
            },
        });
        return response.data.result;
    } catch (error) {
        console.error(`Error fetching transactions: ${error}`);
        return [];
    }
}

async function exportTransactionsToCSV(address: string) {
    console.log(`Fetching transactions for address: ${address}`);
    const normalTxs = await fetchTransactions(address, 'txlist');
    const internalTxs = await fetchTransactions(address, 'txlistinternal');

    console.log(`Fetched ${normalTxs.length} normal transactions and ${internalTxs.length} internal transactions.`);

    const allTransactions = [...normalTxs, ...internalTxs].map(tx => ({
        transaction_id: tx.hash,
        outgoing: tx.from?.toLowerCase() === address.toLowerCase(),
        internal: internalTxs?.some((intTx: Transaction) => intTx.hash === tx.hash),
        from: tx.from,
        to: tx.to,
        timestamp: new Date(parseInt(tx.timeStamp) * 1000).toISOString(),
        value: (parseInt(tx.value) / 1e18).toString(),
    }));

    console.log(`Processing ${allTransactions.length} transactions for CSV export.`);
    const parser = new Parser({fields: ['transaction_id', 'outgoing', 'internal', 'from', 'to', 'timestamp', 'value']});
    const csv = parser.parse(allTransactions);

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const filePath = path.join(__dirname, `transactions_${address}_${handle}.csv`);

    fs.writeFileSync(filePath, csv);
    console.log(`CSV file generated: ${filePath}`);
}

const address = process.argv[2];
if (!address) {
    console.error('Please provide an address as a parameter.');
    process.exit(1);
}

const handle = process.argv[3];
if (!handle) {
    console.error('Please provide a handle as a parameter.');
    process.exit(1);
}

exportTransactionsToCSV(address);
