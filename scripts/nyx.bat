@echo off
title nyx dev

set NODE_ENV=development
set NYX_DEV=1
set ELECTRON_ENABLE_LOGGING=1
set ELECTRON_ENABLE_STACK_DUMPING=1

pushd %~dp0\..
node .\node_modules\gulp\bin\gulp.js electron
..\Electron-Build\Nyx.exe . %*
popd