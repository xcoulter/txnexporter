# Transaction Exporter

This script fetches transactions from a blockchain explorer and exports them to a CSV file.

## Prerequisites

- Node.js installed on your machine
- An API key from Etherscan, Polygonscan, etc.

## Installation

1. Clone the repository

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Copy the `.env.example` file to `.env`:

   ```bash
   cp .env.example .env
   ```

4. Open the `.env` file and add your chain explorer API parameters:

   ```
   API_KEY=your_api_key_here
   BASE_URL=https://api.etherscan.io/api
   ```

## Usage

Run the script with the following command, replacing `<address>` and `<handle>` with the desired values:

```bash
npm run fetch <address> <handle>
```

Where:

- `<address>`: The Ethereum address to fetch transactions for.
- `<handle>`: A handle/tag to include in the CSV filename.

The script will generate a CSV file with the transactions for the specified address.
