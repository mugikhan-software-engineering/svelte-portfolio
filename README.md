# Mugi Khan's portfolio

The source of [mugikhan.com](https://mugikhan.com), built with [TanStack Start](https://tanstack.com/start) and deployed to AWS with [Alchemy](https://alchemy.run).

```sh
npm install
npm run dev        # start the dev server
npm run check      # check types
npm run lint       # check formatting and lint
npm run build      # build the Lambda bundle
npm run test:e2e   # test that bundle, so build first
```

In development, the contact form skips the CAPTCHA and prints the message instead of sending an email.
