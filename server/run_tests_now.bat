@echo off
cd /d C:\Users\AKE\Downloads\Encore\Encore\server
echo Starting MongoDB...
if not exist c:\EncoreMongo mkdir c:\EncoreMongo
start /b "" "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath c:\EncoreMongo --bind_ip 127.0.0.1 --port 27018 --logpath C:\Users\AKE\Downloads\Encore\Encore\server\mongod_dev.log --logappend --quiet
timeout /t 3 /nobreak >nul
echo Running tests...
node node_modules/vitest/vitest.mjs run > C:\tmp\test_final.txt 2>&1
echo Done. Exit code: %ERRORLEVEL%
type C:\tmp\test_final.txt