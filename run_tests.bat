@echo off
cd /d c:\Users\AKE\Downloads\Encore\Encore\server
set TEST_MONGO_URI=mongodb://127.0.0.1:27018/encore_test
call node node_modules\vitest\vitest.mjs run > c:\Users\AKE\Downloads\Encore\Encore\test_log.txt 2>&1
echo TEST_EXIT=%ERRORLEVEL% >> c:\Users\AKE\Downloads\Encore\Encore\test_log.txt
