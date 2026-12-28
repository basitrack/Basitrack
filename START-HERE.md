# BasiTrack on localhost

Needs Node.js 22.12 or newer and internet for the first run (downloads packages and MongoDB).

    npm run setup
    npm start

Open http://localhost:5173. Stop with Ctrl+C.

Test logins (password `basitrack123`): `owner`, `schooladmin`, `driver`, `parent`.

To test parent sign-up: child admission number `ADM2`, date of birth 15/01/2016, parent phone `0712000002`.
The SMS code appears in the terminal.

Bus movement is SIMULATED: log in as driver, start a trip, then press start on the simulator.
Sample data is for testing only. Do not put real children's data in this version or put it online.
