extends Node3D
## Soldado con el cuerpo de Universal Base Characters y las animaciones de Universal Animation Library
## (Quaternius, CC0). Va con el cuerpo original, sin ropa: solo casco y pistola, enganchados a huesos.
## enemigo.gd lo maneja con animar(dt, estado, ...), igual que al soldado anterior.

const CUERPO := preload("res://constitucion/universal/Superhero_Male_FullBody.gltf")
const ANIMACIONES := preload("res://constitucion/universal/animaciones.glb")
const PISTOLA := preload("res://constitucion/pistola.glb")
const CLIPS := {"correr": "Jog_Fwd", "oculto": "Crouch_Idle", "asoma": "Pistol_Aim_Neutral", "abierto": "Pistol_Aim_Neutral", "lanza": "Punch_Cross", "muerto": "Death01"}

static var _biblioteca: AnimationLibrary
static var _chispa: Texture2D

var granadero := false
var golpe_arma := 0.0
var golpe_cabeza := false
var modelo: Node3D
var esqueleto: Skeleton3D
var reproductor: AnimationPlayer
var boca: Node3D
var destello: MeshInstance3D
var actual := ""
var _golpeado := false

func _ready() -> void:
	modelo = CUERPO.instantiate()
	add_child(modelo)
	esqueleto = modelo.find_children("*", "Skeleton3D", true, false)[0]
	var cuerpo: MeshInstance3D = esqueleto.get_node("SuperHero_Male")
	var piel: StandardMaterial3D = cuerpo.mesh.surface_get_material(0)
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://scripts/recluta.gdshader")
	mat.set_shader_parameter("piel", piel.albedo_texture if piel else null)
	cuerpo.material_override = mat
	_equipo()
	reproductor = AnimationPlayer.new()
	modelo.add_child(reproductor)
	if _biblioteca == null:
		var fuente: Node = ANIMACIONES.instantiate()
		var ap: AnimationPlayer = fuente.find_children("*", "AnimationPlayer", true, false)[0]
		_biblioteca = ap.get_animation_library(&"")
		fuente.free()
	reproductor.add_animation_library(&"", _biblioteca)
	# Se mueve: lo iluminan las sondas del horneado.
	for m in find_children("*", "GeometryInstance3D", true, false):
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.gi_mode = GeometryInstance3D.GI_MODE_DYNAMIC
		m.layers = 2
	pose("Crouch_Idle", 0.0)

# Engancha una pieza a un hueso, ubicada con coordenadas del cuerpo en reposo.
func enganchar(hueso: String, pieza: Node3D, en_reposo: Transform3D) -> void:
	var gancho := BoneAttachment3D.new()
	gancho.bone_name = hueso
	esqueleto.add_child(gancho)
	gancho.add_child(pieza)
	pieza.transform = esqueleto.get_bone_global_rest(esqueleto.find_bone(hueso)).affine_inverse() * en_reposo

func _tela(c: Color) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://scripts/recluta.gdshader")
	m.set_shader_parameter("con_textura", false)
	m.set_shader_parameter("tinte", c)
	return m

static func chispa() -> Texture2D:
	# destello redondo: centro blanco que se apaga hacia el borde
	if _chispa == null:
		var g := Gradient.new()
		g.set_color(0, Color(1, 0.95, 0.8, 1))
		g.set_color(1, Color(1, 0.55, 0.15, 0))
		g.add_point(0.35, Color(1, 0.75, 0.35, 0.8))
		var t := GradientTexture2D.new()
		t.gradient = g
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = Vector2(0.5, 0.5)
		t.fill_to = Vector2(1.0, 0.5)
		t.width = 64
		t.height = 64
		_chispa = t
	return _chispa

func _equipo() -> void:
	# el granadero se distingue por el casco naranja
	var color_casco := _tela(Color(0.75, 0.25, 0.04) if granadero else Color(0.2, 0.24, 0.13))
	var casco := MeshInstance3D.new()
	var esfera := SphereMesh.new()
	esfera.radius = 0.15
	esfera.height = 0.15
	esfera.is_hemisphere = true
	esfera.radial_segments = 16
	esfera.rings = 5
	esfera.material = color_casco
	casco.mesh = esfera
	enganchar("Head", casco, Transform3D(Basis.from_scale(Vector3(1.0, 1.0, 1.12)), Vector3(0, 1.705, -0.01)))
	var ala := MeshInstance3D.new()
	var disco := CylinderMesh.new()
	disco.top_radius = 0.165
	disco.bottom_radius = 0.17
	disco.height = 0.025
	disco.radial_segments = 16
	disco.material = color_casco
	ala.mesh = disco
	enganchar("Head", ala, Transform3D(Basis.from_scale(Vector3(1.0, 1.0, 1.15)), Vector3(0, 1.71, -0.005)))
	var arma: Node3D = PISTOLA.instantiate()
	var metal := StandardMaterial3D.new()
	metal.vertex_color_use_as_albedo = true
	metal.roughness = 0.5
	for parte in arma.find_children("*", "MeshInstance3D"):
		parte.material_override = metal
	boca = Node3D.new()
	boca.position = Vector3(0, 0.012, -0.15)
	arma.add_child(boca)
	destello = MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(0.32, 0.32)
	var brillo := StandardMaterial3D.new()
	brillo.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	brillo.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	brillo.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	brillo.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	brillo.albedo_texture = chispa()
	brillo.disable_fog = true
	quad.material = brillo
	destello.mesh = quad
	destello.visible = false
	boca.add_child(destello)
	# en reposo la mano derecha apunta a -X: el caño sigue al antebrazo
	enganchar("hand_r", arma, Transform3D(Basis(Vector3.UP, PI / 2), Vector3(-0.77, 1.43, -0.065)))

## Pone un clip. No lo reinicia si ya es el actual, salvo que se pida.
func pose(nombre: String, mezcla := 0.2, reiniciar := false) -> void:
	if nombre == actual and not reiniciar:
		return
	actual = nombre
	reproductor.play(nombre, mezcla)
	if reiniciar:
		reproductor.seek(0.0, true)

func disparar() -> void:
	pose("Pistol_Shoot", 0.05, true)
	destello.visible = true
	get_tree().create_timer(0.05).timeout.connect(func(): destello.visible = false)

## Lo llama enemigo.gd en cada cuadro, con el mismo formato que usaba infanteria.gd.
func animar(dt: float, estado: String, _altura: float, golpe: float, _reloj: float) -> void:
	golpe_arma = maxf(0.0, golpe_arma)
	if estado == "muerto":
		pose("Death01", 0.12)
		return
	if golpe > 0:
		if not _golpeado:
			_golpeado = true
			pose("Hit_Head" if golpe_cabeza else "Hit_Chest", 0.06, true)
		return
	_golpeado = false
	if actual in ["Hit_Head", "Hit_Chest"] and reproductor.is_playing():
		return
	if golpe_arma > 0 and estado in ["asoma", "abierto"]:
		disparar()
		golpe_arma = 0.0
		return
	if actual == "Pistol_Shoot" and reproductor.is_playing():
		return
	pose(CLIPS.get(estado, "Pistol_Aim_Neutral"), 0.25)

func boca_global() -> Vector3:
	return boca.global_position

func cabeza_global() -> Vector3:
	return esqueleto.to_global(esqueleto.get_bone_global_pose(esqueleto.find_bone("Head")).origin) + Vector3(0, 0.08, 0)

func pecho_global() -> Vector3:
	return esqueleto.to_global(esqueleto.get_bone_global_pose(esqueleto.find_bone("spine_03")).origin)
