@echo off
title DRIZZL deploy
cd /d "%~dp0"
set "OWNER=ekamixbysow"
set "REPO=drizzl"
where git >nul 2>nul
if errorlevel 1 set "PATH=%PATH%;%ProgramFiles%\Git\cmd;%LocalAppData%\Programs\Git\cmd"
where git >nul 2>nul
if errorlevel 1 (
  echo   Git was not found. Install it from https://git-scm.com and run this again.
  goto end
)
if not exist ".git" git init -b main
if errorlevel 1 goto failed
git config user.name "%OWNER%"
git config user.email "%OWNER%@users.noreply.github.com"
git config http.postBuffer 157286400
git config http.version HTTP/1.1
git config core.safecrlf false
git remote remove origin >nul 2>nul
git remote add origin "https://%OWNER%@github.com/%OWNER%/%REPO%.git"
git add -A
git diff --cached --quiet
if errorlevel 1 git commit -q -m "Update DRIZZL site"
echo.
echo   Uploading to github.com/%OWNER%/%REPO%
echo   If a GitHub window opens, sign in as %OWNER%.
echo.
git push -u origin main
if errorlevel 1 goto failed
git subtree push --prefix dist origin gh-pages
if errorlevel 1 goto failed
echo.
echo   Uploaded. The site will be at https://%OWNER%.github.io/%REPO%/
echo   First time only: in the page that opens, set Branch to gh-pages and press Save.
start "" "https://github.com/%OWNER%/%REPO%/settings/pages"
goto end
:failed
echo.
echo   The upload did not finish. Send a picture of this window to Claude.
:end
echo.
pause
