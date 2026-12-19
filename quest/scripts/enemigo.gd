extends Node3D
## Personaje articulado. Las áreas de impacto comparten el desplazamiento de cobertura.
const Infanteria := preload("res://scripts/infanteria.gd")

const TIPOS := {
	"soldado": {"vida": 3.0, "escala": 1.0, "velocidad": 4.3},
	"granadero": {"vida": 4.0, "escala": 1.02, "velocidad": 3.9},
}

var juego
var tipo := "soldado"
var cobertura = null
var estado := "correr"    # correr, oculto, asoma, lanza, abierto, muerto
var reloj := 0.0
var vida := 3.0
var escala := 1.0
var muerto := false
var asomadas := 0
var rafaga := 0
var blanco := Vector3.ZERO
var proxima := 0.0
var arriba := 0.0
var ficha := false
var mecha_granada := 0.0
var lado_asomo := Vector2.ZERO
var golpe := 0.0
var caida := 0.0

var cuerpo: Node3D
var figura: Infanteria
var aviso: Sprite3D
var partes: Array = []
var meta_pos := Vector3.ZERO
var meta_cuerpo := Vector3.ZERO

func _ready() -> void:
	var d: Dictionary = TIPOS[tipo]
	vida = d.vida
	escala = d.escala
	cuerpo = Node3D.new()
	add_child(cuerpo)
	figura = Infanteria.new()
	figura.granadero = tipo == "granadero"
	figura.scale = Vector3.ONE * escala
	cuerpo.add_child(figura)
	aviso = Sprite3D.new()
	aviso.texture = juego.textura_brillo()
	aviso.pixel_size = 0.54 / 64.0
	aviso.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	aviso.shaded = false
	aviso.modulate = Color(1, 0.8, 0.3, 0)
	aviso.position = Vector3(-0.12, 1.24, 1.18)
	figura.add_child(aviso)
	# dónde pega la bala: cabeza, torso y piernas
	for p in [["cabeza", 0.254, 0.0, 1.60], ["cuerpo", 0.28, 0.62, 1.2], ["cuerpo", 0.17, 0.6, 0.5]]:
		var a := Area3D.new()
		a.collision_layer = juego.CAPA_MUNDO
		a.collision_mask = 0
		a.monitoring = false
		var f := CollisionShape3D.new()
		if p[2] > 0:
			var c := CapsuleShape3D.new()
			c.radius = p[1] * escala
			c.height = p[2] * escala
			f.shape = c
		else:
			var s := SphereShape3D.new()
			s.radius = p[1] * escala
			f.shape = s
		f.position.y = p[3] * escala
		a.add_child(f)
		a.set_meta("tipo", p[0])
		a.set_meta("dueno", self)
		cuerpo.add_child(a)
		partes.append(a)

func punto_escondite() -> Vector3:
	return cobertura.pos + Vector3(0, 0, -0.55)

func empezar(en_posicion: bool) -> void:
	mecha_granada = randf_range(0.5, 1.5) if tipo == "granadero" else randf_range(6, 12)
	if en_posicion:
		estado = "oculto"
		reloj = randf_range(0.4, 2.0)
		cuerpo.position.y = _alto_oculto()
	elif cobertura:
		estado = "correr"
		meta_pos = punto_escondite()
	else:
		estado = "abierto"
		reloj = 1.0

func forzar_visible() -> void:  # para la prueba automática
	estado = "abierto"
	reloj = 99.0
	cuerpo.position = Vector3.ZERO

func sin_cobertura() -> void:
	cobertura = null
	_soltar_ficha()
	if not muerto:
		estado = "abierto"
		reloj = 0.5

func _alto_oculto() -> float:
	return cobertura.alto - 1.9 * escala if cobertura else -0.45

func _tomar_ficha() -> bool:  # nunca te atacan todos a la vez
	if ficha:
		return true
	if not juego.puede_atacar(self):
		return false
	juego.fichas += 1
	ficha = true
	return true

func _soltar_ficha() -> void:
	if ficha:
		ficha = false
		juego.fichas -= 1
		juego.terminar_ataque(self)

func herir(n: float, en_cabeza: bool, punto: Vector3, explosion := false) -> void:
	if muerto:
		return
	vida -= n
	golpe = 0.09
	if vida <= 0:
		_morir(punto, en_cabeza)
	else:
		reloj += 0.15
		juego.sonar("r1", punto, -12)

func _morir(punto: Vector3, en_cabeza: bool) -> void:
	muerto = true
	estado = "muerto"
	_soltar_ficha()
	for a in partes:
		a.queue_free()
	partes.clear()
	juego.murio_enemigo(self)
	juego.sonar("r2", global_position + Vector3(0, 1, 0), -8)
	if en_cabeza:
		juego.brillo(global_position + Vector3(0, 1.7, 0), Color(0.9, 0.05, 0.02), 0.45, 0.25)

func paso(dt: float) -> void:
	var al_jugador: Vector3 = juego.cabeza() - global_position
	figura.rotation.y = atan2(al_jugador.x, al_jugador.z)
	golpe -= dt
	figura.animar(dt,estado,cuerpo.position.y,golpe,reloj)
	if muerto:
		aviso.modulate.a = 0
		caida += dt
		cuerpo.position.y = lerpf(cuerpo.position.y, 0.0, minf(1, dt * 5))
		if caida > 3.0:
			cuerpo.position.y = -0.55 * (caida - 3.0)
		if caida > 4.0:
			queue_free()
		return
	var espera: bool = juego.estado != "juego"
	reloj -= dt
	mecha_granada -= dt
	var meta_y := 0.0
	var meta_x := 0.0
	match estado:
		"correr":
			var hacia := meta_pos - position
			hacia.y = 0
			if hacia.length() < 0.12:
				estado = "oculto"
				reloj = randf_range(0.4, 1.2)
			else:
				position += hacia.normalized() * minf(hacia.length(), TIPOS[tipo].velocidad * dt)
				meta_y = absf(sin(juego.tiempo * 9.0)) * 0.05
		"oculto":
			meta_y = _alto_oculto()
			if reloj <= 0 and not espera:
				if (tipo == "granadero" or juego.bajas > 1) and mecha_granada <= 0 and juego.lista_granadas.is_empty() and _tomar_ficha():
					estado = "lanza"
					reloj = 0.9
					arriba = 0
					lado_asomo = Vector2(0, 1)
					mecha_granada = randf_range(4.5, 7.5) if tipo == "granadero" else randf_range(13, 22)
				elif asomadas >= 2 and randf() < 0.4 and _mudarse():
					pass
				elif _tomar_ficha():
					estado = "asoma"
					arriba = 0
					rafaga = 2 if juego.nivel == 0 else randi_range(2, 3)
					blanco = Vector3.ZERO
					proxima = 0.0
					reloj = randf_range(0.75, 0.98)
					# por arriba, o por el costado que se ve desde donde estás
					var por_arriba := randf() < 0.5
					var lado := signf(juego.cabeza().x - global_position.x)
					lado_asomo = Vector2(0, 1) if por_arriba else Vector2(lado if lado != 0 else 1.0, 0)
				else:
					reloj = randf_range(0.2, 0.6)
		"asoma", "lanza":
			if lado_asomo.y > 0:
				meta_y = cobertura.alto - 1.32 * escala
			else:
				meta_x = lado_asomo.x * (cobertura.ancho / 2.0 + 0.3)
			arriba += dt
			if arriba > 0.22:
				if estado == "lanza":
					if reloj <= 0.45 and reloj + dt > 0.45:
						_lanzar_granada()
					if reloj <= 0:
						_volver()
				else:
					var listo := reloj <= 0
					aviso.modulate.a = clampf(1.0 - reloj / 0.58, 0, 1) * (0.0 if listo else 0.9)
					if listo and rafaga > 0:
						proxima -= dt
						if proxima <= 0:
							proxima = [0.26, 0.21, 0.18][juego.nivel]
							rafaga -= 1
							_tirar()
					elif listo and rafaga <= 0 and reloj < -0.35:
						_volver()
		"abierto":
			meta_y = -0.45
			aviso.modulate.a = clampf(1.0 - reloj / 0.58, 0, 0.9)
			if reloj <= 0 and not espera and _tomar_ficha():
				blanco = Vector3.ZERO
				_tirar()
				_soltar_ficha()
				reloj = randf_range(1.6, 2.5)
	cuerpo.position.y = lerpf(cuerpo.position.y, meta_y, minf(1, dt * 12))
	cuerpo.position.x = lerpf(cuerpo.position.x, meta_x, minf(1, dt * 10))
	if estado not in ["asoma", "abierto"]:
		aviso.modulate.a = 0

func _volver() -> void:
	estado = "oculto"
	reloj = randf_range(1.55, 2.65)
	asomadas += 1
	aviso.modulate.a = 0
	_soltar_ficha()

func _mudarse() -> bool:
	var libres: Array = juego.coberturas.filter(func(c): return c.enemigo == null and c.vida > 0)
	if libres.is_empty():
		return false
	cobertura.enemigo = null
	cobertura = libres.pick_random()
	cobertura.enemigo = self
	meta_pos = punto_escondite()
	estado = "correr"
	asomadas = 0
	return true

func _boca() -> Vector3:
	return aviso.global_position

func _tirar() -> void:
	if juego.estado != "juego":
		return
	# Toda la ráfaga apunta al mismo lugar, incluso si el jugador se inclina.
	if blanco == Vector3.ZERO:
		blanco = juego.cabeza()
	var error := Vector3(randf_range(-0.10, 0.10), randf_range(-0.065, 0.065), 0)
	figura.golpe_arma = 0.115
	juego.proyectiles.disparar(_boca(), blanco + error, randf_range(4.0, 6.0) * [0.65, 1.0, 1.15][juego.nivel])
	juego.sonar("s2", _boca(), -6)
	juego.brillo(_boca(), Color(1, 0.7, 0.3), 0.45, 0.05)

func _lanzar_granada() -> void:
	var x: float = clampf(juego.cabeza().x + randf_range(-0.3, 0.3), -3.5, 3.5)
	var tramo: int = juego.tramo_en(x)
	var destino := Vector3(x, roundf(juego.alto_sacos(tramo) / 0.15) * 0.15 + 0.07, juego.SACOS_Z - 0.07)
	var g = juego.Granada.new()
	g.juego = juego
	juego.add_child(g)
	g.volar(cuerpo.global_position + Vector3(0.2, 1.75 * escala, 0), destino, [3.0, 2.65, 2.3][juego.nivel])
	juego.lista_granadas.append(g)
	juego.sonar("r3", global_position, -10)
