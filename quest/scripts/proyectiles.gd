extends MultiMeshInstance3D
## Proyectiles enemigos. La punta está en el origen y la estela se extiende hacia +Z.
const RADIO := 0.155
const MAXIMAS := 16
var activas: Array[Dictionary] = []
var juego
var esquivas := 0
var lenta := 0.0
var descanso := 0.0
var escala := 1.0

# Solo cambia el reloj de enemigos y trazadoras. XR, manos y mechas usan tiempo real.
func ritmo(dt: float) -> float:
	lenta = maxf(0, lenta - dt)
	descanso = maxf(0, descanso - dt)
	if descanso <= 0:
		var cabeza: Vector3 = juego.cabeza()
		for b in activas:
			var metros: float = (cabeza - b.pos).dot(b.dir)
			if metros <= 0 or metros > b.vel * 0.33:
				continue
			var destino: Vector3 = b.pos + b.dir * metros
			if destino.distance_to(cabeza) > RADIO or juego.rayo(b.pos, destino, juego.CAPA_SACOS):
				continue
			lenta = 0.72
			descanso = 2.4
			juego.sonar("foco", b.pos, -9)
			break
	escala = move_toward(escala, 0.32 if lenta > 0 else 1.0, dt * (10.0 if lenta > 0 else 4.5))
	return escala


func _ready() -> void:
	juego = get_parent()
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var anillos := [Vector2(0, 0), Vector2(0.031, 0.012), Vector2(0.048, 0.05), Vector2(0.022, 0.18), Vector2(0.002, 0.66)]
	var tonos := [Color.WHITE, Color(1, 0.97, 0.51), Color(1, 0.22, 0.025), Color(1, 0.48, 0.03), Color(0.7, 0.05, 0.01)]
	for j in anillos.size() - 1:
		for i in 8:
			for paso in [Vector2i(0,0),Vector2i(0,1),Vector2i(1,0),Vector2i(1,0),Vector2i(0,1),Vector2i(1,1)]:
				var a: float = (i + paso.x) * TAU / 8
				var r: Vector2 = anillos[j + paso.y]
				st.set_color(tonos[j + paso.y])
				st.add_vertex(Vector3(r.x * cos(a), r.x * sin(a), r.y))
	st.index()
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.mesh = st.commit()
	multimesh.instance_count = MAXIMAS
	multimesh.visible_instance_count = 0
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.vertex_color_use_as_albedo = true
	m.disable_fog = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	material_override = m
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func limpiar() -> void:
	activas.clear()
	multimesh.visible_instance_count = 0
	esquivas = 0
	lenta = 0
	descanso = 0
	escala = 1

func disparar(origen: Vector3, blanco: Vector3, dano: float) -> void:
	var distancia := origen.distance_to(blanco)
	if activas.size() >= MAXIMAS or distancia < 0.01:
		return
	var dir := origen.direction_to(blanco)
	var vuelo := clampf(distancia / 10.0, 1.02, 1.48)
	var cabeza: Vector3 = juego.cabeza()
	activas.append({"pos": origen, "dir": dir, "base": Basis.looking_at(dir, Vector3.UP),
		"vel": distancia / vuelo, "resta": distancia + 2.0, "dano": dano,
		"anterior": cabeza, "paso": false, "amenaza": cabeza.distance_to(blanco) < RADIO})

func paso(dt: float) -> void:
	if activas.is_empty():
		return
	var cabeza: Vector3 = juego.cabeza()
	for i in range(activas.size() - 1, -1, -1):
		var b := activas[i]
		var avance := minf(b.resta, b.vel * dt)
		var desde: Vector3 = b.pos
		var hasta: Vector3 = desde + b.dir * avance
		# Solo consultar la física cerca del parapeto. La cobertura puede romperse en vuelo.
		var tapa: Dictionary = {}
		if hasta.z >= juego.SACOS_Z - 0.5 and desde.z <= juego.SACOS_Z + 0.1:
			tapa = juego.rayo(desde, hasta, juego.CAPA_SACOS)
		var fin: Vector3 = tapa.position if tapa else hasta
		var fraccion := desde.distance_to(fin) / maxf(avance, 0.00001)
		var anterior: Vector3 = b.anterior
		# Movimiento relativo continuo para no saltarnos la cabeza entre dos fotogramas.
		var a := desde - anterior
		var z := fin - anterior.lerp(cabeza, fraccion)
		var cerca := Geometry3D.get_closest_point_to_segment(Vector3.ZERO, a, z)
		if cerca.length_squared() <= RADIO * RADIO:
			juego.herir_jugador(b.dano)
			activas.remove_at(i)
			continue
		if tapa:
			juego.brillo(fin, Color(0.8, 0.65, 0.45), 0.18, 0.15)
			activas.remove_at(i)
			continue
		if not b.paso and z.dot(b.dir) >= 0:
			b.paso = true
			if cerca.length() < 1.0:
				juego.roce(cerca)
			if b.amenaza:
				esquivas += 1
				juego.sumar_esquiva()
		b.resta -= avance
		if b.resta <= 0:
			activas.remove_at(i)
			continue
		b.anterior = cabeza
		b.pos = hasta
	_actualizar_malla()

func interceptable(desde: Vector3, dir: Vector3, limite: float) -> Dictionary:
	# Distancia al eje de la mira, limitada por el primer objeto sólido.
	var resultado := {}
	for i in activas.size():
		var b := activas[i]
		if b.paso:
			continue
		var delta: Vector3 = b.pos - desde
		var d := delta.dot(dir)
		if d < 0.05 or d >= limite:
			continue
		var radio := clampf(0.12 + d * 0.016, 0.14, 0.33)
		if (delta - dir * d).length_squared() <= radio * radio:
			limite = d
			resultado = {"bala": i, "position": desde + dir * d, "centro": b.pos}
	return resultado

func interceptar(i: int) -> void:
	activas.remove_at(i)
	_actualizar_malla()
	if activas.is_empty():
		lenta = 0

func _actualizar_malla() -> void:
	for i in activas.size():
		multimesh.set_instance_transform(i, Transform3D(activas[i].base, activas[i].pos))
	multimesh.visible_instance_count = activas.size()


