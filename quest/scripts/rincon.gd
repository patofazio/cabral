extends Node3D
## Rincón de prueba de luz horneada (escenas/rincon.tscn, la arma herramientas/rincon.gd).
## A o X alterna entre luz horneada y luz en tiempo real, para comparar en el casco.
## Stick izquierdo: caminar · stick derecho: girar · B: volver al inicio · gatillo: fogonazo.
## En escritorio: WASD, clic derecho para mirar, T alterna, clic para el fogonazo.
## --captura=carpeta guarda tres vistas con cada luz y sale.

const VISTAS := [["frente", Vector3(0, 1.62, 0), 0.0, -4.0], ["calle", Vector3(1.5, 1.62, -12), 8.0, 6.0], ["vereda", Vector3(-6.5, 1.62, -6), 40.0, 2.0]]

var en_vr := false
var xr: XRInterface
var origen := XROrigin3D.new()
var camara := XRCamera3D.new()
var mano_d := XRController3D.new()
var mano_i := XRController3D.new()
var lm: LightmapGI
var datos_luz: LightmapGIData
var luces: Array[Light3D] = []
var horneada := true
var cartel := Label3D.new()
var fogonazo := OmniLight3D.new()
var antes := {}
var calibrar := 0.6
var giro_listo := true
var mirada := Vector2.ZERO
var teclas := {}
var reloj := 0.0
var cuadros := 0
var peor := 0.0
var fps := 0.0
var ms := 0.0

func _ready() -> void:
	lm = find_children("*", "LightmapGI", true, false)[0]
	datos_luz = lm.light_data
	for l in find_children("*", "Light3D", true, false):
		luces.append(l)
	_crear_jugador()
	_dinamicos()
	_iniciar_xr()
	_aplicar()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--captura="):
			_capturar.call_deferred(a.trim_prefix("--captura="))

func _crear_jugador() -> void:
	add_child(origen)
	camara.near = 0.03
	camara.far = 250.0
	origen.add_child(camara)
	mano_d.tracker = &"right_hand"
	mano_d.pose = &"aim"
	origen.add_child(mano_d)
	mano_i.tracker = &"left_hand"
	mano_i.pose = &"grip"
	origen.add_child(mano_i)
	var metal := StandardMaterial3D.new()
	metal.vertex_color_use_as_albedo = true
	metal.roughness = 0.52
	metal.metallic = 0.2
	var pistola: Node3D = preload("res://constitucion/pistola.glb").instantiate()
	pistola.position = Vector3(0, 0.012, -0.13)
	for parte in pistola.find_children("*", "MeshInstance3D"):
		parte.material_override = metal
	fogonazo.light_color = Color(1, 0.7, 0.35)
	fogonazo.omni_range = 6.0
	fogonazo.light_energy = 0.0
	fogonazo.position = Vector3(0, 0.03, -0.2)
	pistola.add_child(fogonazo)
	cartel.pixel_size = 0.0005
	cartel.font_size = 40
	cartel.outline_size = 10
	cartel.no_depth_test = true
	cartel.shaded = false
	cartel.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	cartel.modulate = Color(1, 0.92, 0.7)
	cartel.render_priority = 10
	mano_d.add_child(pistola)
	mano_i.add_child(cartel)
	cartel.position = Vector3(0.0, 0.07, 0.02)
	cartel.rotation_degrees = Vector3(-55, 0, 0)

func _dinamicos() -> void:
	# Objetos que se mueven: los ilumina la grilla de sondas del horneado, no las luces.
	# Soldados nuevos (Universal Base Characters + Universal Animation Library) detrás de coberturas.
	for p in PUESTOS:
		var r := Node3D.new()
		r.set_script(preload("res://scripts/recluta.gd"))
		r.position = p
		add_child(r)
		reclutas.append({"nodo": r, "estado": "oculto", "t": randf_range(0.5, 3.0), "vida": 3, "tiros": 0, "cad": 0.0})
	for n in reclutas.map(func(s): return s.nodo) + [mano_d]:
		for m in n.find_children("*", "GeometryInstance3D", true, false):
			m.gi_mode = GeometryInstance3D.GI_MODE_DYNAMIC
			m.layers = 2

# ───────── combate de prueba ─────────
const PUESTOS := [Vector3(3.0, 0, -9.3), Vector3(-3.0, 0, -10.2), Vector3(6.9, 0, -18.2)]
var reclutas: Array = []

func _combate(dt: float) -> void:
	for s in reclutas:
		var r: Node3D = s.nodo
		s.t -= dt
		var a := camara.global_position - r.global_position
		if s.estado != "muerto":
			r.rotation.y = lerp_angle(r.rotation.y, atan2(a.x, a.z), minf(1.0, dt * 6.0))
		var termino: bool = not r.reproductor.is_playing()
		match s.estado:
			"oculto":
				r.pose("Crouch_Idle", 0.35)
				if s.t <= 0:
					s.estado = "asomado"
					s.t = randf_range(2.2, 3.6)
					s.tiros = 3
					s.cad = 0.7
					r.pose("Pistol_Aim_Neutral", 0.35)
			"asomado":
				if r.actual == "Pistol_Shoot" and termino:
					r.pose("Pistol_Aim_Neutral", 0.1)
				s.cad -= dt
				if s.cad <= 0 and s.tiros > 0:
					r.disparar()
					s.tiros -= 1
					s.cad = 0.45
				if s.t <= 0:
					if randf() < 0.4:
						s.estado = "recarga"
						r.pose("Pistol_Reload", 0.2)
					else:
						s.estado = "oculto"
						s.t = randf_range(1.5, 3.5)
			"recarga", "golpe":
				if termino:
					s.estado = "oculto"
					s.t = randf_range(1.0, 2.5)
			"muerto":
				if s.t <= 0:
					s.estado = "oculto"
					s.vida = 3
					s.t = 2.0
					r.pose("Crouch_Idle", 0.0)

func _tiro_jugador(desde: Vector3, hacia: Vector3) -> void:
	var mejor := INF
	var blanco: Dictionary = {}
	var cabeza := false
	for s in reclutas:
		if s.estado == "muerto":
			continue
		for zona in [[s.nodo.cabeza_global(), 0.14, true], [s.nodo.pecho_global(), 0.24, false]]:
			var al: Vector3 = zona[0] - desde
			var t := al.dot(hacia)
			if t > 0 and (al - hacia * t).length() < zona[1] and t < mejor:
				mejor = t
				blanco = s
				cabeza = zona[2]
	if blanco.is_empty():
		return
	var r: Node3D = blanco.nodo
	blanco.vida -= 3 if cabeza else 1
	if blanco.vida <= 0:
		blanco.estado = "muerto"
		blanco.t = 4.0
		r.pose("Death01", 0.1)
	else:
		blanco.estado = "golpe"
		r.pose("Hit_Head" if cabeza else "Hit_Chest", 0.08)
		r.reproductor.seek(0.0, true)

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
		xr.pose_recentered.connect(func(): calibrar = 0.3)
	else:
		camara.position = Vector3(0, 1.62, 0)
		# En escritorio la pistola y el cartel van pegados a la cámara.
		var pistola := mano_d.get_child(0)
		pistola.reparent(camara, false)
		pistola.position = Vector3(0.2, -0.22, -0.45)
		cartel.reparent(camara, false)
		cartel.position = Vector3(-0.62, -0.28, -0.8)
		cartel.rotation = Vector3.ZERO

func _aplicar() -> void:
	# Horneada: la luz sale del lightmap y las luces se apagan (cero costo).
	# Tiempo real: como el juego hoy, todas las luces calculadas en vivo y sin sombras.
	lm.light_data = datos_luz if horneada else null
	for l in luces:
		l.visible = not horneada
		l.light_bake_mode = Light3D.BAKE_STATIC if horneada else Light3D.BAKE_DYNAMIC
		l.shadow_enabled = horneada
	_cartel()

func _cartel() -> void:
	cartel.text = "%s\n%d FPS · %.1f ms (peor %.1f)\nA/X alterna · B vuelve" % ["LUZ HORNEADA" if horneada else "TIEMPO REAL", round(fps), ms, peor]

func _pulso(id: String, si: bool) -> bool:
	var f: bool = si and not antes.get(id, false)
	antes[id] = si
	return f

func _process(dt: float) -> void:
	cuadros += 1
	reloj += dt
	peor = maxf(peor, dt * 1000.0)
	if reloj >= 1.0:
		fps = cuadros / reloj
		ms = reloj * 1000.0 / cuadros
		_cartel()
		print("RINCON %s fps=%.1f ms=%.2f peor=%.2f" % ["horneada" if horneada else "tiempo_real", fps, ms, peor])
		cuadros = 0
		reloj = 0.0
		peor = 0.0
	fogonazo.light_energy = maxf(0.0, fogonazo.light_energy - dt * 40.0)
	if not capturando:
		_combate(dt)
	var mover := Vector2.ZERO
	var girar := 0.0
	if en_vr:
		if calibrar > 0:
			calibrar -= dt
			if calibrar <= 0:
				XRServer.center_on_hmd(XRServer.RESET_BUT_KEEP_TILT, true)
		if _pulso("a", mano_d.is_button_pressed(&"ax_button")) or _pulso("x", mano_i.is_button_pressed(&"ax_button")):
			horneada = not horneada
			_aplicar()
		if _pulso("b", mano_d.is_button_pressed(&"by_button")):
			origen.position = Vector3.ZERO
			origen.rotation = Vector3.ZERO
		if _pulso("rc", mano_i.is_button_pressed(&"primary_click")):
			calibrar = 0.1
		if _pulso("g", mano_d.is_button_pressed(&"trigger_click")):
			fogonazo.light_energy = 3.0
			_tiro_jugador(mano_d.global_position, -mano_d.global_basis.z)
		mover = mano_i.get_vector2(&"primary")
		girar = mano_d.get_vector2(&"primary").x
	else:
		if _pulso("t", teclas.get(KEY_T, false)):
			horneada = not horneada
			_aplicar()
		if _pulso("g", teclas.get(MOUSE_BUTTON_LEFT, false)):
			fogonazo.light_energy = 3.0
			_tiro_jugador(camara.global_position, -camara.global_basis.z)
		mover = Vector2(float(teclas.get(KEY_D, false)) - float(teclas.get(KEY_A, false)), float(teclas.get(KEY_W, false)) - float(teclas.get(KEY_S, false)))
		camara.rotation = Vector3(deg_to_rad(mirada.y), deg_to_rad(mirada.x), 0)
	# giro por pasos de 30°, alrededor de la cabeza
	if absf(girar) > 0.7 and giro_listo:
		giro_listo = false
		var cabeza := camara.global_position
		origen.rotate_y(-signf(girar) * deg_to_rad(30))
		origen.global_position += cabeza - camara.global_position
	elif absf(girar) < 0.3:
		giro_listo = true
	if mover.length() > 0.15:
		var frente := -camara.global_basis.z
		frente.y = 0
		frente = frente.normalized()
		var derecha := frente.cross(Vector3.UP)
		origen.global_position += (frente * mover.y + derecha * mover.x) * 1.6 * dt
		origen.global_position.x = clampf(origen.global_position.x, -8.5, 8.5)
		origen.global_position.z = clampf(origen.global_position.z, -27.0, 2.0)

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey:
		teclas[e.keycode] = e.pressed
	elif e is InputEventMouseButton:
		teclas[e.button_index] = e.pressed
	elif e is InputEventMouseMotion and teclas.get(MOUSE_BUTTON_RIGHT, false):
		mirada.x -= e.relative.x * 0.15
		mirada.y = clampf(mirada.y - e.relative.y * 0.15, -80, 80)

var capturando := false

func _pose(nombre: String, momento: float) -> void:
	for s in reclutas:
		var r: Node3D = s.nodo
		r.rotation.y = atan2(-r.position.x, -r.position.z)
		r.pose(nombre, 0.0)
		r.reproductor.seek(momento * r.reproductor.current_animation_length, true)
		r.reproductor.pause()

func _capturar(carpeta: String) -> void:
	capturando = true
	DirAccess.make_dir_recursive_absolute(carpeta)
	await get_tree().process_frame
	# primer plano de un soldado en cada pose, con luz horneada
	origen.position = Vector3(2.3, 0, -7.6)
	var d: Vector3 = PUESTOS[0] + Vector3(0, 1.1, 0) - Vector3(2.3, 1.62, -7.6)
	mirada = Vector2(rad_to_deg(atan2(-d.x, -d.z)), rad_to_deg(atan2(d.y, Vector2(d.x, d.z).length())))
	for pose in [["Pistol_Aim_Neutral", 0.5], ["Crouch_Idle", 0.5], ["Pistol_Reload", 0.45], ["Hit_Chest", 0.4], ["Death01", 0.95]]:
		_pose(pose[0], pose[1])
		for i in 6:
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var nombre := "soldado_%s.png" % pose[0].to_lower()
		get_viewport().get_texture().get_image().save_png(carpeta.path_join(nombre))
		print("RINCON captura ", nombre)
	_pose("Pistol_Aim_Neutral", 0.5)
	for v in VISTAS:
		origen.position = Vector3(v[1].x, 0, v[1].z)
		mirada = Vector2(v[2], v[3])
		for modo in [true, false]:
			horneada = modo
			_aplicar()
			for i in 12:
				await get_tree().process_frame
			await RenderingServer.frame_post_draw
			var nombre := "rincon_%s_%s.png" % [v[0], "horneada" if modo else "tiempo_real"]
			get_viewport().get_texture().get_image().save_png(carpeta.path_join(nombre))
			print("RINCON captura ", nombre)
	get_tree().quit()
