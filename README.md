# Ticket shop

A small website that sells concert tickets for a made-up concert hall.

**This is a demo, not a real business, and it contains a bug on purpose.** It is one of
the test apps for Orkan, a hosting platform that crash-tests an app before launch. Do not
use it to sell or book anything real.

It is made with React, Express and PostgreSQL. `orkan.yml` tells Orkan how to build,
start and test it.

```bash
npm ci
npm test
npm run build
```

To run it, set `DATABASE_URL` and `PAYMENTS_URL`, then use `npm run migrate` and `npm start`.
