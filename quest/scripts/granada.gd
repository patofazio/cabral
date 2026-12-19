extends Node3D
## Una granada. La del enemigo vuela en arco hasta arriba de tus sacos y espera con la mecha encendida:
## la agarrás con el grip y la tirás con asistencia al mirar el destino. La tuya sale de la pistola con B.

var juego
var del_jugador := false
var estado := "vuelo"     # vuelo, suelo, mano, lanzada
var mano: XRController3D = null
var mecha := 2.4
var desde := Vector3.ZERO
var hasta := Vector3.ZERO
var t := 0.0
var duracion := 1.6
var velocidad := Vector3.ZERO
var pitido := 0.0
const Modelo := preload("res://constitucion/granada.glb")
var figura: Node3D
var luz: Sprite3D
var area: Area3D
var aro: Sprite3D
var guia: MultiMeshInstance3D
var cuenta: Label3D
var asistida := false
var objetivo: Node3D
const PUNTOS := 15
const VUELO := 1.05

func _ready() -> void:
	figura = Modelo.instantiate()
	add_child(figura)
	luz = Sprite3D.new()
	luz.texture = juego.textura_brillo()
	luz.pixel_size = 0.55 / 64.0
	luz.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	luz.shaded = false
	luz.modulate = Color(1, 0.1, 0.05, 0)
	add_child(luz)
	# se le puede pegar un tiro en el aire
	area = Area3D.new()
	area.collision_layer = juego.CAPA_MUNDO
	area.collision_mask = 0
	area.monitoring = false
	var f := CollisionShape3D.new()
	var s := SphereShape3D.new()
	s.radius = 0.22
	f.shape = s
	area.add_child(f)
	area.set_meta("tipo", "granada")
	area.set_meta("dueno", self)
	add_child(area)

func volar(a: Vector3, b: Vector3, segundos: float) -> void:
	desde = a
	hasta = b
	duracion = segundos
	t = 0
	estado = "vuelo"
	position = a
	aro = Sprite3D.new()
	aro.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	aro.shaded = false
	aro.texture = juego.marca(true)
	aro.modulate = Color(1, 0.68, 0.08)
	aro.pixel_size = 0.78 / 96.0
	add_child(aro)
	area.get_child(0).shape.radius = 0.36

func caer_en(p: Vector3) -> void:
	position = p
	estado = "suelo"
	mecha = 2.4

func lanzar(p: Vector3, v: Vector3, m: float) -> void:
	position = p
	velocidad = v
	mecha = m
	estado = "lanzada"

func agarrar(m: XRController3D) -> void:
	mano = m
	estado = "mano"
	area.collision_layer = 0
	mecha = maxf(mecha, 1.8)
	cuenta = Label3D.new()
	cuenta.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	cuenta.font_size = 38
	cuenta.pixel_size = 0.00068
	cuenta.outline_size = 10
	cuenta.position = Vector3(0, 0.108, 0)
	add_child(cuenta)
	luz.pixel_size = 0.22 / 64.0
	guia = MultiMeshInstance3D.new()
	guia.top_level = true
	var punto := SphereMesh.new()
	punto.radial_segments = 8
	punto.rings = 3
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = punto
	mm.instance_count = PUNTOS
	guia.multimesh = mm
	guia.material_override = juego.color_mat(Color(0.22, 0.91, 1), true)
	guia.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(guia)
	_apuntar_devolucion()

func _apuntar_devolucion() -> void:
	# El Quest 2 usa la orientación del visor. En PC se apunta con el mouse.
	var vista: Node3D = juego.camara if juego.en_vr else juego.mano_d
	var frente := -vista.global_basis.z
	var ojo: Vector3 = juego.cabeza()
	var direccion := Vector3(frente.x, 0, minf(-0.3, frente.z))
	direccion.x = clampf(direccion.x, direccion.z, -direccion.z)
	direccion = direccion.normalized()
	var alcance := clampf(12.0 + frente.y * 14.0, 7.0, 16.0)
	hasta = ojo + direccion * alcance
	hasta.y = 0.1
	var anterior := objetivo
	objetivo = null
	var mejor := 0.20
	for e in juego.enemigos:
		if not is_instance_valid(e) or e.muerto:
			continue
		var centro: Vector3 = e.global_position + Vector3.UP
		var error := frente.angle_to(ojo.direction_to(centro))
		if e == anterior:
			error -= 0.04
		if error < mejor:
			mejor = error
			objetivo = e
			hasta = e.global_position + Vector3.UP * 0.55
	cuenta.text = "%.1f s" % mecha
	cuenta.modulate = Color(1, 0.3, 0.14) if mecha < 0.8 else Color.WHITE
	guia.material_override.albedo_color = Color(0.32, 1, 0.47) if objetivo else Color(0.22, 0.91, 1)
	desde = mano.global_position + mano.global_basis.y * 0.03
	global_position = desde
	velocidad = (hasta - desde) / VUELO + Vector3.UP * (4.9 * VUELO)
	for i in PUNTOS:
		var u := (i + 1.0) / PUNTOS
		var tam := 0.07 + 0.08 * u if i < PUNTOS - 1 else 0.38
		guia.multimesh.set_instance_transform(i, Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * tam), _arco(u * VUELO)))

func _arco(segundos: float) -> Vector3:
	return desde + velocidad * segundos + Vector3.DOWN * (4.9 * segundos * segundos)

func soltar() -> void:
	# Conservar el último arco dibujado. La velocidad al abrir la mano no altera el alcance.
	mano = null
	cuenta.hide()
	cuenta.queue_free()
	luz.modulate.a = 0
	guia.hide()
	guia.queue_free()
	area.collision_layer = juego.CAPA_MUNDO
	estado = "lanzada"
	del_jugador = true
	asistida = true
	t = 0
	mecha = VUELO

func paso(dt: float) -> void:
	match estado:
		"vuelo":
			if aro:
				var distancia := global_position.distance_to(juego.cabeza())
				aro.pixel_size = clampf(0.12 + distancia * 0.065, 0.17, 0.95) / 96.0
				aro.modulate.g = 0.63 + 0.26 * sin(t * 26.0)
			figura.rotation.x = TAU * t
			t += dt / duracion
			var u := minf(t, 1.0)
			position = desde.lerp(hasta, u) + Vector3(0, 4.0 * u * (1 - u) * 1.65, 0)
			if t >= 1:
				figura.rotation = Vector3.ZERO
				if aro:
					aro.queue_free()
				area.get_child(0).shape.radius = 0.22
				estado = "suelo"
				mecha = 2.4
				juego.sonar("r3", position, -4)
				juego.vibrar(juego.mano_i, 0.35, 0.06)
				juego.vibrar(juego.mano_d, 0.35, 0.06)
			return
		"mano":
			if is_instance_valid(mano):
				figura.global_basis = mano.global_basis
				_apuntar_devolucion()
		"lanzada":
			figura.rotate_x(minf(velocidad.length(), 9.0) * dt)
			if asistida:
				t = minf(VUELO, t + dt)
				position = _arco(t)
				if t >= VUELO:
					explotar()
				return
			velocidad.y -= 9.8 * dt
			position += velocidad * dt
			if position.y < 0.06:
				position.y = 0.06
				velocidad = Vector3(velocidad.x * 0.4, -velocidad.y * 0.3, velocidad.z * 0.4)
	if estado == "vuelo":
		return
	mecha -= dt
	if not del_jugador or estado == "mano":
		var u := sin(juego.tiempo * (30.0 if mecha > 1 else 55.0)) * 0.5 + 0.5
		luz.modulate.a = 0.35 + 0.5 * u
		pitido -= dt
		if pitido <= 0:
			pitido = 0.5 if mecha > 1 else 0.22
			juego.sonar("pitido", global_position, -10)
	else:
		luz.modulate.a = 0.0
	if mecha <= 0:
		explotar()

func explotar(interceptada := false) -> void:
	if not is_inside_tree() or is_queued_for_deletion():
		return
	juego.explosion(global_position, 2.5 if interceptada else 3.1, del_jugador or interceptada, interceptada)
	juego.lista_granadas.erase(self)
	queue_free()
