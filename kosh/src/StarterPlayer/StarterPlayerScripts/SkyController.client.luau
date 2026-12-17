-- SkyController
-- Түрі: LocalScript
-- Орны: StarterPlayer > StarterPlayerScripts
-- Міндеті: жұлдыздарды салу және оларды Темірқазықтың айналасында айналдыру.
--
-- Қалай жұмыс істейді:
--   1) Камераның ішіне көрінбейтін кішкентай «зәкір» бөлік (Part) қоямыз.
--   2) Әр жұлдыз — зәкірге ілінген Attachment + BillboardGui (кішкентай дөңгелек).
--      Attachment зәкірден Config.Sky.Radius қашықтықта, сфераның бетінде тұрады.
--   3) Әр кадрда зәкірді камераның орнына апарып, аспанның бұрышына бұрамыз.
--      Сонда бүкіл аспан бір қозғалыспен айналады және камерадан ешқашан алыстамайды.
--   4) Секундына бірнеше рет әр жұлдыздың жарығын жаңартамыз:
--      көкжиекке жақындаса күңгірттенеді, ал төмен түссе жоғалады; кейбірі жыпылықтайды.
--
-- BillboardGui түнгі тұманға (Atmosphere) батпайды, сондықтан жұлдыздар анық көрінеді.

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local SkyData = require(Shared:WaitForChild("SkyData"))
local SkyMath = require(Shared:WaitForChild("SkyMath"))

local player = Players.LocalPlayer

-- Жарқылдың (Glow) мөлдірлігі: 0.2 = өте әлсіз шұғыла.
local GLOW_ALPHA = 0.2

type StarRecord = {
	Gui: BillboardGui,
	Dot: Frame,
	Glow: Frame?,
	LocalDirection: Vector3,
	BaseSize: number,
	GlowSize: number,
	BaseAlpha: number,
	Twinkle: number,
	Phase: number,
	Speed: number,
	LastAlpha: number,
	Visible: boolean,
}

local stars: { StarRecord } = {}

-- «Аспанға қарау» режимінде жұлдыздар айқындалады. Қалыпты күйде 1.
local alphaBoost = 1

-- Соңғы есептелген аспан күйі (жарықты жаңартқанда қолданамыз).
local currentRotation = 0
local currentSkyFrame = SkyMath.getSkyFrame(0)

----------------------------------------------------------------
-- 1) Аспан зәкірі
----------------------------------------------------------------
local anchor = Instance.new("Part")
anchor.Name = "KoshSkyAnchor"
anchor.Anchored = true
anchor.CanCollide = false
anchor.CanQuery = false -- камера мен сәулелер оны «көрмейді»
anchor.CanTouch = false
anchor.CastShadow = false
anchor.Transparency = 1
anchor.Size = Vector3.new(0.2, 0.2, 0.2)
anchor.Parent = workspace.CurrentCamera

-- Камера ауысып кетсе (сирек болады), зәкірді жаңа камераға көшіреміз.
workspace:GetPropertyChangedSignal("CurrentCamera"):Connect(function()
	if workspace.CurrentCamera then
		anchor.Parent = workspace.CurrentCamera
	end
end)

----------------------------------------------------------------
-- 2) Бір жұлдызды салу
----------------------------------------------------------------
-- Жыпылықтаудың кездейсоқ фазасы. Бұл тек әсемдік үшін,
-- ойыншылар арасында бірдей болуы міндетті емес.
local twinkleRandom = Random.new()

local function makeCircle(size: number, color: Color3, zIndex: number): Frame
	local frame = Instance.new("Frame")
	frame.AnchorPoint = Vector2.new(0.5, 0.5)
	frame.Position = UDim2.fromScale(0.5, 0.5)
	frame.Size = UDim2.fromOffset(size, size)
	frame.BackgroundColor3 = color
	frame.BorderSizePixel = 0
	frame.ZIndex = zIndex

	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0.5, 0) -- толық дөңгелек
	corner.Parent = frame

	return frame
end

local function createStar(data: { [string]: any })
	local direction = SkyMath.localDirection(data.Pd, data.H)

	local attachment = Instance.new("Attachment")
	attachment.Name = data.Name
	attachment.Position = direction * Config.Sky.Radius
	attachment.Parent = anchor

	-- BillboardGui-дің өлшемі режимдегі үлкейген жұлдызға да жететіндей болсын.
	local boxSize = math.ceil(math.max(data.Size, data.Glow) * Config.SkyView.StarBoost) + 2

	local gui = Instance.new("BillboardGui")
	gui.Name = "StarGui"
	gui.Size = UDim2.fromOffset(boxSize, boxSize)
	gui.AlwaysOnTop = false -- таулар мен адамдар жұлдызды жаба алады
	gui.LightInfluence = 0 -- жұлдыз түнгі қараңғыдан күңгірттенбейді
	gui.Adornee = attachment
	gui.Parent = attachment

	local glow: Frame? = nil
	if data.Glow > 0 then
		local glowFrame = makeCircle(data.Glow, data.Color, 1)
		glowFrame.BackgroundTransparency = 1 - GLOW_ALPHA
		glowFrame.Parent = gui
		glow = glowFrame
	end

	local dot = makeCircle(data.Size, data.Color, 2)
	dot.BackgroundTransparency = data.Transparency
	dot.Parent = gui

	table.insert(stars, {
		Gui = gui,
		Dot = dot,
		Glow = glow,
		LocalDirection = direction,
		BaseSize = data.Size,
		GlowSize = data.Glow,
		BaseAlpha = 1 - data.Transparency,
		Twinkle = data.Twinkle,
		Phase = twinkleRandom:NextNumber(0, math.pi * 2),
		Speed = twinkleRandom:NextNumber(1.5, 4),
		LastAlpha = -1,
		Visible = true,
	})
end

----------------------------------------------------------------
-- 3) Барлық жұлдызды салу
----------------------------------------------------------------
for _, data in SkyData.KeyStars do
	createStar(data)
end
for _, data in SkyData.Background do
	createStar(data)
end

----------------------------------------------------------------
-- 4) Жұлдыздардың жарығын жаңарту
----------------------------------------------------------------
local horizonFadeSin = math.sin(math.rad(Config.Sky.HorizonFade))

local function updateBrightness(skyFrame: CFrame, time: number)
	for _, star in stars do
		-- Жұлдыздың әлемдегі бағыты. Y — оның көкжиектен биіктігіне байланысты.
		local worldDirection = skyFrame:VectorToWorldSpace(star.LocalDirection)
		local horizon = math.clamp(worldDirection.Y / horizonFadeSin, 0, 1)

		if horizon <= 0 then
			-- Көкжиектен төмен: көрсетпейміз.
			if star.Visible then
				star.Gui.Enabled = false
				star.Visible = false
			end
		else
			if not star.Visible then
				star.Gui.Enabled = true
				star.Visible = true
				star.LastAlpha = -1
			end

			-- Жыпылықтау: жарық аздап азайып-көбейіп тұрады.
			local twinkle = 1 - star.Twinkle * (0.5 + 0.5 * math.sin(time * star.Speed + star.Phase))
			local alpha = math.clamp(star.BaseAlpha * horizon * twinkle * alphaBoost, 0, 1)

			-- Өзгеріс аз болса, қасиетті қайта жазбаймыз (телефонға жеңіл болсын).
			if math.abs(alpha - star.LastAlpha) > 0.01 then
				star.LastAlpha = alpha
				star.Dot.BackgroundTransparency = 1 - alpha
				local glow = star.Glow
				if glow then
					glow.BackgroundTransparency = 1 - GLOW_ALPHA * horizon * twinkle
				end
			end
		end
	end
end

----------------------------------------------------------------
-- 5) «Аспанға қарау» режимі: жұлдыздарды үлкейту
-- CameraController ойыншыға «SkyViewActive» атрибутын қояды.
----------------------------------------------------------------
local function setSkyView(active: boolean)
	local sizeBoost = if active then Config.SkyView.StarBoost else 1
	alphaBoost = if active then Config.SkyView.StarBoost else 1

	for _, star in stars do
		local size = math.floor(star.BaseSize * sizeBoost + 0.5)
		star.Dot.Size = UDim2.fromOffset(size, size)
		local glow = star.Glow
		if glow then
			local glowSize = math.floor(star.GlowSize * sizeBoost + 0.5)
			glow.Size = UDim2.fromOffset(glowSize, glowSize)
		end
		star.LastAlpha = -1 -- келесі жаңартуда жарықты міндетті түрде қайта есептейміз
	end
end

player:GetAttributeChangedSignal("SkyViewActive"):Connect(function()
	setSkyView(player:GetAttribute("SkyViewActive") == true)
end)

----------------------------------------------------------------
-- 6) Тексеруге арналған жазу: аспан бұрышы
----------------------------------------------------------------
local debugLabel: TextLabel? = nil
if Config.Debug.ShowSkyAngle then
	local screenGui = Instance.new("ScreenGui")
	screenGui.Name = "KoshSkyDebug"
	screenGui.ResetOnSpawn = false

	local label = Instance.new("TextLabel")
	label.Position = UDim2.fromOffset(8, 8)
	label.Size = UDim2.fromOffset(240, 26)
	label.BackgroundColor3 = Color3.new(0, 0, 0)
	label.BackgroundTransparency = 0.5
	label.TextColor3 = Color3.new(1, 1, 1)
	label.Font = Enum.Font.GothamMedium
	label.TextSize = 14
	label.Text = "Аспан: ..."
	label.Parent = screenGui

	screenGui.Parent = player:WaitForChild("PlayerGui")
	debugLabel = label
end

----------------------------------------------------------------
-- 7) Әр кадр: зәкірді камераға апарып, аспанды бұру
-- Камера өз орнын есептеп болғаннан кейін іске қосылады (Camera + 1).
----------------------------------------------------------------
RunService:BindToRenderStep("KoshSky", Enum.RenderPriority.Camera.Value + 1, function()
	local camera = workspace.CurrentCamera
	if not camera then
		return
	end
	currentRotation = SkyMath.getCurrentRotation()
	currentSkyFrame = SkyMath.getSkyFrame(currentRotation)
	anchor.CFrame = CFrame.new(camera.CFrame.Position) * currentSkyFrame
end)

----------------------------------------------------------------
-- 8) Жарықты жаңарту циклі (секундына Config.Sky.BrightnessUpdateRate рет)
----------------------------------------------------------------
print(string.format("[SkyController] %d жұлдыз салынды.", #stars))

local updateInterval = 1 / Config.Sky.BrightnessUpdateRate
while true do
	updateBrightness(currentSkyFrame, os.clock())

	if debugLabel then
		local rawNight = ReplicatedStorage:GetAttribute("NightNumber")
		local nightNumber: number = if typeof(rawNight) == "number" then rawNight else 0
		debugLabel.Text = string.format("Аспан: %.1f°   Түн №%d", currentRotation, nightNumber)
	end

	task.wait(updateInterval)
end
