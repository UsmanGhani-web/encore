@echo off
cd /d c:\Users\AKE\Downloads\Encore\Encore\server
mkdir c:\EncoreMongo
start /b "" "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath c:\EncoreMongo --bind_ip 127.0.0.1 --port 27018 --logpath c:\Users\AKE\Downloads\Encore\Encore\server\mongod_dev.log --logappend --quiet
