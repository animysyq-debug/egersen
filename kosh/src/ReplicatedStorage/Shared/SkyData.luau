-- SkyData
-- Түрі: ModuleScript
-- Орны: ReplicatedStorage > Shared > SkyData
-- Міндеті: аспандағы барлық жұлдыздың тізімі.
--
-- Әр жұлдыздың өрістері:
--   Name         — аты (тексеру кезінде Explorer-де көрінеді)
--   Pd, H        — орны (түсіндірмесі SkyMath-та)
--   Size         — экрандағы өлшемі (пиксель)
--   Color        — түсі
--   Transparency — мөлдірлігі (0 = айқын, 1 = көрінбейді)
--   Glow         — айналасындағы жарқыл өлшемі (пиксель), 0 = жарқылсыз
--   Twinkle      — жыпылықтау күші (0 = жыпылықтамайды)
--
-- Жетіқарақшы мен Үркер — нағыз аспандағы координаттардан есептелген,
-- сондықтан шөміштің пішіні шынайы, ал шетіндегі екі жұлдыз
-- (Дубхе мен Мерак) дәл Темірқазыққа нұсқайды.

local SkyMath = require(script.Parent.SkyMath)
local Config = require(script.Parent.Config)

local SkyData = {}

-- Түстер (құжаттағы палитрадан)
local STAR_WHITE = Color3.fromRGB(232, 238, 255) -- #E8EEFF ақ-күміс
local POLARIS_GOLD = Color3.fromRGB(255, 228, 160) -- Темірқазық: сәл сарғыш
local PLEIADES_BLUE = Color3.fromRGB(205, 220, 255) -- Үркер: көкшіл-ақ

----------------------------------------------------------------
-- Темірқазық — аспанның қозғалмайтын темір қазығы
----------------------------------------------------------------
SkyData.Polaris = {
	Name = "Temirkazyk",
	Pd = 0,
	H = 0,
	Size = 7,
	Color = POLARIS_GOLD,
	Transparency = 0,
	Glow = 26,
	Twinkle = 0,
}

----------------------------------------------------------------
-- Жетіқарақшы — жеті ұры (шөміш пішіні)
-- Түн басында шөміш Темірқазықтың үстінде тұрады,
-- түн соңында оның астына, көкжиекке жақын түседі.
----------------------------------------------------------------
local function dipperStar(name: string, pd: number, h: number, size: number): { [string]: any }
	return {
		Name = name,
		Pd = pd,
		H = h,
		Size = size,
		Color = STAR_WHITE,
		Transparency = 0.05,
		Glow = 14,
		Twinkle = 0.08,
	}
end

SkyData.Dipper = {
	dipperStar("Dipper1_Dubhe", 28.25, 109.08, 6), -- нұсқағыш жұлдыз (Темірқазыққа жақыны)
	dipperStar("Dipper2_Merak", 33.62, 109.55, 5), -- нұсқағыш жұлдыз
	dipperStar("Dipper3_Phecda", 36.31, 96.55, 5),
	dipperStar("Dipper4_Megrez", 32.97, 91.15, 4),
	dipperStar("Dipper5_Alioth", 34.04, 81.50, 6),
	dipperStar("Dipper6_Mizar", 35.07, 74.03, 5),
	dipperStar("Dipper7_Alkaid", 40.69, 68.12, 5), -- шөміш сабының ұшы
}

----------------------------------------------------------------
-- Үркер — шоғыр жұлдыз, маусым мен уақыттың белгісі
-- Түн ортасында солтүстік-шығыстан көтеріледі.
-- Көзге көрінуі үшін шоғыр нағыз өлшемінен 2,5 есе үлкейтілген.
----------------------------------------------------------------
local function pleiadesStar(name: string, pd: number, h: number, size: number): { [string]: any }
	return {
		Name = name,
		Pd = pd,
		H = h,
		Size = size,
		Color = PLEIADES_BLUE,
		Transparency = 0.1,
		Glow = 8,
		Twinkle = 0.12,
	}
end

SkyData.Pleiades = {
	pleiadesStar("Urker1_Alcyone", 65.89, 242.93, 4),
	pleiadesStar("Urker2_Atlas", 66.02, 241.88, 3),
	pleiadesStar("Urker3_Electra", 65.87, 244.56, 3),
	pleiadesStar("Urker4_Maia", 65.23, 243.96, 3),
	pleiadesStar("Urker5_Merope", 66.28, 243.65, 3),
	pleiadesStar("Urker6_Taygeta", 64.98, 244.35, 3),
	pleiadesStar("Urker7_Pleione", 65.81, 241.86, 2),
}

----------------------------------------------------------------
-- Негізгі жұлдыздардың бір тізімі (салуға ыңғайлы болу үшін)
----------------------------------------------------------------
SkyData.KeyStars = { SkyData.Polaris }
for _, star in SkyData.Dipper do
	table.insert(SkyData.KeyStars, star)
end
for _, star in SkyData.Pleiades do
	table.insert(SkyData.KeyStars, star)
end

----------------------------------------------------------------
-- Фондағы ұсақ жұлдыздар
-- Олар қолмен емес, «сидпен» жасалады: сид бірдей болғандықтан,
-- барлық ойыншыда жұлдыздар дәл бір орында тұрады.
----------------------------------------------------------------

-- Темірқазыққа өте жақын фон жұлдызы болмасын (ол жалғыз әрі айқын тұрсын).
local POLE_CLEAR_ZONE = 6 -- градус
-- Мына қашықтықтан ары жұлдыздар ешқашан көкжиектен көтерілмейді, оларды салмаймыз.
local MAX_POLAR_DISTANCE = 90 + Config.Sky.PoleElevation
-- Негізгі жұлдыздарға тым жақын фон жұлдызы болмасын (шөміштің пішіні бұзылмасын).
local KEY_STAR_CLEAR_ZONE = 2.5 -- градус

local keyDirections = {}
for _, star in SkyData.KeyStars do
	table.insert(keyDirections, SkyMath.localDirection(star.Pd, star.H))
end
local keyClearCos = math.cos(math.rad(KEY_STAR_CLEAR_ZONE))

local function isNearKeyStar(direction: Vector3): boolean
	for _, keyDirection in keyDirections do
		if direction:Dot(keyDirection) > keyClearCos then
			return true
		end
	end
	return false
end

-- Фон жұлдыздарының түстері: көбі ақ, азы көкшіл немесе жылы.
local BACKGROUND_COLORS = {
	STAR_WHITE,
	STAR_WHITE,
	STAR_WHITE,
	Color3.fromRGB(200, 215, 255), -- көкшіл
	Color3.fromRGB(255, 236, 210), -- жылы
}

local function generateBackground(): { { [string]: any } }
	local rng = Random.new(Config.Sky.BackgroundSeed)
	local stars = {}

	-- Сфера бетінде біркелкі тарату үшін cos(Pd) кездейсоқ алынады.
	local cosMin = math.cos(math.rad(MAX_POLAR_DISTANCE))
	local cosMax = math.cos(math.rad(POLE_CLEAR_ZONE))

	local attempts = 0
	while #stars < Config.Sky.BackgroundStarCount and attempts < Config.Sky.BackgroundStarCount * 10 do
		attempts += 1
		local pd = math.deg(math.acos(rng:NextNumber(cosMin, cosMax)))
		local h = rng:NextNumber(0, 360)

		-- Жарықтық: көбі күңгірт, азы жарық (нағыз аспандағыдай).
		local brightness = rng:NextNumber() ^ 3
		local color = BACKGROUND_COLORS[rng:NextInteger(1, #BACKGROUND_COLORS)]
		local twinkle = rng:NextNumber(0.1, 0.35)

		if not isNearKeyStar(SkyMath.localDirection(pd, h)) then
			table.insert(stars, {
				Name = "Bg" .. (#stars + 1),
				Pd = pd,
				H = h,
				Size = math.floor(2 + brightness * 2.5 + 0.5), -- 2–4 пиксель
				Color = color,
				Transparency = 0.6 - brightness * 0.45, -- 0.15–0.6
				Glow = 0,
				Twinkle = twinkle,
			})
		end
	end

	return stars
end

SkyData.Background = generateBackground()

return SkyData
