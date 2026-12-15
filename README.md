# Daily Journal

Use Node 22.13 or newer within the Node 22 release line.

- `npm ci`: install dependencies.
- `npm start`: run the development server at http://localhost:3000.
- `npm test`: run tests in watch mode; use `npm test -- --run --coverage` for CI.
- `npm run lint`: check JavaScript and React hooks.
- `npm run build`: build the app in `build/`.

For deployment under a subpath, pass `--base=/path/` to `npm run build --`.
