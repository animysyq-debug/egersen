-- SkyMath
-- Түрі: ModuleScript
-- Орны: ReplicatedStorage > Shared > SkyMath
-- Міндеті: аспанның барлық есебі бір жерде.
-- Клиент (SkyController) жұлдыз салу үшін, ал кейін сервер (ThreatService)
-- Жетіқарақшының қаншалықты төмен түскенін білу үшін осы модульді қолданады.
--
-- Жұлдыздың орны екі санмен беріледі:
--   Pd — Темірқазықтан қашықтық (градус). 0 = дәл Темірқазықта.
--   H  — Темірқазықтың айналасындағы бұрыш (градус), түн басындағы күйі.
--        90 = Темірқазықтың тура үстінде, 270 = тура астында,
--        0 = оң жағында (шығыс), 180 = сол жағында (батыс).

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(script.Parent.Config)

local SkyMath = {}

-- Солтүстік бағыты: Roblox-та -Z осі.
SkyMath.North = Vector3.new(0, 0, -1)

-- Темірқазыққа қарай бағыт (солтүстік, 45° биіктік).
local poleElevation = math.rad(Config.Sky.PoleElevation)
SkyMath.PoleDirection = Vector3.new(0, math.sin(poleElevation), -math.cos(poleElevation))

-- «Аспан жүйесі»: оның алдыңғы осі (LookVector) Темірқазыққа қарайды.
-- Аспан осы жүйенің алдыңғы осі бойымен айналады.
SkyMath.PoleFrame = CFrame.lookAt(Vector3.zero, SkyMath.PoleDirection)

-- Жұлдыздың аспан жүйесіндегі бағыты (ұзындығы 1 вектор).
function SkyMath.localDirection(pd: number, h: number): Vector3
	local p = math.rad(pd)
	local a = math.rad(h)
	-- Z осі минус таңбалы, себебі Roblox-та «алдыңғы» бағыт = -Z.
	return Vector3.new(math.sin(p) * math.cos(a), math.sin(p) * math.sin(a), -math.cos(p))
end

-- Түннің басынан бергі айналу бұрышы (градус): 0-ден NightRotation-ға дейін.
function SkyMath.getRotation(now: number, nightStart: number, nightLength: number): number
	if nightLength <= 0 then
		return 0
	end
	local progress = math.clamp((now - nightStart) / nightLength, 0, 1)
	return progress * Config.Sky.NightRotation
end

-- Қазіргі айналу бұрышы. Сервер ReplicatedStorage-қа жазған атрибуттарды оқиды.
-- workspace:GetServerTimeNow() барлық ойыншыда бірдей уақыт береді,
-- сондықтан аспан да бәрінде бірдей болады.
function SkyMath.getCurrentRotation(): number
	local nightStart = ReplicatedStorage:GetAttribute("NightStartTime")
	local nightLength = ReplicatedStorage:GetAttribute("NightLength")
	if typeof(nightStart) ~= "number" or typeof(nightLength) ~= "number" then
		return 0 -- түн әлі басталмаған
	end
	return SkyMath.getRotation(workspace:GetServerTimeNow(), nightStart, nightLength)
end

-- Түннің қанша бөлігі өтті: 0 = басы, 1 = соңы.
function SkyMath.getNightProgress(): number
	return SkyMath.getCurrentRotation() / Config.Sky.NightRotation
end

-- Айналған аспан жүйесі (тек бұрылыс, орны жоқ).
-- Аспан солтүстікке қараған адамға сағат тіліне қарсы айналады.
function SkyMath.getSkyFrame(rotation: number): CFrame
	return SkyMath.PoleFrame * CFrame.Angles(0, 0, math.rad(rotation))
end

-- Жұлдыздың әлемдегі бағыты берілген айналу бұрышында.
function SkyMath.worldDirection(pd: number, h: number, rotation: number): Vector3
	return SkyMath.getSkyFrame(rotation):VectorToWorldSpace(SkyMath.localDirection(pd, h))
end

-- Бағыттың көкжиектен биіктігі (градус). Теріс болса — көкжиектен төмен.
function SkyMath.elevation(direction: Vector3): number
	return math.deg(math.asin(math.clamp(direction.Y, -1, 1)))
end

return SkyMath
