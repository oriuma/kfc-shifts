# Shiftkit

[Open the shift calculator](https://oriuma.github.io/kfc-shifts/)

An independent calculator for KFC team members using GIR Staff. The interface is available in Ukrainian, Polish, English and Russian.

1. Choose your language and the year shown in the schedule.
2. Select portrait screenshots of **Worked Time** and **Shifts** or **Czas pracy** and **Zmiany** from GIR Staff. Include each full shift card at least once.
3. Check the dates and durations. Tap a shift to edit it or add a missed shift manually. For worked shifts you can enter just the date and paid duration, e.g. `7:05`, `705` or `7 godz 5 min`.

Worked Time already accounts for breaks. Scheduled shifts deduct 10 minutes by default, editable for each shift. Each date counts once and worked time replaces the plan. The optional hourly estimate uses a single PLN rate.

Images are processed locally using digit templates. The calculator does not save images or shift data to a server. Reloading clears the current session.

## Build

Run `node build.cjs` followed by `node test.cjs` using Node.js 22 or newer. Open `dist/index.html` in a browser. No package installation is needed.

GitHub Actions tests the calculator and deploys the standalone HTML file to GitHub Pages from main. Set the Pages source to GitHub Actions.

This project is independent of KFC and GIR Staff.
