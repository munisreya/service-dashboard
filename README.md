# Service usage dashboard

A small Express app that reads `service-usage.json`, exposes cleaned records at `/api/usage`, and serves a single-page dashboard.

## Run

Requires Node.js 18 or newer.

```sh
npm install
npm start
```

Open <http://localhost:3000>. Set `PORT` to use a different port. The data file is read on each API request, so edits appear after refreshing.

Run the cleaning test with `npm test`.

## What it handles

- Non-array input and malformed row shapes are treated as empty rows rather than crashing.
- Missing, null, non-numeric, non-finite, and negative numeric values become `null`; rows list those fields in `issues` and the table displays them as “—”. Totals sum available values only.
- Missing/invalid date, service, and region are also marked. Known service names are matched case-insensitively, so `Payments-API` maps to `payments-api`.
- If the JSON file cannot be read or parsed, the API returns a clear HTTP 500 response.
- The declining service is the one with the largest percentage decrease in average daily requests across the latest seven days versus the preceding seven days. It is calculated across all services, regardless of the table filter.

## Next

Add date-range selection and trend charts, validate the input schema on data updates, and move to persistent storage if the dataset grows beyond a local JSON file.
