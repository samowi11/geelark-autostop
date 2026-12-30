# GeeLark auto-stop

Zastavuje GeeLark telefony, i kdyz neni zapnuty PC.

- Kazdych 10 minut (GitHub Actions cron) zkontroluje telefony pres GeeLark API.
- V noci 22:00-07:00 (Europe/Prague) stopne vsechny bezici telefony.
- Pres den stopne telefon, ktery bezi dele nez 120 minut.
- St behu uklada do autostop-state.json (commit zpatky do repa).

Secret GEELARK_TOKEN: Settings -> Secrets and variables -> Actions.
Manualni spusteni: Actions -> geelark-autostop -> Run workflow.

Logika bezi v geelark-autostop.mjs; workflow v .github/workflows/autostop.yml.
