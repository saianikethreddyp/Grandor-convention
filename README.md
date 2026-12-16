# Convention Centre Booking & Quotation System

Internal, browser-only tool: enter event requirements, see the live price, download a PDF quotation.

## Run

```
npm install
npm run dev        # development, http://localhost:3000
npm run build && npm start   # production
npm test           # price calculation tests
```

## Change the business details

| What | Where |
| --- | --- |
| All prices, discount, taxes | `config/prices.ts` |
| Centre name, hall, phone, email, address, hours, terms | `config/business.ts` |
| Logo | replace `public/logo.png` (square PNG) |
| Service and option names | `config/services.ts` |

Rebuild after changing any of these.

## Saved data

**Save Draft** keeps one unfinished booking in the browser, on that device only. Completed quotations are
not stored: the downloaded PDF is the record. Clearing browser data deletes the draft.
