# ShareMeal

A website that connects people who have surplus food with people who need it.
React frontend, Express backend, MongoDB database.

## Run it on your computer

1. Copy `backend/.env.example` to `backend/.env` and fill in at least
   `MONGO_URI` and `JWT_SECRET`.
2. Start the backend: `cd backend`, `npm install`, `npm run dev`
3. Start the frontend: `cd frontend`, `npm install`, `npm start`

## Put it on Vercel

Import the repository in Vercel. `vercel.json` holds all build settings. Add the names from
`backend/.env.example` under **Environment Variables**:

- `MONGO_URI`: a free MongoDB Atlas cluster. Free clusters pause when nobody uses them for a while;
  press **Resume** in Atlas. Atlas must allow all addresses (`0.0.0.0/0`) under **Network Access**,
  because Vercel has no fixed address.
- `JWT_SECRET`: a long random text. A new one logs everybody out.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: create the admin account.
- `CLOUDINARY_*`: needed for photo uploads.
- `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`: needed for paid orders. Free food can be ordered
  without them.

Every build runs `backend/src/setup.js`, which prepares the database. `/api/health` answers `ok` when
the database is connected. If it does not, the logs in Vercel say what is missing.

`npm run build` and `npm start` still run everything as one normal server.

## Forgotten passwords

ShareMeal sends no emails for this. After sign up it shows a recovery code once. On `/forgot` the
code sets a new password, logs out all other devices and is replaced by a new code. Only a hash of
it is stored. People with an older account make their code under **Profile**.

## Colors, fonts and icons

- Colors, the font (Poppins), font sizes and corners live in `frontend/src/styles/tokens.css`. Use
  the names, for example `color: var(--color-text)`.
- Page titles are 600, small titles, buttons and prices 500, all other text 400.
- One brand color: `--color-primary` for the main button and the chosen filter,
  `--color-accent` for links and focus rings. Yellow, green and red only have a
  meaning (few left, free, error).
- Page titles start on the left, with search or a button on the right.
- Words use sentence case: "Add to cart".
- Icons live in `frontend/src/components/Icon/icons.js`. Use them as
  `<Icon name="cart" />`.
  Use an icon only when it helps: alone for well-known signs (search, cart,
  menu, close), and with text for status. Not in the menu or beside form labels.
- Below 66.3125em (1061px) the menu opens from the side (`components/SideMenu`). The footer
  (`components/Footer`) is the same on every page.
- `npm run lint:styles` in `frontend` finds values that are not tokens.
