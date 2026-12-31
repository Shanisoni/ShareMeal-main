# ShareMeal

A website that connects people who have surplus food with people who need it.
React frontend, Express backend, MongoDB database.

## Run it on your computer

1. Copy `backend/.env.example` to `backend/.env` and fill in at least
   `MONGO_URI` and `JWT_SECRET`.
2. Start the backend: `cd backend`, `npm install`, `npm run dev`
3. Start the frontend: `cd frontend`, `npm install`, `npm start`

## Put it on Render

| Setting           | Value           |
| ----------------- | --------------- |
| Root directory    | (leave empty)   |
| Build command     | `npm run build` |
| Start command     | `npm start`     |
| Health check path | `/`             |

Add the names from `backend/.env.example` under **Environment**.

- `MONGO_URI`: a free MongoDB Atlas cluster. Free clusters pause when nobody
  uses them for a while; press **Resume** in Atlas. Atlas must also allow
  Render's address under **Network Access**.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: create the admin account.
- `CLOUDINARY_*`: needed for photo uploads.
- `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`: needed for paid orders. Free
  food can be ordered without them.

`/api/health` answers `ok` when the database is connected. If it does not, the
Render logs say what is missing.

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
