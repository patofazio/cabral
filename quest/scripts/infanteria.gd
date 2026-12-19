extends Node3D
## Character Soldier de Quaternius. El reloj del combate controla también los clips.
var golpe_arma := 0.0
var granadero := false
var reproductor: AnimationPlayer
var anterior := ""
var tiempo := 0.0
var modelo := preload("res://constitucion/soldado.glb").instantiate() as Node3D

func _ready() -> void:
	add_child(modelo)
	modelo.scale = Vector3(0.72,0.84,0.77)
	reproductor = modelo.find_child("AnimationPlayer",true,false)
	reproductor.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	var uniforme := ShaderMaterial.new()
	uniforme.shader = preload("res://scripts/uniforme.gdshader")
	var banda := uniforme.duplicate() as ShaderMaterial
	banda.set_shader_parameter("granadero",true)
	for parte in modelo.find_children("*","MeshInstance3D",true,false):
		parte.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		parte.material_override = banda if granadero and parte.name.begins_with("ShoulderPad") else uniforme
		if parte.name == "SMG":
			parte.scale *= 0.72
	animar(0.0,"abierto",0,0,0)

func animar(dt: float, estado: String, _altura: float, golpe: float, _reloj: float) -> void:
	var clip := "Idle_Shoot"
	if estado == "muerto":
		clip = "Death"
	elif golpe > 0:
		clip = "HitReact"
	elif estado == "correr":
		clip = "Run_Gun"
	elif estado == "oculto":
		clip = "Duck"
	elif estado == "lanza":
		clip = "Punch"
	var cambio := anterior != clip
	if cambio:
		reproductor.play(clip)
		anterior = clip
		tiempo = 0.0
	elif (clip == "Duck" and tiempo >= 0.54) or (clip == "Idle_Shoot" and golpe_arma <= 0 and tiempo == 0.0) or (clip == "Death" and tiempo >= 0.75):
		return
	tiempo += dt
	var t := tiempo
	match clip:
		"Idle_Shoot":
			t = 0.07 + (0.115-golpe_arma) if golpe_arma > 0 else 0.07
			tiempo = 0 if golpe_arma <= 0 else 0.01
		"Run_Gun":
			t = fmod(t*1.22,reproductor.current_animation_length)
		"Duck":
			t = minf(t+0.24,0.78)
		"HitReact":
			t *= 1.5
	golpe_arma = maxf(0,golpe_arma-dt)
	reproductor.seek(minf(t,reproductor.current_animation_length),true)
