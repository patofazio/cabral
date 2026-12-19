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

var datos: Dictionary
var xr: XRInterface
var en_vr := false
var origen: XROrigin3D
var camara: XRCamera3D
var mano_d: XRController3D
var mano_i: XRController3D
var pistola: Node3D
var boca: Node3D
var laser: MeshInstance3D
var mira: Sprite3D
var fogonazo: OmniLight3D
var tablero: Label3D
var cartel: Label3D
var herida: MeshInstance3D

var estado := "espera"     # espera, juego, ganaste, perdiste
var vida := 100.0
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
var brillos: Array = []
var texturas := {}
var sonidos := {}
var antes := {}
var huella := {"left": [], "right": []}
var tiempo := 0.0
var cuadros := 0
var ms_cuadro := 0.0

# escritorio
var mouse := Vector2(800, 450)
var teclas := {}

# ───────── arranque ─────────
func _ready() -> void:
	datos = JSON.parse_string(FileAccess.get_file_as_string("res://datos/escena.json"))
	_crear_jugador()
	_crear_mundo()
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
			xr.foveation_level = 3
			xr.foveation_dynamic = true
		var hz: float = xr.get_display_refresh_rate()
		if hz > 0:
			Engine.physics_ticks_per_second = int(round(hz))
		xr.pose_recentered.connect(func(): calibrar = 0.4)
	else:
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
	p.unit_size = 6.0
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
	var acero := color_mat(Color(0.16, 0.17, 0.19))
	acero.metallic = 0.6
	acero.roughness = 0.4
	caja(Vector3(0.032, 0.036, 0.19), acero, Vector3(0, 0.012, -0.03), pistola)
	caja(Vector3(0.026, 0.012, 0.17), color_mat(Color(0.09, 0.09, 0.1)), Vector3(0, -0.004, -0.03), pistola)
	var cacha := caja(Vector3(0.03, 0.1, 0.045), color_mat(Color(0.22, 0.15, 0.1)), Vector3(0, -0.05, 0.035), pistola)
	cacha.rotation.x = 0.25
	caja(Vector3(0.006, 0.008, 0.006), color_mat(Color(1, 0.55, 0.15), true), Vector3(0, 0.035, -0.115), pistola)
	boca = Node3D.new()
	boca.position = Vector3(0, 0.012, -0.13)
	pistola.add_child(boca)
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
	caja(Vector3(0.05, 0.04, 0.11), color_mat(Color(0.13, 0.15, 0.17)), Vector3(0, -0.01, 0.02), mano_i)
	tablero = Label3D.new()
	tablero.font_size = 40
	tablero.pixel_size = 0.0006
	tablero.outline_size = 8
	tablero.modulate = Color(0.95, 0.92, 0.85)
	tablero.position = Vector3(0, 0.06, 0.02)
	tablero.rotation.x = -1.0
	tablero.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mano_i.add_child(tablero)
	# el cartel de los mensajes y la herida pegada a la cara
	cartel = Label3D.new()
	cartel.font_size = 64
	cartel.pixel_size = 0.0016
	cartel.outline_size = 14
	cartel.modulate = Color(1, 0.81, 0.3)
	cartel.position = Vector3(0, 1.45, -1.4)
	add_child(cartel)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(0.8, 0, 0, 0)
	m.no_depth_test = true
	m.disable_fog = true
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
	var luna := DirectionalLight3D.new()
	luna.light_color = Color(0.6, 0.7, 0.9)
	luna.light_energy = 0.35
	luna.rotation = Vector3(-0.9, 0.5, 0)
	add_child(luna)
	# piso mojado
	# el piso es un charco: deja ver, oscuro, el reflejo de la estación que está debajo
	var piso := StandardMaterial3D.new()
	piso.albedo_color = Color(0.075, 0.085, 0.105, 0.8)
	piso.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	piso.roughness = 0.15
	piso.metallic = 0.25
	cuadro(Vector2(80, 80), piso, Vector3(0, 0, -10)).rotation.x = -PI / 2
	# la estación: la pintura del juego, sin niebla para que conserve su luz
	var e: Dictionary = datos.estacion
	var fondo: float = datos.fondo
	var me := material(tex("estacion"), true)
	me.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	me.disable_fog = true
	cuadro(Vector2(e.ancho, e.alto), me, Vector3(0, e.alto / 2.0 - 0.05, -fondo))
	var reflejo := me.duplicate()
	reflejo.albedo_color = Color(0.55, 0.55, 0.6)
	var r := cuadro(Vector2(e.ancho, e.alto), reflejo, Vector3(0, -e.alto / 2.0 + 0.05, -fondo))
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
	# faroles
	for p in [Vector3(-4, 0, 2.5), Vector3(4, 0, 2.2), Vector3(-9, 0, -6), Vector3(9, 0, -6.5)]:
		caja(Vector3(0.1, 3.8, 0.1), color_mat(Color(0.05, 0.06, 0.07)), p + Vector3(0, 1.9, 0))
		var l := OmniLight3D.new()
		l.light_color = Color(1, 0.62, 0.3)
		l.light_energy = 1.6
		l.omni_range = 7.0
		l.position = p + Vector3(0, 3.7, 0)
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
	# coberturas de la oleada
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
	_crear_sacos()
	_crear_lluvia()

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
	p.amount = 420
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
	estado = e
	desde_estado = tiempo
	match e:
		"espera":
			cartel.text = "CABRAL · PRUEBA EN GODOT\nESTACIÓN CONSTITUCIÓN\n\nGatillo: disparar · A: recargar · B: granada\nAgachate, o tocá el grip derecho\nSi cae una granada, agarrala con el grip y tirala\nStick izquierdo: moverte\n\n▶ APRETÁ EL GATILLO PARA EMPEZAR"
		"juego":
			cartel.text = ""
		"ganaste":
			cartel.text = "OLEADA SUPERADA\n%d BAJAS\n\n▶ GATILLO: OTRA VEZ" % bajas
		"perdiste":
			cartel.text = "CAÍSTE EN COMBATE\n%d BAJAS\n\n▶ GATILLO: REINTENTAR" % bajas

func _empezar() -> void:
	for n in enemigos:
		n.queue_free()
	enemigos.clear()
	for g in lista_granadas:
		g.queue_free()
	lista_granadas.clear()
	for c in coberturas:
		c.enemigo = null
	for s in sacos:
		s.vida = 150.0
	_ajustar_sacos()
	vida = 100.0
	balas = 12
	granadas = 3
	recarga = 0.0
	bajas = 0
	fichas = 0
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
	if e.cobertura:
		e.cobertura.enemigo = null

# ───────── cada cuadro ─────────
func _physics_process(dt: float) -> void:
	var t0 := Time.get_ticks_usec()
	tiempo += dt
	_leer_cuerpo(dt)
	var c := _controles()
	match estado:
		"espera", "ganaste", "perdiste":
			if c.gatillo and tiempo - desde_estado > 0.8:
				_empezar()
		"juego":
			_jugar(dt, c)
	# Los que se borran quedan en la lista hasta el cuadro siguiente: no hay que volver a llamarlos.
	var vale := func(n): return is_instance_valid(n) and not n.is_queued_for_deletion()
	for e in enemigos.duplicate():
		if vale.call(e):
			e.paso(dt)
	enemigos = enemigos.filter(vale)
	for g in lista_granadas.duplicate():
		if vale.call(g):
			g.paso(dt)
	lista_granadas = lista_granadas.filter(vale)
	_apuntar()
	_efectos(dt)
	_tablero()
	ms_cuadro = lerpf(ms_cuadro, (Time.get_ticks_usec() - t0) / 1000.0, 0.05)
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
	var asomado := estado == "juego" and _quiere_disparar() and agachado_boton
	var meta_bajada := (BAJADA * (0.2 if asomado else 1.0)) if agachado_boton and estado == "juego" else 0.0
	bajada = lerpf(bajada, meta_bajada, minf(1, dt * 9))
	origen.position = Vector3(cuerpo_x, -bajada, 0)
	for lado in ["left", "right"]:
		var m: XRController3D = mano_i if lado == "left" else mano_d
		var h: Array = huella[lado]
		h.append([m.global_position, tiempo])
		while h.size() > 6:
			h.pop_front()

func _mano_escritorio() -> void:
	var vp := get_viewport()
	var tam := vp.get_visible_rect().size
	var desde := camara.project_ray_origin(mouse * tam / Vector2(1600, 900))
	var dir := camara.project_ray_normal(mouse * tam / Vector2(1600, 900))
	var objetivo := desde + dir * 25.0
	mano_d.position = camara.position + Vector3(0.14, -0.22, -0.38)
	mano_d.look_at(objetivo, Vector3.UP)
	mano_i.position = camara.position + Vector3(-0.2, -0.3, -0.42)
	mano_i.rotation = Vector3(0.9, 0, 0)

# El láser llega hasta lo primero que toca el tiro, y ahí aparece el punto de mira.
func _apuntar() -> void:
	var desde := boca.global_position
	var dir := -mano_d.global_transform.basis.z
	var r := rayo(desde, desde + dir * 60.0, CAPA_MUNDO | CAPA_SACOS)
	var hasta: Vector3 = r.position if r else desde + dir * 60.0
	var largo := desde.distance_to(hasta)
	laser.scale.z = minf(largo, 60.0)
	laser.position.z = boca.position.z - laser.scale.z / 2.0
	mira.global_position = hasta - dir * 0.03
	mira.pixel_size = (0.018 + largo * 0.006) / 64.0
	var en_enemigo: bool = r and r.collider.get_meta("tipo", "") in ["cabeza", "cuerpo"]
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

func _jugar(dt: float, c: Dictionary) -> void:
	# moverse por detrás de los sacos
	cuerpo_x = clampf(cuerpo_x + c.mover * 1.4 * dt, -3.3, 3.3)
	# agarrar y tirar granadas, o agacharse con el grip derecho
	var agarro_d := _agarrar(mano_d, c.grip_d or c.get("agarra", false), c.suelta_d, not en_vr)
	_agarrar(mano_i, c.grip_i, c.suelta_i, false)
	if c.grip_d and not agarro_d:
		agachado_boton = not agachado_boton
	# el arma
	cadencia -= dt
	if recarga > 0:
		recarga -= dt
		if recarga <= 0:
			balas = 12
	if c.a and recarga <= 0 and balas < 12:
		recarga = 1.3
		sonar("r0", boca.global_position, -4)
	if c.dispara and cadencia <= 0 and recarga <= 0:
		if balas > 0:
			_disparar()
		elif c.gatillo:
			sonar("r3", boca.global_position, -6)
	if c.b and granadas > 0:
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
	if calma > 4.0 and vida < 40:
		vida = minf(40, vida + 7 * dt)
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
	balas -= 1
	cadencia = 0.25
	var desde := boca.global_position
	var dir := -mano_d.global_transform.basis.z
	var r := rayo(desde, desde + dir * 80.0, CAPA_MUNDO | CAPA_SACOS)
	var hasta: Vector3 = r.position if r else desde + dir * 80.0
	sonar("s0", desde, -2)
	fogonazo.light_energy = 3.0
	brillo(desde + dir * 0.05, Color(1, 0.75, 0.35), 0.22, 0.06)
	_traza(desde, hasta, Color(1, 0.85, 0.5), 160.0)
	vibrar(mano_d, 0.6, 0.04)
	if not r:
		return
	var tipo: String = r.collider.get_meta("tipo", "")
	var dueno = r.collider.get_meta("dueno", null)
	match tipo:
		"cabeza", "cuerpo":
			dueno.herir(4.0 * 1.7 if tipo == "cabeza" else 1.7, tipo == "cabeza", hasta)
			brillo(hasta, Color(0.8, 0.05, 0.02), 0.25, 0.15)
		"cobertura":
			dueno.vida -= 4.0
			brillo(hasta, Color(1, 0.8, 0.5), 0.12, 0.1)
			if dueno.enemigo and dueno.enemigo.estado == "oculto":
				dueno.enemigo.reloj += 0.1  # fuego de supresión
			if dueno.vida <= 0:
				_romper_cobertura(dueno)
		"barril":
			dueno.vida -= 1
			brillo(hasta, Color(1, 0.6, 0.2), 0.15, 0.1)
			if dueno.vida <= 0:
				_volar_barril(dueno)
		"granada":
			dueno.explotar()
		"sacos":
			brillo(hasta, Color(0.8, 0.65, 0.45), 0.12, 0.12)
		_:
			brillo(hasta, Color(1, 0.8, 0.5), 0.1, 0.08)

func _romper_cobertura(c: Dictionary) -> void:
	if not is_instance_valid(c.cuerpo):
		return
	c.sprite.scale = Vector3(1, 0.35, 1)  # queda el escombro
	c.sprite.rotation.z = randf_range(-0.12, 0.12)
	c.cuerpo.queue_free()
	if c.enemigo:
		c.enemigo.sin_cobertura()
	c.enemigo = null

func _volar_barril(b: Dictionary) -> void:
	if not is_instance_valid(b.cuerpo):
		return
	b.cuerpo.queue_free()
	b.sprite.queue_free()
	explosion(b.pos + Vector3(0, 0.5, 0), 3.6, true)

func explosion(pos: Vector3, radio: float, del_jugador: bool) -> void:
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
		if d < 1.6:
			s.vida -= 70.0 * (1.0 - d / 1.6)
	_ajustar_sacos()
	# vos: los sacos te protegen si están entre la explosión y tu cabeza
	var dist := cabeza().distance_to(pos)
	if dist < 2.4:
		var tapa := rayo(pos, cabeza(), CAPA_SACOS)
		herir_jugador((40.0 if dist < 1.2 else 24.0) * (0.45 if tapa else 1.0))
	if dist < 8:
		vibrar(mano_d, 0.9, 0.2)
		vibrar(mano_i, 0.9, 0.2)

func herir_jugador(n: float) -> void:
	if estado != "juego":
		return
	vida = maxf(0, vida - n)
	calma = 0
	dolor = minf(0.6, 0.25 + n * 0.02)
	sonar("s7", cabeza() + Vector3(0, 0, -0.3), -14)
	vibrar(mano_i, 0.8, 0.1)
	vibrar(mano_d, 0.8, 0.1)

# Una bala enemiga: tarda en llegar, así podés agacharte. Los sacos la frenan.
func bala_enemiga(desde: Vector3, apunta: Vector3, dano: float) -> void:
	var dir := (apunta - desde).normalized()
	var hasta := desde + dir * (desde.distance_to(apunta) + 2.0)
	_traza(desde, hasta, Color(1, 0.4, 0.15), 45.0, func():
		var tapa := rayo(desde, cabeza(), CAPA_SACOS)
		if tapa:
			brillo(tapa.position, Color(0.8, 0.65, 0.45), 0.18, 0.15)
			return
		var cerca := Geometry3D.get_closest_point_to_segment(cabeza(), desde, hasta)
		if cerca.distance_to(cabeza()) < 0.24:
			herir_jugador(dano)
		elif cerca.distance_to(cabeza()) < 1.2:
			sonar("s2", cerca, -16)
	)

func _traza(desde: Vector3, hasta: Vector3, c: Color, velocidad: float, al_llegar: Callable = Callable()) -> void:
	var largo := minf(1.2, desde.distance_to(hasta) * 0.5)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = c
	m.disable_fog = true
	var mi := caja(Vector3(0.012, 0.012, largo), m, desde)
	if desde.distance_to(hasta) > 0.01:
		mi.look_at_from_position(desde, hasta, Vector3.UP if absf((hasta - desde).normalized().y) < 0.99 else Vector3.RIGHT)
	trazas.append({"n": mi, "desde": desde, "hasta": hasta, "t": 0.0, "dur": desde.distance_to(hasta) / velocidad, "fin": al_llegar})

func _agarrar(mano: XRController3D, aprieta: bool, suelta: bool, sin_distancia: bool) -> bool:
	var lado := "left" if mano == mano_i else "right"
	for g in lista_granadas:
		if g.mano == mano:
			if suelta:
				var h: Array = huella[lado]
				var v := Vector3.ZERO
				if h.size() > 3:
					v = (h[-1][0] - h[0][0]) / maxf(0.016, h[-1][1] - h[0][1])
				if v.length() < 1.2:
					v = -mano.global_transform.basis.z * 10.0 + Vector3(0, 2.5, 0)
				g.soltar(v)
				vibrar(mano, 0.4, 0.05)
			return true
	if not aprieta:
		return false
	var mejor = null
	var d0 := 99.0 if sin_distancia else 0.4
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

func _efectos(dt: float) -> void:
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
			if tr.fin.is_valid():
				tr.fin.call()
		else:
			tr.n.global_position = tr.desde.lerp(tr.hasta, u)
	herida.visible = dolor > 0 or (estado == "juego" and vida < 30)
	herida.material_override.albedo_color.a = clampf(dolor * 0.7 + (0.15 if vida < 30 else 0.0), 0, 0.4)

func _tablero() -> void:
	if cuadros % 6 != 0:
		return
	var quedan := cola.size() + enemigos.filter(func(e): return not e.muerto).size()
	var aviso := ""
	if lista_granadas.any(func(g): return g.estado == "suelo" and not g.del_jugador):
		aviso = "\n¡GRANADA! AGARRALA Y TIRALA"
	elif recarga > 0:
		aviso = "\nRECARGANDO"
	elif balas == 0:
		aviso = "\nSIN BALAS · A: RECARGAR"
	tablero.text = "VIDA %d   BALAS %02d/12   ×%d\nQUEDAN %d   BAJAS %d%s\n%.1f ms · %d Hz%s" % [ceili(vida), balas, granadas, quedan, bajas, aviso, ms_cuadro, Engine.physics_ticks_per_second, "  · AGACHADO" if agachado_boton else ""]
	cartel.position = Vector3(cuerpo_x, (camara.global_position.y if en_vr else parado) - 0.1, -1.4)

# ───────── capturas para revisar (godot --path quest -- --captura=carpeta) ─────────
func _capturar(carpeta: String) -> void:
	var foto := func(nombre: String):
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(carpeta.path_join(nombre))
	for i in 20:
		await get_tree().process_frame
	await foto.call("godot_1_espera.png")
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
	_agarrar(mano_i, false, true, false)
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
	print("PRUEBA ", "OK" if fallas.is_empty() else "FALLÓ: " + ", ".join(fallas))
	get_tree().quit(0 if fallas.is_empty() else 1)
