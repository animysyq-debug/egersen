-- LightingSetup
-- Түрі: Script
-- Орны: ServerScriptService
-- Міндеті: ойын басталғанда әлемді түнгі көрініске келтіру
-- және Roblox-тың өз жұлдыздарын, айын, күнін өшіру.
-- Біздің жұлдыздарды кейін SkyController (LocalScript) өзі салады.

local Lighting = game:GetService("Lighting")

-- Көмекші функция: Lighting ішінен керекті объектіні табу,
-- ал жоқ болса — жаңасын жасап, Lighting ішіне салу.
local function getOrCreate(className: string, name: string): Instance
	local existing = Lighting:FindFirstChildOfClass(className)
	if existing then
		return existing
	end
	local created = Instance.new(className)
	created.Name = name
	created.Parent = Lighting
	return created
end

----------------------------------------------------------------
-- 1) Уақыт: түн ортасы
----------------------------------------------------------------
Lighting.ClockTime = 0

----------------------------------------------------------------
-- 2) Жалпы жарық: қараңғы, бірақ ойыншы жерді көре алатындай
----------------------------------------------------------------
Lighting.Brightness = 1
Lighting.Ambient = Color3.fromRGB(20, 24, 45) -- көлеңкедегі жарық (қою көк)
Lighting.OutdoorAmbient = Color3.fromRGB(45, 50, 90) -- ашық жердегі жарық
Lighting.EnvironmentDiffuseScale = 0.2
Lighting.EnvironmentSpecularScale = 0.2
Lighting.ExposureCompensation = 0
Lighting.GlobalShadows = true

----------------------------------------------------------------
-- 3) Аспан (Sky): Roblox-тың жұлдыздарын, айы мен күнін өшіреміз
----------------------------------------------------------------
local sky = getOrCreate("Sky", "Sky") :: Sky
sky.StarCount = 0 -- Roblox-тың өз жұлдыздары жоқ
sky.CelestialBodiesShown = false -- ай мен күн көрінбейді

----------------------------------------------------------------
-- 4) Атмосфера: көкжиектегі көк-күлгін түнгі тұман
-- Түстер құжаттағы палитрадан: #2A1F4D (күлгін), #0B1330 (қою көк)
----------------------------------------------------------------
local atmosphere = getOrCreate("Atmosphere", "Atmosphere") :: Atmosphere
atmosphere.Density = 0.3
atmosphere.Offset = 0.1
atmosphere.Color = Color3.fromRGB(42, 31, 77)
atmosphere.Decay = Color3.fromRGB(11, 19, 48)
atmosphere.Glare = 0
atmosphere.Haze = 1

----------------------------------------------------------------
-- 5) Күн сәулесі эффектісі түнде керек емес
----------------------------------------------------------------
local sunRays = Lighting:FindFirstChildOfClass("SunRaysEffect")
if sunRays then
	sunRays.Enabled = false
end

----------------------------------------------------------------
-- 6) Түс түзету: бәріне сәл көкшіл түнгі реңк береміз
----------------------------------------------------------------
local colorCorrection = getOrCreate("ColorCorrectionEffect", "NightColor") :: ColorCorrectionEffect
colorCorrection.Enabled = true
colorCorrection.TintColor = Color3.fromRGB(200, 210, 255)
colorCorrection.Saturation = -0.1
colorCorrection.Contrast = 0.05
colorCorrection.Brightness = 0

print("[LightingSetup] Түнгі жарық қосылды. Roblox жұлдыздары өшірілді.")
