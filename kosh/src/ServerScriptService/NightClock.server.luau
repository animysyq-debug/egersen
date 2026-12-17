-- NightClock
-- Түрі: Script
-- Орны: ServerScriptService
-- Міндеті: түннің қашан басталғанын барлық ойыншыға хабарлау.
--
-- Сервер ReplicatedStorage-қа екі атрибут жазады:
--   NightStartTime — түн басталған сәт (workspace:GetServerTimeNow() бойынша)
--   NightLength    — түннің ұзақтығы (секунд)
-- Әр ойыншының SkyController-і осы екеуінен аспанның бұрышын өзі есептейді.
-- Сервер уақыты бәріне ортақ болғандықтан, аспан да бәрінде бірдей болады.
--
-- 1-кезеңде түн бітісімен жаңасы басталады (тексеру үшін).
-- 5-кезеңде бұл міндетті GameLoop алады да, бұл скрипт өшіріледі.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))

-- Тексеру кезінде түн қысқа болуы мүмкін (Config.Debug).
local nightLength = Config.Debug.NightLengthOverride or Config.Night.Length

local nightNumber = 0

while true do
	nightNumber += 1

	ReplicatedStorage:SetAttribute("NightLength", nightLength)
	ReplicatedStorage:SetAttribute("NightStartTime", workspace:GetServerTimeNow())
	ReplicatedStorage:SetAttribute("NightNumber", nightNumber)

	print(string.format("[NightClock] %d-түн басталды. Ұзақтығы: %d секунд.", nightNumber, nightLength))

	task.wait(nightLength + Config.Night.PauseBetweenNights)
end
