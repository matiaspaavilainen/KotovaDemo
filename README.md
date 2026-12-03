# KotovaDemo

Demo-project for Kotova interview process

## Run the demo

Requires **Node.js 22.13.0 or newer** and npm. The backend uses Node's built-in
`node:sqlite` module, which is available without an experimental flag starting
in Node 22.13.0.

How to start:

```sh
cd ../Backend
```

```sh
npm install --omit-dev
```

```sh
npm run demo
```

Open [http://localhost:3000](http://localhost:3000) to use the demo. `npm run
demo` starts the server before sending the seed data to its API. It clears and
repopulates the database each time it runs.
