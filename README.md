# Fast Todo (vanilla JS, 5 pages)

## Run
    python3 -m http.server 8000
Open http://localhost:8000

## See before and after
Settings > Turn slow mode on. Every page reloads with a simulated 2.5s block.
Turn it off to get instant page switching.

## Push to a private GitHub repo
    git init && git add . && git commit -m "Fast multi-page todo"
    gh repo create fast-todo --private --source=. --push

## Put it online
Import the private repo in Netlify (no build command, publish directory: root).
The website itself is public even though the code is private.
