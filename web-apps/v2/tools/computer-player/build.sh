#!/bin/sh
# Builds ../../table/computer.wasm from player.cpp. Needs the Zig compiler: pip install ziglang==0.17.1
cd "$(dirname "$0")" || exit 1
python3 -m ziglang c++ -target wasm32-wasi -mexec-model=reactor -O3 -std=c++20 -fno-exceptions -Wl,--strip-all player.cpp -o ../../table/computer.wasm
