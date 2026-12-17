# KÖSH: Follow the Iron Star — Roblox жобасы

Гейм-дизайн құжаты: https://claude.ai/artifact/N5zqS7VKXTkGfhwrZu3jKS

## Қалай ашу керек (ең оңай жолы)

1. `build/KOSH.rbxlx` файлын жүктеп ал.
2. Roblox Studio → **File → Open from File…** → `KOSH.rbxlx`.
3. **File → Save to Roblox As…** → атын `KÖSH` қой (бір рет қана).
4. **Play** (F5).

## Скрипттер

| Аты | Түрі | Studio-дағы орны |
|---|---|---|
| Config | ModuleScript | ReplicatedStorage › Shared › Config |
| SkyMath | ModuleScript | ReplicatedStorage › Shared › SkyMath |
| SkyData | ModuleScript | ReplicatedStorage › Shared › SkyData |
| LightingSetup | Script | ServerScriptService › LightingSetup |
| NightClock | Script | ServerScriptService › NightClock |
| SkyController | LocalScript | StarterPlayer › StarterPlayerScripts › SkyController |
| CameraController | LocalScript | StarterPlayer › StarterPlayerScripts › CameraController |

`src/` ішіндегі файл аттарының соңы Rojo ережесі бойынша түрін білдіреді:
`.server.luau` = Script, `.client.luau` = LocalScript, жай `.luau` = ModuleScript.

## Файлды қайта жинау (кейін, Rojo керек болса)

```
rojo build default.project.json -o build/KOSH.rbxlx
```
