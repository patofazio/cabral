extends Node3D
## Una granada. La del enemigo vuela en arco hasta arriba de tus sacos y espera con la mecha encendida:
## la agarrás con el grip y la tirás con el envión de la mano. La tuya sale de la pistola con B.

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
var figura: Sprite3D
var luz: Sprite3D
var area: Area3D

func _ready() -> void:
	figura = Sprite3D.new()
	figura.texture = juego.tex("g0")
	figura.pixel_size = 0.13 / 128.0
	figura.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	figura.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
	figura.shaded = false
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

func soltar(v: Vector3) -> void:
	mano = null
	velocidad = v
	estado = "lanzada"
	del_jugador = true
	mecha = maxf(mecha, 1.0)  # no te explota al soltarla

func paso(dt: float) -> void:
	match estado:
		"vuelo":
			t += dt / duracion
			var u := minf(t, 1.0)
			position = desde.lerp(hasta, u) + Vector3(0, 4.0 * u * (1 - u) * 2.2, 0)
			if t >= 1:
				estado = "suelo"
				mecha = 2.4
				juego.sonar("r3", position, -4)
				juego.vibrar(juego.mano_i, 0.35, 0.06)
				juego.vibrar(juego.mano_d, 0.35, 0.06)
			return
		"mano":
			if is_instance_valid(mano):
				global_position = mano.global_position + mano.global_transform.basis.y * 0.03
		"lanzada":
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

func explotar() -> void:
	if not is_inside_tree() or is_queued_for_deletion():
		return
	juego.explosion(global_position, 3.1, del_jugador)
	juego.lista_granadas.erase(self)
	queue_free()
