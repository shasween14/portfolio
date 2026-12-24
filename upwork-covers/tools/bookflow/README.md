# BookFlow screenshot pipeline

1. Export a copy: `git -C c:/laragon/www/bookflow archive HEAD | tar -x -C <scratch>`; run `composer install` and `npm ci` in it.
2. Point the copy's `backend/.env` at a SQLite file and seed invented customers (`@example.com`). Stripe is not called, so no key is needed.
3. Run `php artisan serve --port=8000` and `next dev -p 3000` with `API_URL_INTERNAL=http://127.0.0.1:8000` and `NEXT_PUBLIC_API_URL=http://localhost:8000`.
4. `node bookflow-capture.js <repo>/upwork-covers/bookflow-src`
5. `node render-bookflow.js`, then crop each capture to 1280x720 from the top for `slides/`.

The dashboard is left out: its "paid" revenue also counts pending and cancelled bookings, so it disagrees with the Bookings page.
The store is captured at a 1000px layout, where the summary's outdated "You pay at the store" note is out of view.
