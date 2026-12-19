extends Node3D
## CABRAL · prueba para Meta Quest 2: una oleada en la Estación Constitución.
## Arma la escena en código, maneja la VR (o la vista de escritorio) y la partida.
## En la vista de escritorio: el mouse apunta, clic dispara, clic derecho agacha, R recarga,
## G tira una granada, F agarra la que cayó (y la tira al soltar), A y D mueven, Esc sale.

const Enemigo := preload("res://scripts/enemigo.gd")
const Granada := preload("res://scripts/granada.gd")
const Construir := preload("res://scripts/construir.gd")

const CAPA_MUNDO := 1      # coberturas, barriles, enemigos, granadas
const CAPA_SACOS := 2      # tus sacos
const TRAMOS := 5
const TRAMO := 1.472       # 320 px del juego
const SACOS_Z := -0.55
const BAJADA := 0.5        # cuánto baja la vista al agacharse con el botón
const OLEADA := ["soldado", "soldado", "soldado", "granadero", "soldado", "granadero", "soldado", "soldado", "granadero", "soldado"]

const NIVELES := ["TRANQUILO", "NORMAL", "INTENSO"]
var nivel := 1
var pausa_ataque := 0.0
var ultimo_atacante: Node
var en_cobertura := 0.0
var recuperando := false
var racha := 0
var mejor_racha := 0
var premio_hasta := 0.0
var ultimo_roce := [-1.0, -1.0]
var tiro_pendiente := false
const Guante := preload("res://scripts/guante.gd")
var izquierda := Guante.new()
var derecha := Guante.new()
var restos := preload("res://scripts/restos.gd").new()
var corredera: Node3D
var cargador := Node3D.new()
var manual := false
var furia := 0
var furia_s := 0.0
var combo := 0
var mejor_combo := 0
var combo_hasta := 0.0
var luna := DirectionalLight3D.new()
var tormenta := 9.0
var trueno := -1.0
var destello := 0.0
var punto_trueno := Vector3.ZERO
var datos: Dictionary
var xr: XRInterface
var en_vr := false
var origen: XROrigin3D
var camara: XRCamera3D
var mano_d: XRController3D
var mano_i: XRController3D
var pistola: Node3D
var modelo := Node3D.new()
var retroceso := 0.0
var casquillos := MultiMeshInstance3D.new()
var expulsados: Array[Dictionary] = []
var boca: Node3D
var laser: MeshInstance3D
var mira: Sprite3D
var marcas := {}
var interceptadas := 0
var aviso_intercepcion := 0.0
var fogonazo: OmniLight3D
const Interfaz := preload("res://scripts/interfaz.gd")
var hud := Interfaz.new()
var menu := Interfaz.new()
var rendimiento := false
var tablero: MeshInstance3D
var cartel: MeshInstance3D
var herida: MeshInstance3D

var estado := "espera"     # espera, juego, ganaste, perdiste
var vida := 100.0
const ARMAS := ["PISTOLA", "ESCOPETA", "SUBFUSIL"]
const CAPACIDAD := [12, 2, 24]
const INTERVALO := [0.25, 0.60, 0.115]
const FUERZA := [0.62, 0.93, 0.39]
const DANIO := [1.7, 1.3, 1.15]
const LARGO := [0.13, 0.35, 0.25]
var modelos: Array[Node3D] = []
var indice := 0
var municion := CAPACIDAD.duplicate()
var balas := 12
var granadas := 3
var recarga := 0.0
var cadencia := 0.0
var bajas := 0
var fichas := 0          # cuántos enemigos te están atacando a la vez
var cola: Array = []
var aparecer := 1.0
var calma := 0.0
var dolor := 0.0
var agachado_boton := false
var bajada := 0.0
var parado := 1.62
var calibrar := 0.6
var cuerpo_x := 0.0        # lo que te moviste con el stick
var desde_estado := 0.0

var coberturas: Array = []
var barriles: Array = []
var sacos: Array = []
var enemigos: Array = []
var lista_granadas: Array = []
var trazas: Array = []
var proyectiles := preload("res://scripts/proyectiles.gd").new()
var brillos: Array = []
var texturas := {}
var sonidos := {}
var antes := {}
var balizas: Array[Sprite3D] = []
var tiempo := 0.0
var cuadros := 0
var ms_cuadro := 0.0
var ultimo_frame := 0
var frames := 0
var suma_us := 0
var fps := 0.0
var peor_us := 0

# escritorio
var mouse := Vector2(800, 450)
var teclas := {}

# ───────── arranque ─────────
func _ready() -> void:
	datos = JSON.parse_string(FileAccess.get_file_as_string("res://datos/escena.json"))
	_crear_jugador()
	_crear_mundo()
	add_child(proyectiles)
	add_child(restos)
	_iniciar_xr()
	_pasar_a("espera")
	if "--prueba" in OS.get_cmdline_user_args():
		_prueba_automatica.call_deferred()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--captura="):
			_capturar.call_deferred(a.trim_prefix("--captura="))

func _iniciar_xr() -> void:
	xr = XRServer.find_interface("OpenXR")
	if xr and xr.is_initialized():
		en_vr = true
		get_viewport().use_xr = true
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
		if "foveation_level" in xr:
			xr.foveation_level = 2
			xr.foveation_dynamic = true
		if 72.0 in xr.get_available_display_refresh_rates():
			xr.set_display_refresh_rate(72.0)
		var hz: float = xr.get_display_refresh_rate()
		if hz > 0:
			Engine.physics_ticks_per_second = int(round(hz))
		xr.pose_recentered.connect(func(): calibrar = 0.4)
	else:
		tablero.scale = Vector3.ONE * 0.69
		Engine.physics_ticks_per_second = 60
		camara.position = Vector3(0, parado, 0)
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

# ───────── utilidades ─────────
func tex(nombre: String) -> Texture2D:
	if not texturas.has(nombre):
		texturas[nombre] = load("res://arte/%s.png" % nombre)
	return texturas[nombre]

func material(t: Texture2D, transparente := true, sombreado := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_texture = t
	if not sombreado:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	if transparente:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
		m.alpha_scissor_threshold = 0.5
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	return m

func color_mat(c: Color, brilla := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	if brilla:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.roughness = 0.8
	return m

func caja(tam: Vector3, mat: Material, pos := Vector3.ZERO, padre: Node = self) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var b := BoxMesh.new()
	b.size = tam
	mi.mesh = b
	mi.material_override = mat
	mi.position = pos
	padre.add_child(mi)
	return mi

func cuadro(tam: Vector2, mat: Material, pos := Vector3.ZERO, padre: Node = self) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = tam
	mi.mesh = q
	mi.material_override = mat
	mi.position = pos
	padre.add_child(mi)
	return mi

func cuerpo_fisico(tam: Vector3, capa: int, pos: Vector3, tipo: String, dueno: Object) -> StaticBody3D:
	var c := StaticBody3D.new()
	c.collision_layer = capa
	c.collision_mask = 0
	var f := CollisionShape3D.new()
	var b := BoxShape3D.new()
	b.size = tam
	f.shape = b
	c.add_child(f)
	c.position = pos
	c.set_meta("tipo", tipo)
	c.set_meta("dueno", dueno)
	add_child(c)
	return c

func rayo(desde: Vector3, hasta: Vector3, capas: int, excluir: Array = []) -> Dictionary:
	var q := PhysicsRayQueryParameters3D.create(desde, hasta, capas, excluir)
	q.collide_with_areas = true
	return get_world_3d().direct_space_state.intersect_ray(q)

static var _brillo_tex: Texture2D
func textura_brillo() -> Texture2D:
	if not _brillo_tex:
		var g := Gradient.new()
		g.set_color(0, Color(1, 1, 1, 1))
		g.set_color(1, Color(1, 1, 1, 0))
		var t := GradientTexture2D.new()
		t.gradient = g
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = Vector2(0.5, 0.5)
		t.fill_to = Vector2(0.5, 0.0)
		t.width = 64
		t.height = 64
		_brillo_tex = t
	return _brillo_tex

# Aro de granada y cruz de impacto compartidos. No crean luces.
func marca(aro: bool) -> Texture2D:
	if not marcas.has(aro):
		var im := Image.create(96, 96, false, Image.FORMAT_RGBA8)
		for y in 96:
			for x in 96:
				var d := Vector2(x - 47.5, y - 47.5).abs()
				var r := d.length()
				var ancho := absf(r - 36) if aro else absf(d.x - d.y)
				var trazo := ancho < 4.5 if aro else ancho < 4 and r > 12 and r < 39
				if aro and minf(d.x, d.y) < 2 and r > 24:
					trazo = true
				if trazo:
					im.set_pixel(x, y, Color.WHITE)
				elif ancho < 7 and r > 10 and r < 43:
					im.set_pixel(x, y, Color(0, 0, 0, 0.85))
		im.generate_mipmaps()
		marcas[aro] = ImageTexture.create_from_image(im)
	return marcas[aro]

func confirmacion(pos: Vector3, color: Color) -> void:
	var s := Sprite3D.new()
	s.texture = marca(false)
	s.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	s.pixel_size = clampf(cabeza().distance_to(pos) * 0.045, 0.04, 0.84) / 96.0
	s.shaded = false
	s.no_depth_test = true
	s.render_priority = 6
	s.position = pos
	s.modulate = color
	add_child(s)
	brillos.append({"n": s, "c": color, "t": 0.24, "max": 0.24})

func brillo(pos: Vector3, c: Color, tam: float, vida_s: float) -> void:
	var s := Sprite3D.new()
	s.texture = textura_brillo()
	s.pixel_size = tam / 64.0
	s.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	s.modulate = c
	s.shaded = false
	s.transparent = true
	s.no_depth_test = false
	s.position = pos
	add_child(s)
	brillos.append({"n": s, "t": vida_s, "max": vida_s, "c": c})

func sonar(nombre: String, pos: Vector3, volumen := 0.0) -> void:
	var lista: Array = sonidos.get(nombre, [])
	if lista.is_empty():
		for i in 4:
			var ruta := "res://sonido/%s_%d.wav" % [nombre, i]
			if ResourceLoader.exists(ruta):
				lista.append(load(ruta))
		if lista.is_empty() and ResourceLoader.exists("res://sonido/%s.wav" % nombre):
			lista.append(load("res://sonido/%s.wav" % nombre))
		sonidos[nombre] = lista
	if lista.is_empty():
		return
	var p := AudioStreamPlayer3D.new()
	p.stream = lista.pick_random()
	p.volume_db = volumen
	if nombre == "s0":
		p.pitch_scale = [1.0, 0.72, 1.19][indice]
	p.unit_size = 6.0
	if nombre == "silbido":
		p.panning_strength = 1.6
	p.max_db = 6.0
	p.position = pos
	add_child(p)
	p.play()
	p.finished.connect(p.queue_free)

func vibrar(mano: XRController3D, fuerza: float, segundos: float) -> void:
	if en_vr and mano:
		mano.trigger_haptic_pulse("haptic", 0.0, fuerza, segundos, 0.0)

func cabeza() -> Vector3:
	return camara.global_position

func alto_sacos(i: int) -> float:
	var s: Dictionary = sacos[clampi(i, 0, TRAMOS - 1)]
	return s.alto * (1.0 if s.vida > 75 else 0.72 if s.vida > 0 else 0.28)

func tramo_en(x: float) -> int:
	return clampi(int(floor((x + TRAMO * TRAMOS / 2.0) / TRAMO)), 0, TRAMOS - 1)

# ───────── el jugador ─────────
func _crear_jugador() -> void:
	origen = XROrigin3D.new()
	add_child(origen)
	camara = XRCamera3D.new()
	camara.near = 0.03
	camara.far = 200.0
	origen.add_child(camara)
	mano_d = XRController3D.new()
	mano_d.tracker = &"right_hand"
	mano_d.pose = &"aim"
	origen.add_child(mano_d)
	mano_i = XRController3D.new()
	mano_i.tracker = &"left_hand"
	mano_i.pose = &"grip"
	origen.add_child(mano_i)
	# la pistola, en el espacio del rayo del control: -z hacia adelante
	pistola = Node3D.new()
	mano_d.add_child(pistola)
	boca = Node3D.new()
	boca.position = Vector3(0, 0.012, -0.13)
	pistola.add_child(boca)
	# El origen del modelo coincide con el punto de salida del disparo.
	pistola.add_child(modelo)
	_preparar_casquillos()
	var metal := StandardMaterial3D.new()
	metal.vertex_color_use_as_albedo = true
	metal.roughness = 0.52
	metal.metallic = 0.2
	for escena in [preload("res://constitucion/pistola.glb"), preload("res://constitucion/escopeta.glb"), preload("res://constitucion/subfusil.glb")]:
		var arma: Node3D = escena.instantiate()
		modelo.add_child(arma)
		arma.position = Vector3(0, 0.012, -LARGO[modelos.size()])
		for parte in arma.find_children("*", "MeshInstance3D"):
			parte.material_override = metal
		modelos.append(arma)
	corredera = preload("res://constitucion/corredera.glb").instantiate()
	modelos[0].add_child(corredera)
	for parte in corredera.find_children("*", "MeshInstance3D"):
		parte.material_override = metal
	caja(Vector3(0.003, 0.003, 0.003), color_mat(Color(1, 0.55, 0.15), true), Vector3(0, 0.015, 0.019), corredera)
	derecha.derecha = true
	mano_d.add_child(derecha)
	mano_i.add_child(izquierda)
	mano_i.add_child(cargador)
	caja(Vector3(0.027,0.125,0.041),color_mat(Color("#353e47")),Vector3(0,0.049,0),cargador)
	caja(Vector3(0.031,0.013,0.046),color_mat(Color("#bd9744")),Vector3(0,0.111,0),cargador)
	cargador.hide()
	_equipar(0)
	laser = caja(Vector3(0.0022, 0.0022, 1.0), color_mat(Color(1, 0.2, 0.06, 0.45), true), Vector3(0, 0.012, -0.63), pistola)
	laser.material_override.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	laser.material_override.disable_fog = true
	mira = Sprite3D.new()
	mira.texture = textura_brillo()
	mira.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	mira.shaded = false
	mira.no_depth_test = true
	mira.modulate = Color(1, 0.25, 0.1, 0.95)
	mira.render_priority = 10
	add_child(mira)
	fogonazo = OmniLight3D.new()
	fogonazo.light_color = Color(1, 0.7, 0.35)
	fogonazo.omni_range = 5.0
	fogonazo.light_energy = 0.0
	boca.add_child(fogonazo)
	# la mano izquierda y su tablero
	tablero = hud.montar(mano_i, false)
	tablero.position = Vector3(0, 0.075, 0.094)
	caja(Vector3(0.297,0.139,0.012),color_mat(Color("#30383b")),Vector3(0,0,-0.009),tablero)
	caja(Vector3(0.07,0.008,0.011),color_mat(Color("#e8ae4b")),Vector3(0,-0.067,0),tablero)
	tablero.rotation.x = -1.0
	cartel = menu.montar(self, true)
	cartel.position = Vector3(0, 1.55, -1.6)
	var m := ShaderMaterial.new()
	m.shader = preload("res://constitucion/dolor.gdshader")
	m.render_priority = 8
	herida = cuadro(Vector2(0.6, 0.4), m, Vector3(0, 0, -0.12), camara)
	herida.visible = false

# ───────── el mundo ─────────
func _crear_mundo() -> void:
	var entorno := Environment.new()
	entorno.background_mode = Environment.BG_COLOR
	entorno.background_color = Color(0.035, 0.05, 0.085)
	entorno.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	entorno.ambient_light_color = Color(0.35, 0.42, 0.55)
	entorno.ambient_light_energy = 0.8
	entorno.fog_enabled = true
	entorno.fog_light_color = Color(0.05, 0.08, 0.12)
	entorno.fog_density = 0.018
	entorno.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	var we := WorldEnvironment.new()
	we.environment = entorno
	add_child(we)
	luna.light_color = Color(0.6, 0.7, 0.9)
	luna.light_energy = 0.35
	luna.rotation = Vector3(-0.9, 0.5, 0)
	add_child(luna)
	# piso mojado
	# el piso es un charco: deja ver, oscuro, el reflejo de la estación que está debajo
	var piso := StandardMaterial3D.new()
	piso.albedo_texture = preload("res://arte/texturas/baldosas.jpg")
	piso.uv1_scale = Vector3(40, 16, 1)
	piso.albedo_color = Color(0.63, 0.69, 0.79, 0.84)
	piso.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	piso.roughness = 0.15
	piso.metallic = 0.25
	# La vereda termina en z=-2. La calle comparte el borde, sin doble transparencia.
	cuadro(Vector2(80, 32), piso, Vector3(0, 0, 14)).rotation.x = -PI / 2
	var calle := piso.duplicate() as StandardMaterial3D
	calle.albedo_texture = preload("res://arte/texturas/asfalto.jpg")
	calle.uv1_scale = Vector3(20, 12, 1)
	calle.albedo_color = Color(0.91, 0.94, 1, 0.83)
	calle.roughness = 0.28
	cuadro(Vector2(80, 48), calle, Vector3(0, 0, -26)).rotation.x = -PI / 2
	# la estación: la pintura del juego, sin niebla para que conserve su luz
	var e: Dictionary = datos.estacion
	var fondo: float = datos.fondo
	# Los últimos siete píxeles transparentes quedan bajo el piso para unir el reflejo.
	const FACHADA := preload("res://arte/estacion_lowpoly.png")
	var centro_y: float = e.alto * (0.5 - 7.5 / FACHADA.get_height()) - 0.01
	var me := material(FACHADA, true)
	me.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	me.disable_fog = true
	cuadro(Vector2(e.ancho, e.alto), me, Vector3(0, centro_y, -fondo))
	var reflejo := me.duplicate()
	# Dibujar el reflejo antes de ambos pisos, aunque el centro de la calle quede más lejos.
	reflejo.render_priority = -2
	reflejo.albedo_color = Color(0.55, 0.55, 0.6)
	var r := cuadro(Vector2(e.ancho, e.alto), reflejo, Vector3(0, -centro_y, -fondo))
	r.scale.y = -1
	# edificios que cierran la plaza a los costados y atrás
	var ventanas := _textura_ventanas()
	for d in [[-22, -14, 16, 18, PI / 2], [22, -15, 16, 20, -PI / 2], [-20, 6, 16, 15, PI / 2], [20, 5, 16, 17, -PI / 2], [0, 16, 30, 14, PI], [-12, 14, 10, 12, PI * 0.8], [12, 14, 10, 13, -PI * 0.8]]:
		var mf := StandardMaterial3D.new()
		mf.albedo_texture = ventanas
		mf.emission_enabled = true
		mf.emission_texture = ventanas
		mf.emission_energy_multiplier = 0.9
		mf.uv1_scale = Vector3(d[2] / 8.0, d[3] / 16.0, 1)
		mf.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		var f := cuadro(Vector2(d[2], d[3]), mf, Vector3(d[0], d[3] / 2.0, d[1]))
		f.rotation.y = d[4]
	# Dos siluetas laterales fuera del campo de tiro.
	var puesto := preload("res://constitucion/puesto.glb").instantiate() as Node3D
	puesto.position = Vector3(-8.8, 0, -10.9)
	puesto.rotation.y = 0.58
	add_child(puesto)
	var subte := preload("res://constitucion/subte.glb").instantiate() as Node3D
	subte.position = Vector3(8.4, 0, -10.5)
	subte.rotation.y = -0.54
	add_child(subte)
	# Kenney. Las fachadas planas cierran el horizonte detrás de estas esquinas.
	for lado in [-1,1]:
		_urbano(preload("res://constitucion/ciudad/building-a.glb"),Vector3(lado*18,0,-16),-lado*PI/2,9)
		_urbano(preload("res://constitucion/ciudad/building-d.glb"),Vector3(lado*17,0,-8),-lado*PI/2,8.5)
		_urbano(preload("res://constitucion/ciudad/building-f.glb"),Vector3(lado*16,0,0),-lado*PI/2,9)
		_urbano(preload("res://constitucion/ciudad/traffic-light.glb"),Vector3(lado*8.55,0,-8.3),1.48+lado*0.35,6.5)
	_urbano(preload("res://constitucion/ciudad/taxi.glb"),Vector3(-7.65,0,-4.6),-0.48,1.15)
	_urbano(preload("res://constitucion/ciudad/dumpster.glb"),Vector3(6.65,0,-5.5),0.6,5.2)
	_urbano(preload("res://constitucion/ciudad/construction-barrier.glb"),Vector3(6.5,0,-3.4),1.1,7.0)
	_transporte()
	# faroles
	for p in [Vector3(-4, 0, 2.5), Vector3(4, 0, 2.2), Vector3(-9, 0, -6), Vector3(9, 0, -6.5)]:
		_urbano(preload("res://constitucion/ciudad/light-curved.glb"),p,signf(p.x)*PI/2,5.65)
		var l := OmniLight3D.new()
		l.light_color = Color(1, 0.62, 0.3)
		l.light_energy = 1.6
		l.omni_range = 7.0
		l.position = p + Vector3(-signf(p.x)*0.96, 3.68, 0)
		add_child(l)
		var s := Sprite3D.new()
		s.texture = textura_brillo()
		s.pixel_size = 1.1 / 64.0
		s.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		s.modulate = Color(1, 0.6, 0.25, 0.8)
		s.shaded = false
		s.position = l.position
		add_child(s)
	# utilería del juego alrededor tuyo
	for u in [[-3.4, 1.3, "barrera"], [-4.6, -1.0, "cajas"], [-3.8, -3.6, "tambores"], [3.3, 1.1, "cajas"], [4.4, -1.6, "bolsas"], [4.2, -4.0, "auto"], [-1.8, -5.6, "bolsas"], [2.0, -5.8, "barrera"]]:
		_utileria(u[2], Vector3(u[0], 0, -u[1]), false)  # [x, cuánto adelante, qué es]
	_armar_plaza()
	_crear_sacos()
	_crear_lluvia()

func _transporte() -> void:
	var bondi := MeshInstance3D.new()
	bondi.mesh = preload("res://constitucion/ciudad/colectivo.res")
	bondi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	bondi.position = Vector3(10.15,0,-18.8)
	bondi.rotation.y = 0.83
	add_child(bondi)
	var destino := Label3D.new()
	destino.text = "60  CONSTITUCIÓN"
	destino.font_size = 64
	destino.pixel_size = 0.0036
	destino.modulate = Color("#ffcf66")
	destino.outline_size = 12
	destino.position = Vector3(-5.74,2.92,0)
	destino.rotation.y = -PI/2
	bondi.add_child(destino)
	var movil := MeshInstance3D.new()
	movil.mesh = preload("res://constitucion/ciudad/patrulla.res")
	movil.position = Vector3(-7.5,0,-14.2)
	movil.rotation.y = 0.55
	movil.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(movil)
	for lado in [-1,1]:
		var luz := Sprite3D.new()
		luz.texture = textura_brillo()
		luz.pixel_size = 0.95/64.0
		luz.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		luz.shaded = false
		luz.modulate = Color("#358fff") if lado < 0 else Color("#ff473c")
		luz.position = Vector3(lado*0.36,1.74,0)
		movil.add_child(luz)
		balizas.append(luz)

func _urbano(escena: PackedScene, sitio: Vector3, giro: float, escala: float) -> void:
	var objeto := escena.instantiate() as Node3D
	objeto.position = sitio
	objeto.rotation.y = giro
	objeto.scale = Vector3.ONE * escala
	for parte in objeto.find_children("*","MeshInstance3D",true,false):
		parte.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat: StandardMaterial3D = parte.get_active_material(0).duplicate()
		mat.albedo_color = Color("#5e6576") if escala >= 8 else Color("#acb1bd")
		parte.material_override = mat
	add_child(objeto)

func _armar_plaza() -> void:
	# Cada partida recrea las coberturas y los barriles destruidos.
	for grupo in [coberturas, barriles]:
		for anterior in grupo:
			if is_instance_valid(anterior.cuerpo):
				anterior.cuerpo.collision_layer = 0
				anterior.cuerpo.queue_free()
			if is_instance_valid(anterior.sprite):
				anterior.sprite.queue_free()
		grupo.clear()
	for c in datos.coberturas:
		var pos := Vector3(c.x, 0, -c.z)
		var s := _utileria(c.tipo, pos, true)
		var cubre: Array = datos.cubre[c.tipo]
		var cuerpo := cuerpo_fisico(Vector3(cubre[0] * 0.9, cubre[1], 0.5), CAPA_MUNDO, pos + Vector3(0, cubre[1] / 2.0, 0), "cobertura", null)
		var cob := {"pos": pos, "tipo": c.tipo, "ancho": cubre[0], "alto": cubre[1], "vida": 230.0, "sprite": s, "cuerpo": cuerpo, "enemigo": null}
		cuerpo.set_meta("dueno", cob)
		coberturas.append(cob)
	for b in datos.barriles:
		var pos := Vector3(b.x, 0, -b.z)
		var s := _utileria("explosivo", pos, true)
		var cuerpo := cuerpo_fisico(Vector3(0.55, 0.9, 0.55), CAPA_MUNDO, pos + Vector3(0, 0.45, 0), "barril", null)
		var bar := {"pos": pos, "vida": 3.0, "sprite": s, "cuerpo": cuerpo}
		cuerpo.set_meta("dueno", bar)
		barriles.append(bar)

var _semilla := 0
func _utileria(tipo: String, pos: Vector3, _juego: bool) -> Node3D:
	_semilla += 1
	var n := Construir.cobertura(tipo, pos, _semilla)
	add_child(n)
	return n

func _textura_ventanas() -> Texture2D:
	var im := Image.create(128, 256, false, Image.FORMAT_RGB8)
	im.fill(Color(0.035, 0.045, 0.065))
	var r := RandomNumberGenerator.new()
	r.seed = 5
	for y in range(12, 250, 20):
		for x in range(7, 120, 17):
			var v := r.randf()
			var c := Color(1, 0.69, 0.35) * r.randf_range(0.4, 0.8) if v < 0.2 else Color(0.5, 0.65, 0.9) * 0.25 if v < 0.28 else Color(0.015, 0.02, 0.03)
			im.fill_rect(Rect2i(x, y, 10, 13), c)
	return ImageTexture.create_from_image(im)

func _crear_sacos() -> void:
	# sacos de verdad, uno por uno, trabados como ladrillos y con dos hileras de fondo
	for i in TRAMOS:
		var x := (i - (TRAMOS - 1) / 2.0) * TRAMO
		var raiz := Construir.muro_sacos(TRAMO, 1.6, false, i + 1)
		raiz.position = Vector3(x, 0, SACOS_Z - 0.12)
		add_child(raiz)
		var cuerpo := cuerpo_fisico(Vector3(TRAMO, 1.0, 0.5), CAPA_SACOS, Vector3(x, 0.5, SACOS_Z - 0.18), "sacos", null)
		var s := {"raiz": raiz, "cuerpo": cuerpo, "vida": 150.0, "alto": 1.3}
		cuerpo.set_meta("dueno", s)
		sacos.append(s)
	_ajustar_sacos()

func _ajustar_sacos() -> void:
	for i in TRAMOS:
		var s: Dictionary = sacos[i]
		s.alto = maxf(0.6, parado - 0.33)
		var h := alto_sacos(i)
		var fin: Array = s.raiz.get_meta("fin_fila")
		s.raiz.multimesh.visible_instance_count = fin[clampi(int(round(h / 0.15)) - 1, 0, fin.size() - 1)]
		var forma: BoxShape3D = s.cuerpo.get_child(0).shape
		forma.size.y = h
		s.cuerpo.position.y = h / 2.0

func _crear_lluvia() -> void:
	var p := CPUParticles3D.new()
	p.amount = 300
	p.lifetime = 0.9
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	p.emission_box_extents = Vector3(7, 0.2, 7)
	p.direction = Vector3(0.05, -1, 0)
	p.spread = 2.0
	p.initial_velocity_min = 9.0
	p.initial_velocity_max = 11.0
	p.gravity = Vector3.ZERO
	p.particle_flag_align_y = true
	var q := QuadMesh.new()
	q.size = Vector2(0.008, 0.38)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(0.7, 0.8, 0.95, 0.28)
	m.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
	m.billboard_keep_scale = true
	q.material = m
	p.mesh = q
	p.position = Vector3(0, 7, -2)
	add_child(p)

# ───────── estados de la partida ─────────
func _pasar_a(e: String) -> void:
	proyectiles.limpiar()
	pistola.show()
	mira.show()
	tablero.show()
	estado = e
	desde_estado = tiempo
	_mostrar_menu()

func _equipar(nuevo: int) -> void:
	municion[indice] = balas
	manual = false
	cargador.hide()
	indice = nuevo
	for i in modelos.size():
		modelos[i].visible = i == indice
	boca.position.z = -LARGO[indice]
	balas = municion[indice]
	tiro_pendiente = false
	recarga = 0.0
	retroceso = 0.0

func _mostrar_menu() -> void:
	var jugando := estado == "juego"
	cartel.visible = not jugando
	if not jugando:
		cartel.position = Vector3(cuerpo_x, camara.global_position.y - 0.03, -1.6)
		herida.hide()
	mano_i.visible = jugando
	mano_d.visible = jugando
	mira.visible = jugando
	if not jugando:
		menu.mostrar({"estado": estado, "nivel": nivel, "niveles": NIVELES, "vr": en_vr,
			"totales": [bajas, interceptadas, mejor_racha, mejor_combo]})

func puede_atacar(e: Node) -> bool:
	if estado != "juego" or pausa_ataque > 0 or fichas >= (2 if nivel == 2 else 1):
		return false
	# Ceder el turno si hay otro soldado listo, sin bloquear al último superviviente.
	if e == ultimo_atacante and nivel != 2:
		for otro in enemigos:
			if otro != e and not otro.muerto and otro.estado in ["oculto", "abierto"] and otro.reloj < 0.45:
				return false
	return true

func terminar_ataque(e: Node) -> void:
	ultimo_atacante = e
	pausa_ataque = [1.45, 0.8, 0.18][nivel]

func _recuperar(dt: float) -> void:
	var h := cabeza()
	var cubierto := h.y < alto_sacos(tramo_en(h.x)) and absf(h.x) < TRAMOS * TRAMO * 0.5 and h.z > SACOS_Z
	en_cobertura = en_cobertura + dt if cubierto else 0.0
	var limite: float = [100.0, 80.0, 55.0][nivel]
	recuperando = vida > 0 and vida < limite and calma >= 1.5 and en_cobertura >= 1.0
	if recuperando:
		vida = minf(limite, vida + dt * (13.0 - nivel * 3.0))
	elif vida > 0 and calma > 4.0 and vida < 40:
		vida = minf(40, vida + 7 * dt)

func sumar_esquiva() -> void:
	if vida <= 0 or estado != "juego":
		return
	_cargar_furia(6)
	racha += 1
	mejor_racha = maxi(racha, mejor_racha)
	if racha % 3 == 0:
		vida = minf(100, vida + 5)
		premio_hasta = tiempo + 1.2

func lado_roce(vector: Vector3) -> int:
	var lateral := vector.dot(camara.global_basis.x)
	return 0 if absf(lateral) < 0.055 else int(signf(lateral))

func roce(vector: Vector3) -> void:
	var lado := lado_roce(vector)
	var distancia := vector.length()
	var fuerza := clampf((0.65 - distancia) / 0.5, 0, 1)
	var oreja := camara.global_basis.x * lado
	sonar("silbido", cabeza() + vector + oreja * 0.32, -17 + 9 * fuerza)
	if lado == 0 or fuerza <= 0:
		return
	var i := 0 if lado < 0 else 1
	if tiempo - ultimo_roce[i] >= 0.12:
		ultimo_roce[i] = tiempo
		vibrar(mano_i if lado < 0 else mano_d, 0.09 + 0.28 * fuerza, 0.045)

func _empezar() -> void:
	for n in enemigos:
		n.queue_free()
	enemigos.clear()
	for g in lista_granadas:
		g.queue_free()
	lista_granadas.clear()
	if estado != "espera":
		_armar_plaza()
	for s in sacos:
		s.vida = 150.0
	_ajustar_sacos()
	furia = 0
	furia_s = 0.0
	combo = 0
	mejor_combo = 0
	combo_hasta = 0.0
	vida = 100.0
	municion = CAPACIDAD.duplicate()
	balas = CAPACIDAD[indice]
	_equipar(0)
	granadas = 3
	recarga = 0.0
	bajas = 0
	fichas = 0
	cuerpo_x = 0
	pausa_ataque = 0.0
	ultimo_atacante = null
	racha = 0
	mejor_racha = 0
	interceptadas = 0
	aviso_intercepcion = 0
	premio_hasta = 0
	en_cobertura = 0
	recuperando = false
	retroceso = 0.0
	expulsados.clear()
	casquillos.multimesh.visible_instance_count = 0
	calma = 0
	dolor = 0
	cadencia = 0
	tiro_pendiente = false
	cola = OLEADA.duplicate()
	aparecer = 0.6
	agachado_boton = false
	# los tres primeros ya están en sus coberturas
	for i in 3:
		_alistar(cola.pop_front(), true)
	_pasar_a("juego")

func _alistar(tipo: String, en_posicion := false) -> bool:
	var libres := coberturas.filter(func(c): return c.enemigo == null and c.vida > 0)
	var e := Enemigo.new()
	e.juego = self
	e.tipo = tipo
	add_child(e)
	if libres.is_empty():
		e.cobertura = null
		e.position = Vector3(randf_range(-4, 4), 0, -randf_range(12, 16))
	else:
		e.cobertura = libres.pick_random()
		e.cobertura.enemigo = e
		if en_posicion:
			e.position = e.punto_escondite()
		else:
			var lado := -1.0 if randf() < 0.5 else 1.0
			e.position = Vector3(lado * randf_range(11, 13), 0, -randf_range(13, 20))
	e.empezar(en_posicion)
	enemigos.append(e)
	return true

func murio_enemigo(e) -> void:
	bajas += 1
	combo = combo + 1 if tiempo <= combo_hasta else 1
	combo_hasta = tiempo + 4.0
	mejor_combo = maxi(combo, mejor_combo)
	_cargar_furia(15 + mini(combo, 4) * 3)
	if e.cobertura:
		e.cobertura.enemigo = null

# ───────── cada cuadro ─────────
# Intervalo real entre frames de la app, independiente de los ticks de física.
func _process(_delta: float) -> void:
	for i in balizas.size():
		balizas[i].modulate.a = 0.55 + 0.4*sin(tiempo*5.0+i*PI)
	var ahora := Time.get_ticks_usec()
	var intervalo := ahora - ultimo_frame
	ultimo_frame = ahora
	if intervalo > 1000000 or intervalo <= 0:
		frames = 0
		suma_us = 0
		peor_us = 0
		return
	frames += 1
	suma_us += intervalo
	peor_us = maxi(peor_us, intervalo)
	if suma_us >= 1000000:
		ms_cuadro = suma_us / (1000.0 * frames)
		fps = 1000.0 / ms_cuadro
		if en_vr:
			print("CABRAL %s %.1f FPS media %.2f ms max %.2f ms" % [estado, fps, ms_cuadro, peor_us / 1000.0])
		frames = 0
		suma_us = 0
		peor_us = 0

func _physics_process(dt: float) -> void:
	tiempo += dt
	_leer_cuerpo(dt)
	var c := _controles()
	match estado:
		"espera", "ganaste", "perdiste":
			if c.a:
				nivel = (nivel + 1) % NIVELES.size()
				_mostrar_menu()
				vibrar(mano_d, 0.22, 0.04)
			if c.gatillo and tiempo - desde_estado > 0.8:
				_empezar()
		"juego":
			_jugar(dt, c)
	var dt_enemigos := dt * minf(proyectiles.ritmo(dt), 0.46 if furia_s > 0 else 1.0)
	pausa_ataque = maxf(0, pausa_ataque - dt_enemigos)
	# Los que se borran quedan en la lista hasta el cuadro siguiente: no hay que volver a llamarlos.
	var vale := func(n): return is_instance_valid(n) and not n.is_queued_for_deletion()
	for e in enemigos.duplicate():
		if vale.call(e):
			e.paso(dt_enemigos)
	enemigos = enemigos.filter(vale)
	for g in lista_granadas.duplicate():
		if vale.call(g):
			g.paso(dt)
	lista_granadas = lista_granadas.filter(vale)
	proyectiles.paso(dt_enemigos)
	_apuntar()
	_efectos(dt)
	_tablero()
	cuadros += 1

func _leer_cuerpo(dt: float) -> void:
	if en_vr:
		if calibrar > 0:
			calibrar -= dt
			if calibrar <= 0:
				XRServer.center_on_hmd(XRServer.RESET_BUT_KEEP_TILT, true)
				parado = maxf(1.1, camara.position.y)
				_ajustar_sacos()
	else:
		var meta := Vector3(0, parado - (0.4 if teclas.get(KEY_K, false) else 0.0), 0)
		camara.position = camara.position.lerp(meta, minf(1, dt * 10))
		_mano_escritorio()
	# agacharse con el botón baja todo el cuerpo detrás de los sacos; al disparar te asomás
	var asomado := estado == "juego" and (_quiere_disparar() or tiro_pendiente) and agachado_boton and balas > 0 and recarga <= 0
	var meta_bajada := (0.0 if asomado else BAJADA) if agachado_boton and estado == "juego" else 0.0
	bajada = move_toward(bajada, meta_bajada, dt * (2.6 if asomado else 1.9))
	origen.position = Vector3(cuerpo_x, -bajada, 0)

func _mano_escritorio() -> void:
	var vp := get_viewport()
	var tam := vp.get_visible_rect().size
	var desde := camara.project_ray_origin(mouse * tam / Vector2(1600, 900))
	var dir := camara.project_ray_normal(mouse * tam / Vector2(1600, 900))
	var objetivo := desde + dir * 25.0
	mano_d.position = camara.position + Vector3(0.14, -0.22, -0.38)
	mano_d.look_at(objetivo, Vector3.UP)
	mano_i.position = camara.position + Vector3(-0.235, -0.165, -0.465)
	mano_i.rotation = Vector3(0.9, 0, 0)

# El láser llega hasta lo primero que toca el tiro, y ahí aparece el punto de mira.
func _obstaculo() -> Dictionary:
	# La boca del arma larga puede sobresalir del parapeto aun con la mano detrás.
	if indice == 0:
		return {}
	var inicio := mano_d.to_global(Vector3(0, boca.position.y, 0))
	return rayo(inicio, boca.global_position, CAPA_SACOS)

func _blanco(desde: Vector3, dir: Vector3, alcance := 60.0) -> Dictionary:
	var r := rayo(desde, desde + dir * alcance, CAPA_MUNDO | CAPA_SACOS)
	var cerca := proyectiles.interceptable(desde, dir, desde.distance_to(r.position) if r else alcance)
	return cerca if cerca else r

func _apuntar() -> void:
	if estado != "juego" or not pistola.visible:
		return
	laser.material_override.albedo_color = Color(1, 0.2, 0.06, 0.45)
	laser.scale.x = 1.0
	laser.scale.y = 1.0
	var bloqueo := _obstaculo()
	laser.visible = bloqueo.is_empty()
	if bloqueo:
		mira.global_position = bloqueo.position
		mira.pixel_size = 0.018 / 64.0
		mira.modulate = Color(1, 0.25, 0.1, 0.9)
		return
	var desde := boca.global_position
	var dir := -mano_d.global_transform.basis.z
	var r := _blanco(desde, dir)
	var hasta: Vector3 = r.position if r else desde + dir * 60.0
	var largo := desde.distance_to(hasta)
	laser.scale.z = minf(largo, 60.0)
	laser.position.z = boca.position.z - laser.scale.z / 2.0
	mira.global_position = hasta - dir * 0.03
	mira.pixel_size = (0.018 + largo * 0.006) / 64.0
	var tipo: String = "bala" if r.has("bala") else r.collider.get_meta("tipo", "") if r else ""
	if tipo in ["bala", "granada"]:
		laser.material_override.albedo_color = Color(0.07, 1, 0.87, 0.8)
		laser.scale.x = 1.8
		laser.scale.y = 1.8
		mira.modulate = Color(0.08, 1, 0.85)
		mira.pixel_size *= 2.2
		return
	var en_enemigo := tipo in ["cabeza", "cuerpo"]
	mira.modulate = Color(1, 0.95, 0.5, 1) if en_enemigo else Color(1, 0.25, 0.1, 0.9)

func _quiere_disparar() -> bool:
	return mano_d.is_button_pressed(&"trigger_click") if en_vr else teclas.get(MOUSE_BUTTON_LEFT, false)

func _controles() -> Dictionary:
	var c := {}
	var boton := func(id: String, si: bool) -> bool:
		var f: bool = si and not antes.get(id, false)
		antes[id] = si
		return f
	if en_vr:
		c.gatillo = boton.call("g", mano_d.is_button_pressed(&"trigger_click"))
		c.grip_d = boton.call("gd", mano_d.is_button_pressed(&"grip_click"))
		c.grip_i = boton.call("gi", mano_i.is_button_pressed(&"grip_click"))
		c.suelta_d = not mano_d.is_button_pressed(&"grip_click")
		c.suelta_i = not mano_i.is_button_pressed(&"grip_click")
		c.a = boton.call("a", mano_d.is_button_pressed(&"ax_button"))
		c.b = boton.call("b", mano_d.is_button_pressed(&"by_button"))
		c.recalibrar = boton.call("rc", mano_i.is_button_pressed(&"primary_click"))
		c.mover = mano_i.get_vector2(&"primary").x
	else:
		c.gatillo = boton.call("g", teclas.get(MOUSE_BUTTON_LEFT, false))
		c.grip_d = boton.call("gd", teclas.get(MOUSE_BUTTON_RIGHT, false))
		c.grip_i = false
		c.agarra = boton.call("f", teclas.get(KEY_F, false))
		c.suelta_d = not teclas.get(KEY_F, false)
		c.suelta_i = true
		c.a = boton.call("a", teclas.get(KEY_R, false))
		c.b = boton.call("b", teclas.get(KEY_G, false))
		c.recalibrar = false
		c.mover = float(teclas.get(KEY_D, false)) - float(teclas.get(KEY_A, false))
	c.cambiar = boton.call("arma", mano_i.is_button_pressed(&"ax_button") if en_vr else teclas.get(KEY_Q, false))
	if boton.call("fps", mano_i.is_button_pressed(&"by_button") if en_vr else teclas.get(KEY_H, false)):
		rendimiento = not rendimiento
	c.furia = boton.call("furia", mano_d.is_button_pressed(&"primary_click") if en_vr else teclas.get(KEY_V, false))
	c.manual = mano_i.is_button_pressed(&"trigger_click") if en_vr else teclas.get(KEY_M, false)
	c.dispara = _quiere_disparar()
	if c.recalibrar:
		calibrar = 0.1
	return c

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventMouseMotion:
		mouse = ev.position * Vector2(1600, 900) / get_viewport().get_visible_rect().size
	elif ev is InputEventMouseButton:
		teclas[ev.button_index] = ev.pressed
	elif ev is InputEventKey:
		teclas[ev.keycode] = ev.pressed
		if ev.keycode == KEY_ESCAPE and ev.pressed:
			get_tree().quit()

func _cargar_furia(cantidad: int) -> void:
	if estado != "juego" or furia_s > 0:
		return
	if furia < 100 and furia + cantidad >= 100:
		vibrar(mano_i,0.45,0.13)
	furia = mini(100, furia + cantidad)

func _activar_furia() -> void:
	if furia != 100 or furia_s > 0:
		return
	furia = 0
	furia_s = 6.0
	balas = CAPACIDAD[indice]
	recarga = 0
	manual = false
	cargador.hide()
	sonar("furia",cabeza() + Vector3.FORWARD,-5)
	vibrar(mano_i,0.48,0.15)
	vibrar(mano_d,0.48,0.15)

func _recarga_manual(pulsado: bool, libre: bool) -> void:
	# El gatillo izquierdo toma munición. Se acepta el gesto antes de tocar los mandos.
	manual = pulsado and libre and balas < CAPACIDAD[indice] and recarga <= 0
	if manual:
		var destino := pistola.to_global(Vector3(0,-0.10,-0.065 if indice else 0.02))
		if mano_i.global_position.distance_to(destino) < 0.21 or not en_vr:
			manual = false
			recarga = 0.38
			sonar("r0",destino,-4)
			vibrar(mano_i,0.45,0.08)
	cargador.visible = manual

func _jugar(dt: float, c: Dictionary) -> void:
	furia_s = maxf(0,furia_s - dt)
	if c.furia:
		_activar_furia()
	# moverse por detrás de los sacos
	cuerpo_x = clampf(cuerpo_x + c.mover * 1.4 * dt, -3.3, 3.3)
	# agarrar y tirar granadas, o agacharse con el grip derecho
	var agarro_d := _agarrar(mano_d, c.grip_d or c.get("agarra", false), c.suelta_d, not en_vr)
	_agarrar(mano_i, c.grip_i, c.suelta_i, false)
	if c.grip_d and not agarro_d:
		agachado_boton = not agachado_boton
	var libre_i := not lista_granadas.any(func(g): return g.mano == mano_i)
	var ocupada := lista_granadas.any(func(g): return g.mano == mano_d)
	_recarga_manual(c.manual, libre_i and not ocupada and not c.a)
	tablero.visible = libre_i and not manual
	izquierda.animar(dt, not libre_i or manual, c.manual, false)
	derecha.animar(dt, ocupada, c.dispara, not ocupada)
	pistola.visible = not ocupada
	mira.visible = not ocupada
	if ocupada:
		tiro_pendiente = false
	if c.cambiar and not ocupada:
		_equipar((indice + 1) % ARMAS.size())
		cadencia = maxf(cadencia, 0.23)
		vibrar(mano_i, 0.22, 0.045)
		sonar("r3", mano_i.global_position, -10)
	cadencia -= dt
	if recarga > 0:
		recarga -= dt
		if recarga <= 0:
			balas = CAPACIDAD[indice]
			vibrar(mano_d, 0.33, 0.06)
	if not ocupada and c.a and recarga <= 0 and balas < CAPACIDAD[indice]:
		recarga = [1.3, 1.55, 1.65][indice]
		sonar("r0", boca.global_position, -4)
	if not ocupada and c.gatillo and agachado_boton and balas > 0 and recarga <= 0 and cadencia <= 0:
		tiro_pendiente = true
	if c.a or not agachado_boton:
		tiro_pendiente = false
	if not ocupada and (c.dispara or tiro_pendiente) and cadencia <= 0 and recarga <= 0 and (not agachado_boton or bajada <= 0.035 or balas == 0):
		tiro_pendiente = false
		if balas > 0:
			_disparar()
		elif c.gatillo:
			sonar("r3", boca.global_position, -6)
	if not ocupada and c.b and granadas > 0:
		granadas -= 1
		var g := Granada.new()
		g.juego = self
		g.del_jugador = true
		add_child(g)
		g.lanzar(boca.global_position, -mano_d.global_transform.basis.z * 11.0 + Vector3(0, 3.0, 0), 1.6)
		lista_granadas.append(g)
	# vida
	calma += dt
	dolor = maxf(0, dolor - dt)
	_recuperar(dt)
	# refuerzos
	aparecer -= dt
	var vivos := enemigos.filter(func(e): return not e.muerto).size()
	if cola.size() > 0 and vivos < 4 and aparecer <= 0:
		_alistar(cola.pop_front())
		aparecer = randf_range(1.2, 2.2)
	if vida <= 0:
		_pasar_a("perdiste")
	elif cola.is_empty() and vivos == 0 and lista_granadas.filter(func(g): return not g.del_jugador).is_empty():
		_pasar_a("ganaste")

func _disparar() -> void:
	if furia_s <= 0:
		balas -= 1
	cadencia = INTERVALO[indice] * (0.78 if furia_s > 0 else 1.0)
	var desde := boca.global_position
	var dir := -mano_d.global_transform.basis.z
	var bloqueo := _obstaculo()
	var r := bloqueo if bloqueo else _blanco(desde, dir)
	var hasta: Vector3 = r.position if r else desde + dir * 24.0
	sonar("s0", desde, -2)
	fogonazo.light_energy = 3.0
	brillo(desde + dir * 0.05, Color(1, 0.75, 0.35), 0.22, 0.06)
	if not bloqueo:
		_traza(desde, hasta)
		if not r:
			brillo(hasta, Color(0.35, 0.83, 1), 0.44, 0.13)
	vibrar(mano_d, FUERZA[indice], 0.07 if indice == 1 else 0.04)
	retroceso = 0.15
	_expulsar()
	_impacto(r, hasta)
	if indice == 1 and not bloqueo:
		# El centro coincide con el láser. Seis perdigones alrededor sin dibujar seis trazas.
		for i in 6:
			var angulo := i * TAU / 6
			var lateral := mano_d.global_basis.x * cos(angulo) + mano_d.global_basis.y * sin(angulo)
			var extra := _blanco(desde, (dir + lateral * 0.038).normalized(), 32.0)
			if extra:
				_impacto(extra, extra.position)

func _intercepcion(pos: Vector3) -> void:
	_cargar_furia(12)
	interceptadas += 1
	aviso_intercepcion = tiempo + 0.85
	confirmacion(pos, Color(0.14, 1, 0.85))
	brillo(pos, Color(0.22, 1, 0.94), 0.45, 0.18)
	sonar("r3", pos, -7)
	vibrar(mano_i, 0.22, 0.04)

func _impacto(r: Dictionary, hasta: Vector3) -> void:
	if r.has("bala"):
		proyectiles.interceptar(r.bala)
		_intercepcion(r.centro)
		return
	if not r or r.collider.is_queued_for_deletion():
		return
	var tipo: String = r.collider.get_meta("tipo", "")
	var dueno = r.collider.get_meta("dueno", null)
	match tipo:
		"cabeza", "cuerpo":
			confirmacion(hasta, Color(1, 0.74, 0.12) if tipo == "cabeza" else Color.WHITE)
			dueno.herir(DANIO[indice] * (4.0 if tipo == "cabeza" else 1.0), tipo == "cabeza", hasta)
			brillo(hasta, Color(0.8, 0.05, 0.02), 0.25, 0.15)
		"cobertura":
			restos.emitir(hasta,dueno.tipo)
			dueno.vida -= 4.0
			brillo(hasta, Color(1, 0.8, 0.5), 0.12, 0.1)
			if dueno.enemigo and dueno.enemigo.estado == "oculto":
				dueno.enemigo.reloj += 0.1  # fuego de supresión
			if dueno.vida <= 0:
				_romper_cobertura(dueno)
		"barril":
			restos.emitir(hasta,"barril")
			dueno.vida -= 1
			brillo(hasta, Color(1, 0.6, 0.2), 0.15, 0.1)
			if dueno.vida <= 0:
				_volar_barril(dueno)
		"granada":
			if dueno.is_queued_for_deletion():
				return
			var interceptada: bool = dueno.estado == "vuelo" and not dueno.del_jugador
			if interceptada:
				_intercepcion(dueno.global_position)
			dueno.explotar(interceptada)
		"sacos":
			restos.emitir(hasta,"sacos")
			brillo(hasta, Color(0.8, 0.65, 0.45), 0.12, 0.12)
		_:
			brillo(hasta, Color(1, 0.8, 0.5), 0.1, 0.08)

func _romper_cobertura(c: Dictionary) -> void:
	if not is_instance_valid(c.cuerpo):
		return
	restos.emitir(c.pos + Vector3.UP*0.65,c.tipo,true)
	c.sprite.scale = Vector3(1, 0.35, 1)  # queda el escombro
	c.sprite.rotation.z = randf_range(-0.12, 0.12)
	c.cuerpo.queue_free()
	if c.enemigo:
		c.enemigo.sin_cobertura()
	c.enemigo = null

func _volar_barril(b: Dictionary) -> void:
	if not is_instance_valid(b.cuerpo) or b.cuerpo.is_queued_for_deletion():
		return
	b.cuerpo.queue_free()
	b.sprite.queue_free()
	explosion(b.pos + Vector3(0, 0.5, 0), 3.6, true)

func explosion(pos: Vector3, radio: float, del_jugador: bool, interceptada := false) -> void:
	restos.emitir(pos,"barril",true)
	sonar("explosion", pos, 4)
	brillo(pos, Color(1, 0.6, 0.2), radio * 1.4, 0.35)
	brillo(pos + Vector3(0, 0.5, 0), Color(1, 0.9, 0.6), radio * 0.6, 0.18)
	var luz := OmniLight3D.new()
	luz.light_color = Color(1, 0.6, 0.3)
	luz.light_energy = 6.0
	luz.omni_range = radio * 3
	luz.position = pos
	add_child(luz)
	get_tree().create_timer(0.25).timeout.connect(luz.queue_free)
	for e in enemigos:
		if not e.muerto and e.global_position.distance_to(pos) < radio:
			e.herir(14.0 * (1.35 - e.global_position.distance_to(pos) / radio), false, pos, true)
	for c in coberturas:
		if c.vida > 0 and c.pos.distance_to(pos) < radio * 0.8:
			c.vida -= 110
			if c.vida <= 0:
				_romper_cobertura(c)
	for b in barriles:
		if is_instance_valid(b.cuerpo) and b.pos.distance_to(pos) < radio * 0.85 and b.pos.distance_to(pos) > 0.3:
			get_tree().create_timer(0.12).timeout.connect(_volar_barril.bind(b))
	for i in TRAMOS:
		var s: Dictionary = sacos[i]
		var d: float = Vector3(s.raiz.position.x, 0.6, SACOS_Z).distance_to(pos)
		if d < 1.6 and not interceptada:
			s.vida -= 70.0 * (1.0 - d / 1.6)
	_ajustar_sacos()
	# vos: los sacos te protegen si están entre la explosión y tu cabeza
	var dist := cabeza().distance_to(pos)
	if dist < 2.4 and not interceptada:
		var tapa := rayo(pos, cabeza(), CAPA_SACOS)
		herir_jugador((40.0 if dist < 1.2 else 24.0) * (0.45 if tapa else 1.0))
	if dist < 8:
		vibrar(mano_d, 0.9, 0.2)
		vibrar(mano_i, 0.9, 0.2)

func herir_jugador(n: float) -> void:
	if estado != "juego":
		return
	racha = 0
	premio_hasta = 0
	vida = maxf(0, vida - n)
	calma = 0
	dolor = minf(0.6, 0.25 + n * 0.02)
	sonar("s7", cabeza() + Vector3(0, 0, -0.3), -14)
	vibrar(mano_i, 0.8, 0.1)
	vibrar(mano_d, 0.8, 0.1)

func _traza(desde: Vector3, hasta: Vector3) -> void:
	var largo := desde.distance_to(hasta)
	if largo < 0.01:
		return
	var m := color_mat(Color(0.24, 0.86, 1), true)
	m.disable_fog = true
	var centro := desde.lerp(hasta, 0.5)
	var mi := caja(Vector3(0.009, 0.009, largo), m, centro)
	mi.look_at(hasta, Vector3.UP if absf((hasta - desde).normalized().y) < 0.99 else Vector3.RIGHT)
	trazas.append({"n": mi, "t": 0.0, "dur": 0.105})

func _agarrar(mano: XRController3D, aprieta: bool, suelta: bool, sin_distancia: bool) -> bool:
	for g in lista_granadas:
		if g.mano == mano:
			if suelta:
				g.soltar()
				vibrar(mano, 0.4, 0.05)
			return true
	if not aprieta:
		return false
	var mejor = null
	var d0 := 99.0 if sin_distancia else 0.55
	for g in lista_granadas:
		if g.estado == "suelo" and not g.del_jugador:
			var d: float = g.global_position.distance_to(mano.global_position)
			if d < d0:
				d0 = d
				mejor = g
	if mejor:
		mejor.agarrar(mano)
		sonar("r3", mejor.global_position, -10)
		vibrar(mano, 0.6, 0.06)
		return true
	return false

# Solo se mueve el modelo. El rayo, el láser y la cámara siguen al control.
func _preparar_casquillos() -> void:
	var cilindro := CylinderMesh.new()
	cilindro.radial_segments = 8
	cilindro.rings = 0
	cilindro.top_radius = 0.0048
	cilindro.bottom_radius = 0.0052
	cilindro.height = 0.019
	cilindro.material = color_mat(Color(0.88, 0.63, 0.24))
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = cilindro
	mm.instance_count = 4
	mm.visible_instance_count = 0
	casquillos.multimesh = mm
	casquillos.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(casquillos)

func _expulsar() -> void:
	if expulsados.size() >= 4:
		return
	var base := pistola.global_basis
	var v := base.x * 1.45 + Vector3.UP * 1.1 + base.z * 0.24
	expulsados.append({"p": pistola.to_global(Vector3(0.019, 0.022, -0.025)), "v": v, "base": base, "edad": 0.0})

func _animar_arma(dt: float) -> void:
	retroceso = maxf(0.0, retroceso - dt)
	var u := 1.0 - retroceso / 0.15
	var golpe := minf(u * 6, 1.0) * (1.0 - u) ** 2
	modelo.rotation.x = golpe * [0.105, 0.16, 0.055][indice]
	modelo.position.z = golpe * 0.018
	corredera.position.z = 0.033 if indice == 0 and balas == 0 else 0.039 * golpe
	if recarga > 0:
		modelo.rotation.x -= 0.24 * minf(1,recarga*4)
	if expulsados.is_empty():
		return
	while not expulsados.is_empty() and expulsados[0].edad + dt >= 0.7:
		var viejo: Dictionary = expulsados.pop_front()
		var piso: Vector3 = viejo.p + viejo.v * 0.7
		piso.y = 0.04
		sonar("casquillo",piso,-19)
	for i in expulsados.size():
		var c := expulsados[i]
		c.edad += dt
		var t: float = c.edad
		var pos: Vector3 = c.p + c.v * t + Vector3.DOWN * (4.9 * t * t)
		var base: Basis = c.base.rotated(Vector3.FORWARD, t * 22)
		casquillos.multimesh.set_instance_transform(i, Transform3D(base, pos))
	casquillos.multimesh.visible_instance_count = expulsados.size()

func _efectos(dt: float) -> void:
	_animar_arma(dt)
	tormenta -= dt
	if tormenta <= 0:
		tormenta = randf_range(17,30)
		trueno = randf_range(0.75,1.65)
		destello = 0.65
		punto_trueno = Vector3(randf_range(-12,12),5,-8)
	if trueno > 0:
		trueno -= dt
		if trueno <= 0:
			sonar("trueno",punto_trueno,-2)
	if destello > 0:
		destello = maxf(0,destello-dt)
		luna.light_energy = 0.35 + sin(PI*destello/0.65)*0.9
	fogonazo.light_energy = maxf(0, fogonazo.light_energy - dt * 60)
	for b in brillos.duplicate():
		b.t -= dt
		if b.t <= 0:
			b.n.queue_free()
			brillos.erase(b)
		else:
			var u: float = b.t / b.max
			b.n.modulate = Color(b.c.r, b.c.g, b.c.b, u)
	for tr in trazas.duplicate():
		tr.t += dt
		var u: float = tr.t / maxf(0.001, tr.dur)
		if u >= 1:
			tr.n.queue_free()
			trazas.erase(tr)
		else:
			tr.n.scale = Vector3(1.0 - u, 1.0 - u, 1)
	herida.visible = estado == "juego" and (dolor > 0 or vida < 30)
	if herida.visible:
		herida.material_override.set_shader_parameter("intensidad", clampf(dolor + (0.22 if vida < 30 else 0.0), 0, 0.68))

func _tablero() -> void:
	if estado != "juego":
		cartel.position = Vector3(cuerpo_x, camara.global_position.y - 0.03, -1.6)
		return
	if cuadros % 6 != 0:
		return
	var quedan := cola.size() + enemigos.filter(func(e): return not e.muerto).size()
	var aviso := ""
	if lista_granadas.any(func(g): return g.estado == "mano"):
		aviso = "\nMIRÁ EL DESTINO Y SOLTÁ"
	elif lista_granadas.any(func(g): return g.estado == "suelo" and not g.del_jugador):
		aviso = "\n¡GRANADA! AGARRALA Y TIRALA"
	elif tiempo < aviso_intercepcion:
		aviso = "\nINTERCEPCIONES ×%d" % interceptadas
	elif lista_granadas.any(func(g): return g.estado == "vuelo"):
		aviso = "\n¡GRANADA! DISPARÁ AL ARO"
	elif recarga > 0:
		aviso = "\nRECARGANDO  %.1f s" % recarga
	elif balas == 0:
		aviso = "\nSIN BALAS · A: RECARGAR"
	elif furia_s > 0:
		aviso = "FURIA   %.1f s" % furia_s
	elif furia == 100:
		aviso = "FURIA   ·   STICK DERECHO" if en_vr else "V   ·   FURIA"
	elif combo >= 2 and tiempo < combo_hasta:
		aviso = "COMBO ×%d" % combo
	elif tiempo < premio_hasta:
		aviso = "\n¡%d ESQUIVAS! +5 VIDA" % racha
	elif recuperando:
		aviso = "\nRECUPERANDO VIDA"
	elif racha > 0:
		aviso = "\nESQUIVAS ×%d" % racha
	if rendimiento and (aviso.is_empty() or aviso.contains("ESQUIVAS ×")):
		aviso = "%.1f FPS   /   %.1f ms" % [fps, ms_cuadro]
	hud.mostrar({"vida": ceili(vida), "arma": ARMAS[indice], "balas": balas, "maximo": CAPACIDAD[indice],
		"furia": roundi(furia_s * 100/6) if furia_s > 0 else furia, "granadas": granadas, "quedan": quedan, "bajas": bajas, "aviso": aviso.strip_edges(), "cubierto": en_cobertura > 0})

# ───────── capturas para revisar (godot --path quest -- --captura=carpeta) ─────────
func _capturar(carpeta: String) -> void:
	var foto := func(nombre: String):
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(carpeta.path_join(nombre))
	for i in 20:
		await get_tree().process_frame
	await foto.call("godot_1_espera.png")
	# Revisar la distribución de las etiquetas de Quest en la captura de escritorio.
	menu.mostrar({"estado": "espera", "nivel": nivel, "niveles": NIVELES, "vr": true, "totales": [0,0,0]})
	for i in 3:
		await get_tree().process_frame
	await foto.call("godot_menu_quest.png")
	_mostrar_menu()
	teclas[KEY_K] = true
	for i in 24:
		await get_tree().physics_frame
	await foto.call("godot_menu_bajo.png")
	teclas[KEY_K] = false
	_empezar()
	for i in 150:
		await get_tree().physics_frame
	await foto.call("godot_2_combate.png")
	agachado_boton = true
	for i in 50:
		await get_tree().physics_frame
	await foto.call("godot_3_agachado.png")
	agachado_boton = false
	camara.rotation.y = 1.2
	for i in 30:
		await get_tree().physics_frame
	await foto.call("godot_4_costado.png")
	var g := Granada.new()
	g.juego = self
	add_child(g)
	g.caer_en(Vector3(0, roundf(alto_sacos(2) / 0.15) * 0.15 + 0.07, SACOS_Z - 0.07))
	camara.look_at(g.global_position)
	g.paso(0.01)
	await foto.call("godot_5_granada.png")
	set_physics_process(false)
	g.hide()
	mira.hide()
	mano_d.position = camara.position + Vector3(0.06, -0.12, -0.28)
	mano_d.rotation = Vector3(0, 1.12, 0)
	camara.look_at(mano_d.global_position + Vector3(-0.05, -0.015, 0))
	await foto.call("godot_6_pistola.png")
	for i in [1, 2]:
		_equipar(i)
		cuadros = 0
		_tablero()
		await foto.call("godot_arma_%d.png" % i)
	_equipar(0)
	_tablero()
	camara.rotation = Vector3.ZERO
	_mano_escritorio()
	proyectiles.limpiar()
	proyectiles.disparar(Vector3(-4, parado, -9), cabeza(), 5)
	for tick in 56:
		if tick == 15:
			proyectiles.disparar(Vector3(-4, parado, -9), cabeza(), 5)
		if tick > 36:
			camara.position.x += 0.018
		proyectiles.paso(1.0 / 72)
	_mano_escritorio()
	await foto.call("godot_7_esquiva.png")
	proyectiles.limpiar()
	g.show()
	mano_i.position = camara.position + Vector3(-0.23, -0.14, -0.44)
	mano_d.look_at(enemigos[0].global_position + Vector3.UP)
	g.agarrar(mano_i)
	izquierda.animar(0.25,true,false,false)
	tablero.hide()
	await foto.call("godot_8_devolucion.png")
	g.hide()
	var entrante := Granada.new()
	entrante.juego = self
	add_child(entrante)
	entrante.volar(Vector3(-4, 1.7, -12), Vector3(0, 1.4, -0.6), 2.65)
	entrante.paso(1.15)
	entrante.paso(0.01)
	mano_d.look_at(entrante.global_position)
	mira.show()
	await get_tree().physics_frame
	_apuntar()
	await foto.call("godot_9_interceptar.png")
	_disparar()
	await foto.call("godot_10_acierto.png")
	camara.position.x = 0
	for i in 10:
		_efectos(0.05)
	_pasar_a("ganaste")
	for i in 4:
		await get_tree().process_frame
	await foto.call("godot_11_final.png")
	cartel.hide()
	var muestra := preload("res://scripts/infanteria.gd").new()
	add_child(muestra)
	muestra.position = Vector3(0, 0, -5)
	muestra.rotation.y = -0.52
	muestra.animar(0.04, "asoma", 0, 0, 0)
	camara.position = Vector3(0,1.13,-3.15)
	camara.look_at(muestra.position + Vector3.UP*0.94)
	await foto.call("godot_12_soldado.png")
	camara.position = Vector3(0,1.62,-9)
	for punto in [Vector3(9,1.5,-16),Vector3(-7.5,1.1,-14.2)]:
		camara.look_at(punto)
		await foto.call("godot_13_bondi.png" if punto.x > 0 else "godot_14_patrulla.png")
	get_tree().quit()

# ───────── prueba automática (godot --headless -- --prueba) ─────────
func _prueba_automatica() -> void:
	var fallas: Array = []
	_empezar()
	for i in 30:
		await get_tree().physics_frame
	# 1. el tiro sale del control y pega donde apunta
	var e = enemigos[0]
	e.forzar_visible()
	for i in 3:
		await get_tree().physics_frame
	var objetivo: Vector3 = e.global_position + Vector3(0, 1.15 * e.escala, 0)
	mano_d.global_position = Vector3(0.15, 1.3, -0.3)
	mano_d.look_at(objetivo, Vector3.UP)
	var antes_vida: float = e.vida
	cadencia = 0
	_disparar()
	await get_tree().physics_frame
	if not e.vida < antes_vida:
		fallas.append("no pegó al soldado")
	# 2. una granada que cae arriba de los sacos se agarra y se devuelve
	var g := Granada.new()
	g.juego = self
	add_child(g)
	g.caer_en(Vector3(0, alto_sacos(2) + 0.05, SACOS_Z + 0.05))
	lista_granadas.append(g)
	mano_i.global_position = g.global_position + Vector3(0, 0.1, 0.1)
	if not _agarrar(mano_i, true, false, false):
		fallas.append("no se pudo agarrar la granada")
	mano_d.look_at(e.global_position + Vector3.UP)
	g.paso(0.01)
	if g.objetivo == null or g.hasta.distance_to(g.desde) < 5.0:
		fallas.append("asistencia sin alcance")
	var llegada := g.hasta
	_agarrar(mano_i, false, true, false)
	if not g._arco(g.VUELO).is_equal_approx(llegada) or g.guia.visible:
		fallas.append("arco de devolución")
	if g.estado != "lanzada":
		fallas.append("la granada no salió volando")
	# 3. los sacos tapan una bala si estás agachado
	camara.position.y = 0.9
	await get_tree().physics_frame
	var tapa := rayo(Vector3(0, 1.4, -10), cabeza(), CAPA_SACOS)
	if not tapa:
		fallas.append("los sacos no tapan agachado")
	camara.position.y = parado
	await get_tree().physics_frame
	if rayo(Vector3(0, 1.6, -10), cabeza(), CAPA_SACOS):
		fallas.append("los sacos tapan de pie")
	# 4. Simular a 72 Hz, sin depender de la puntería aleatoria de la oleada.
	set_physics_process(false)
	var paso := 1.0 / 72.0
	for caso in ["directo", "esquiva", "sacos", "desviado"]:
		proyectiles.limpiar()
		camara.position = Vector3(0, 0.95 if caso == "sacos" else parado, 0)
		var objetivo_bala := cabeza()
		if caso == "desviado":
			objetivo_bala.x += 0.5
		var inicial := vida
		proyectiles.disparar(Vector3(0, parado, -10), objetivo_bala, 5)
		var hubo_foco := false
		for tick in 150:
			var factor := proyectiles.ritmo(paso)
			if factor < 0.99:
				hubo_foco = true
			if caso == "esquiva" and hubo_foco:
				camara.position.x = minf(0.34, camara.position.x + paso * 0.9)
			proyectiles.paso(paso * factor)
		if hubo_foco != (caso in ["directo", "esquiva"]):
			fallas.append("aviso incorrecto: " + caso)
		if not is_equal_approx(vida, inicial - (5.0 if caso == "directo" else 0.0)):
			fallas.append("impacto incorrecto: " + caso)
		if proyectiles.esquivas != int(caso == "esquiva") or not proyectiles.activas.is_empty():
			fallas.append("trayectoria incorrecta: " + caso)
	# V4: orientación de los oídos, premio, pausa, curación y retroceso.
	camara.rotation.y = PI / 2
	if lado_roce(Vector3.FORWARD * 0.3) != 1 or lado_roce(Vector3.BACK * 0.3) != -1 or lado_roce(Vector3.UP * 0.3) != 0:
		fallas.append("lado del silbido con la cabeza girada")
	camara.rotation.y = 0
	roce(Vector3.LEFT * 0.25)
	roce(Vector3.RIGHT * 0.25)
	vida = 60
	racha = 0
	for i in 3:
		sumar_esquiva()
	if vida != 65 or racha != 3:
		fallas.append("premio por esquivar")
	herir_jugador(5)
	if racha != 0:
		fallas.append("racha tras impacto")
	camara.position = Vector3(0, 0.95, 0)
	calma = 2
	_recuperar(1.0)
	if not recuperando or vida != 70:
		fallas.append("curación en cobertura")
	camara.position.y = parado
	_recuperar(1.0)
	if recuperando or vida != 70:
		fallas.append("curación fuera de cobertura")
	fichas = 1
	pausa_ataque = 0
	for i in 3:
		nivel = i
		if puede_atacar(enemigos[0]) != (i == 2):
			fallas.append("límite de atacantes " + NIVELES[i])
	fichas = 0
	terminar_ataque(enemigos[0])
	if puede_atacar(enemigos[1]):
		fallas.append("pausa entre ataques")
	var punto := boca.global_position
	retroceso = 0.15
	_expulsar()
	_animar_arma(0.03)
	if modelo.rotation.x <= 0 or not boca.global_position.is_equal_approx(punto) or expulsados.is_empty():
		fallas.append("retroceso o casquillo")
	_animar_arma(0.8)
	if not expulsados.is_empty() or modelo.rotation.x != 0:
		fallas.append("fin del retroceso")
	# V5: munición independiente, disparo y restauración de la plaza.
	var restantes := balas
	for i in [1, 2]:
		_equipar(i)
		_disparar()
		if balas != CAPACIDAD[i] - 1 or not modelos[i].visible:
			fallas.append("disparo de " + ARMAS[i])
	_equipar(0)
	if balas != restantes:
		fallas.append("munición al volver a pistola")
	_romper_cobertura(coberturas[0])
	_volar_barril(barriles[0])
	_pasar_a("perdiste")
	_empezar()
	if coberturas.size() != datos.coberturas.size() or barriles.size() != datos.barriles.size() or barriles[0].vida != 3 or coberturas[0].cuerpo.is_queued_for_deletion():
		fallas.append("reinicio de la plaza")
	# Intercepciones reales desde el controlador y comprobación de oclusión.
	mano_d.global_position = Vector3(0, 1.85, 0)
	mano_d.global_basis = Basis.IDENTITY
	var origen_prueba := boca.global_position
	var recta := Vector3.FORWARD
	proyectiles.disparar(origen_prueba + recta * 4, origen_prueba, 5)
	proyectiles.disparar(origen_prueba + recta * 2, origen_prueba, 5)
	_apuntar()
	_disparar()
	if interceptadas != 1 or proyectiles.activas.size() != 1 or proyectiles.activas[0].pos.distance_to(origen_prueba) < 3.9:
		fallas.append("intercepción de la bala más cercana")
	proyectiles.limpiar()
	var bajo := Vector3(0, 0.72, 0)
	proyectiles.disparar(bajo + recta * 4, bajo, 5)
	if _blanco(bajo, recta).has("bala"):
		fallas.append("intercepción a través de sacos")
	proyectiles.limpiar()
	var entrante := Granada.new()
	entrante.juego = self
	add_child(entrante)
	lista_granadas.append(entrante)
	entrante.volar(origen_prueba + recta * 1.5, bajo, 2.65)
	await get_tree().physics_frame
	var salud := vida
	_disparar()
	if interceptadas != 2 or not entrante.is_queued_for_deletion() or vida != salud:
		fallas.append("granada interceptada en vuelo")
	# V6: guantes, recarga, furia, temporizadores e impactos bajo carga.
	balas = 2
	_recarga_manual(true, true)
	if recarga <= 0 or manual:
		fallas.append("recarga manual")
	_cargar_furia(100)
	_activar_furia()
	_disparar()
	if furia_s <= 0 or balas != CAPACIDAD[0] or furia != 0:
		fallas.append("activación de furia")
	for j in 10:
		restos.emitir(Vector3(0,1,-4),"barril",true)
	restos._process(0.02)
	if restos.multimesh.visible_instance_count != 64:
		fallas.append("presupuesto de partículas")
	for j in 4:
		izquierda.animar(0.1,true,true,false)
		derecha.animar(0.1,false,true,true)
	if izquierda.poses[1].size() < 15 or derecha.poses[2].size() < 15:
		fallas.append("guantes")
	for soldado in enemigos:
		soldado.figura.animar(0.1,"correr",0.0,0.0,0.4)
		for par in [["correr","Run_Gun"],["oculto","Duck"],["asoma","Idle_Shoot"],["lanza","Punch"],["muerto","Death"]]:
			soldado.figura.animar(0.1,par[0],0.0,0.0,0.4)
			if soldado.figura.reproductor.current_animation != par[1]:
				fallas.append("soldado 3D " + par[0])
	if balizas.size() != 2:
		fallas.append("patrullero")
	# Los sonidos de los casos simulados pueden seguir activos al salir.
	for nodo in get_children():
		if nodo is AudioStreamPlayer3D:
			nodo.stop()
			nodo.queue_free()
	await get_tree().create_timer(0.35).timeout
	print("PRUEBA ", "OK" if fallas.is_empty() else "FALLÓ: " + ", ".join(fallas))
	get_tree().quit(0 if fallas.is_empty() else 1)

