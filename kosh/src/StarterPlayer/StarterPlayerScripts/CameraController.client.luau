-- CameraController
-- Түрі: LocalScript
-- Орны: StarterPlayer > StarterPlayerScripts
-- Міндеті: «Аспанға қарау» режимі.
--
-- Q (ПК), Y (геймпад) немесе «Аспан» батырмасы (телефон) режимді қосады/өшіреді:
--   * камера бірінші жаққа (көзбен көргендей) ауысады да, 40° жоғары көтеріледі;
--   * көру бұрышы кеңейеді, көкжиектегі тұман әлсірейді;
--   * жұлдыздар үлкейіп, айқындалады (оны SkyController істейді);
--   * кейіпкер тоқтап тұрады — жұлдызшы аспанды тұрып оқиды.
-- Қайта басқанда бәрі бұрынғы күйіне оралады.

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ContextActionService = game:GetService("ContextActionService")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local SkyMath = require(Shared:WaitForChild("SkyMath"))

local player = Players.LocalPlayer

local ACTION_NAME = "KoshSkyView"
local TILT_STEP_NAME = "KoshSkyViewTilt"

local tweenInfo = TweenInfo.new(Config.SkyView.TweenTime, Enum.EasingStyle.Sine, Enum.EasingDirection.Out)

local active = false

-- Режимге кірмей тұрғандағы баптаулар (шыққанда қайтарамыз).
local saved = {
	CameraMode = Enum.CameraMode.Classic,
	MinZoom = 0.5,
	Zoom = 12,
	FieldOfView = 70,
	Haze = 1,
	Humanoid = nil :: Humanoid?,
	WalkSpeed = 16,
	JumpPower = 50,
	JumpHeight = 7.2,
}

-- Камераны қашықтатып жатқанда уақытша өзгерткен ең аз қашықтық.
local pendingMinZoom: number? = nil

local function getHumanoid(): Humanoid?
	local character = player.Character
	if character then
		return character:FindFirstChildOfClass("Humanoid")
	end
	return nil
end

local function tween(object: Instance, properties: { [string]: any })
	TweenService:Create(object, tweenInfo, properties):Play()
end

----------------------------------------------------------------
-- Камераны жоғары көтеру
-- Камера модулі өз жұмысын бітірген соң бір рет іске қосылады.
-- Ары қарай Roblox камерасы осы бағыттан бастап тінтуір/саусақпен басқарылады.
----------------------------------------------------------------
local function tiltCameraUp()
	RunService:BindToRenderStep(TILT_STEP_NAME, Enum.RenderPriority.Camera.Value + 2, function()
		RunService:UnbindFromRenderStep(TILT_STEP_NAME)
		if not active then
			return
		end
		local camera = workspace.CurrentCamera
		local position = camera.CFrame.Position
		local look = camera.CFrame.LookVector

		-- Қазір қарап тұрған жағымызды сақтаймыз, тек жоғары көтерілеміз.
		local flat = Vector3.new(look.X, 0, look.Z)
		if flat.Magnitude < 0.01 then
			flat = SkyMath.North
		end
		local level = CFrame.lookAt(position, position + flat.Unit)
		camera.CFrame = level * CFrame.Angles(math.rad(Config.SkyView.StartPitch), 0, 0)
	end)
end

----------------------------------------------------------------
-- Режимге кіру
----------------------------------------------------------------
local function enterSkyView()
	if active then
		return
	end
	local camera = workspace.CurrentCamera
	if not camera then
		return
	end
	active = true

	-- Камера баптауларын сақтау
	saved.CameraMode = player.CameraMode
	saved.MinZoom = pendingMinZoom or player.CameraMinZoomDistance
	pendingMinZoom = nil
	player.CameraMinZoomDistance = saved.MinZoom
	saved.Zoom = math.clamp(
		(camera.CFrame.Position - camera.Focus.Position).Magnitude,
		saved.MinZoom,
		player.CameraMaxZoomDistance
	)
	saved.FieldOfView = camera.FieldOfView

	-- Кейіпкерді тоқтату
	local humanoid = getHumanoid()
	saved.Humanoid = humanoid
	if humanoid then
		saved.WalkSpeed = humanoid.WalkSpeed
		saved.JumpPower = humanoid.JumpPower
		saved.JumpHeight = humanoid.JumpHeight
		humanoid.WalkSpeed = 0
		humanoid.JumpPower = 0
		humanoid.JumpHeight = 0
	end

	-- Тұманды әлсірету (тек осы ойыншының экранында)
	local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere")
	if atmosphere then
		saved.Haze = atmosphere.Haze
		tween(atmosphere, { Haze = Config.SkyView.Haze })
	end

	-- Бірінші жақ, кең көру бұрышы, жоғары көтерілу
	player.CameraMode = Enum.CameraMode.LockFirstPerson
	tween(camera, { FieldOfView = Config.SkyView.FieldOfView })
	tiltCameraUp()

	-- SkyController жұлдыздарды айқындасын
	player:SetAttribute("SkyViewActive", true)
end

----------------------------------------------------------------
-- Режимнен шығу
----------------------------------------------------------------
local function exitSkyView()
	if not active then
		return
	end
	active = false

	local camera = workspace.CurrentCamera

	-- Камераны бұрынғы күйге қайтару
	player.CameraMode = saved.CameraMode
	if camera then
		tween(camera, { FieldOfView = saved.FieldOfView })
	end

	-- Камераны бұрынғы қашықтыққа шығару: ең аз қашықтықты уақытша үлкейтеміз,
	-- камера артқа шегінген соң, бұрынғы мәнін қайтарамыз.
	local minZoom = saved.MinZoom
	pendingMinZoom = minZoom
	player.CameraMinZoomDistance = math.max(saved.Zoom, minZoom)
	task.delay(0.3, function()
		if not active and pendingMinZoom == minZoom then
			player.CameraMinZoomDistance = minZoom
			pendingMinZoom = nil
		end
	end)

	-- Кейіпкерді қайта жүргізу (тек сол кейіпкер болса)
	local humanoid = getHumanoid()
	if humanoid and humanoid == saved.Humanoid then
		humanoid.WalkSpeed = saved.WalkSpeed
		humanoid.JumpPower = saved.JumpPower
		humanoid.JumpHeight = saved.JumpHeight
	end
	saved.Humanoid = nil

	-- Тұманды қайтару
	local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere")
	if atmosphere then
		tween(atmosphere, { Haze = saved.Haze })
	end

	player:SetAttribute("SkyViewActive", false)
end

----------------------------------------------------------------
-- Батырманы байлау
-- Үшінші параметр true болса, телефонда экранға батырма шығады.
----------------------------------------------------------------
local function onSkyViewAction(_actionName: string, inputState: Enum.UserInputState, _inputObject: InputObject)
	if inputState == Enum.UserInputState.Begin then
		if active then
			exitSkyView()
		else
			enterSkyView()
		end
	end
	return Enum.ContextActionResult.Sink
end

ContextActionService:BindAction(ACTION_NAME, onSkyViewAction, true, Config.SkyView.Key, Config.SkyView.GamepadButton)
ContextActionService:SetTitle(ACTION_NAME, Config.SkyView.ButtonTitle)

-- Кейіпкер өліп, қайта пайда болса — режимнен шығамыз.
player.CharacterAdded:Connect(function()
	if active then
		exitSkyView()
	end
end)

player:SetAttribute("SkyViewActive", false)
print("[CameraController] «Аспанға қарау» режимі дайын: Q / Y / «Аспан» батырмасы.")
