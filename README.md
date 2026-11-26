# A.Y PL Predictor — HTML, CSS and JavaScript

A static frontend version of the Premier League prediction dashboard.

## Run in VS Code
1. Extract the ZIP folder.
2. Open the `AY_PL_Predictor_HTML` folder in VS Code.
3. Open `index.html` in your browser, or use the VS Code **Live Server** extension and click **Go Live**.

No Python, Flask, database, or package installation is required.

## Files
- `index.html` — page structure
- `css/style.css` — layout and styling
- `js/app.js` — team dropdowns, demo probability estimate, and browser prediction history

## Important project note
This is a frontend demonstration. The probability calculation in `js/app.js` uses illustrative team ratings; it is **not** a trained machine-learning model and does not use live fixtures, league tables, or current match data. Prediction history is stored in the browser using localStorage.

For a genuine prediction system, connect this interface to a backend or implement a properly trained model and feed it verified historical Premier League data. Update the team list for the season you are studying.
